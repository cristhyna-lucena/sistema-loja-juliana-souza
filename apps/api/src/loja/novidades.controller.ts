import { Body, Controller, Get, HttpCode, Inject, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { novidadesInscricaoSchema, novidadesListaSchema, novidadesSairSchema } from "@sistema/shared";
import { AuthGuard, AuthRequest, Perfis } from "../auth/auth.guard";
import { CatalogoOriginGuard } from "../catalogo/catalogo.controller";
import { validar } from "../operacoes/operacoes.controller";
import { LojaOriginGuard } from "./loja.controller";
import { NovidadesService } from "./novidades.service";

// Site: cadastro e descadastro de novidades.
@Controller("loja/novidades")
@UseGuards(LojaOriginGuard)
export class LojaNovidadesController {
  constructor(@Inject(NovidadesService) private readonly service: NovidadesService) {}
  @Post() @HttpCode(200) inscrever(@Req() req: Request, @Body() body: unknown) {
    return this.service.inscrever(validar(novidadesInscricaoSchema, body), req.ip ?? "local");
  }
  @Post("sair") @HttpCode(200) sair(@Body() body: unknown) {
    return this.service.sair(validar(novidadesSairSchema, body).token);
  }
}

// Painel: lista e exportação dos interessados.
@Controller("novidades")
@UseGuards(AuthGuard, CatalogoOriginGuard)
@Perfis("ADMIN", "OPERADOR")
export class NovidadesController {
  constructor(@Inject(NovidadesService) private readonly service: NovidadesService) {}
  @Get() listar(@Req() req: AuthRequest, @Query() query: unknown) {
    const filtro = validar(novidadesListaSchema, query);
    return this.service.listar(req.usuario.empresaId, filtro.q, filtro.situacao, filtro.page);
  }
  @Get("csv") async csv(@Req() req: AuthRequest, @Query() query: unknown, @Res() response: Response) {
    const filtro = validar(novidadesListaSchema, query);
    const texto = await this.service.csv(req.usuario.empresaId, filtro.q, filtro.situacao);
    response.setHeader("Content-Type", "text/csv; charset=utf-8");
    response.setHeader("Content-Disposition", 'attachment; filename="interessados-novidades.csv"');
    response.send(texto);
  }
}
