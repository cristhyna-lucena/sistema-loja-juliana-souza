import { Body, Controller, Get, Inject, Param, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { pipeline } from "node:stream/promises";
import type { Readable } from "node:stream";
import { conteudoSiteSchema, imagemSiteSchema, idVideoSite, videoInicioSchema } from "@sistema/shared";
import { AuthGuard, AuthRequest, Perfis } from "../auth/auth.guard";
import { CatalogoOriginGuard } from "../catalogo/catalogo.controller";
import { validar } from "../operacoes/operacoes.controller";
import { LojaService } from "../loja/loja.service";
import { ConteudoSiteService } from "./conteudo-site.service";

const idImagem = (id: string) => (/^[a-z0-9]{20,40}$/.test(id) ? id : null);
async function enviarArquivo(res: Response, body: unknown, cache: string) {
  res.setHeader("Content-Type", "image/webp");
  res.setHeader("Cache-Control", cache);
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    await pipeline(body as Readable, res);
  } catch {
    res.destroy();
  }
}

// Painel: editar textos e enviar imagens das partes fixas do site.
@Controller("conteudo-site")
@UseGuards(AuthGuard, CatalogoOriginGuard)
@Perfis("ADMIN", "OPERADOR")
export class ConteudoSiteController {
  constructor(@Inject(ConteudoSiteService) private readonly service: ConteudoSiteService) {}
  @Get() obter(@Req() req: AuthRequest) {
    return this.service.obter(req.usuario.empresaId);
  }
  @Post() salvar(@Req() req: AuthRequest, @Body() body: unknown) {
    const input = validar(conteudoSiteSchema, body);
    return this.service.salvar(req.usuario, input);
  }
  @Post("imagens") imagem(@Req() req: AuthRequest, @Body() body: unknown) {
    return this.service.enviarImagem(req.usuario, validar(imagemSiteSchema, body).conteudo);
  }
  @Get("imagens/:id") async arquivo(@Req() req: AuthRequest, @Param("id") id: string, @Res() res: Response) {
    const valido = idImagem(id);
    if (!valido) return void res.status(404).end();
    await enviarArquivo(res, await this.service.arquivo(req.usuario.empresaId, valido), "no-store");
  }
  @Post("videos") video(@Req() req: AuthRequest, @Body() body: unknown) {
    return this.service.iniciarVideo(req.usuario, validar(videoInicioSchema, body));
  }
  @Post("videos/:id/confirmar") confirmarVideo(@Req() req: AuthRequest, @Param("id") id: string) {
    return this.service.confirmarVideo(req.usuario, validar(idVideoSite, id));
  }
  @Get("videos/:id") urlVideo(@Req() req: AuthRequest, @Param("id") id: string) {
    return this.service.urlVideo(req.usuario.empresaId, validar(idVideoSite, id));
  }
}

// Site: lê o conteúdo publicado e as imagens (as imagens nunca mudam: cada envio ganha um id novo).
@Controller("loja/conteudo")
export class LojaConteudoController {
  constructor(
    @Inject(ConteudoSiteService) private readonly service: ConteudoSiteService,
    @Inject(LojaService) private readonly loja: LojaService,
  ) {}
  @Get() async obter() {
    return (await this.service.obter(await this.loja.empresaId())).dados;
  }
  @Get("videos/:id") async video(@Param("id") id: string) {
    return this.service.urlVideo(await this.loja.empresaId(), validar(idVideoSite, id));
  }
  @Get("imagens/:id") async arquivo(@Param("id") id: string, @Res() res: Response) {
    const valido = idImagem(id);
    if (!valido) return void res.status(404).end();
    await enviarArquivo(res, await this.service.arquivo(await this.loja.empresaId(), valido), "public, max-age=31536000, immutable");
  }
}
