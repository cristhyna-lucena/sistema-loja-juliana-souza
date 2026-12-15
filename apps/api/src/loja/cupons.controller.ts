import { Body, Controller, Get, Inject, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { cupomSchema, cupomEdicaoSchema, gestaoId } from "@sistema/shared";
import { AuthGuard, type AuthRequest, Perfis } from "../auth/auth.guard";
import { CatalogoOriginGuard } from "../catalogo/catalogo.controller";
import { validar } from "../operacoes/operacoes.controller";
import { CuponsService } from "./cupons.service";

/** Cupons do site, criados no painel. */
@Controller("cupons")
@UseGuards(AuthGuard, CatalogoOriginGuard)
@Perfis("ADMIN")
export class CuponsController {
  constructor(@Inject(CuponsService) private readonly service: CuponsService) {}
  @Get() listar(@Req() req: AuthRequest) {
    return this.service.listar(req.usuario.empresaId);
  }
  @Post() criar(@Req() req: AuthRequest, @Body() body: unknown) {
    return this.service.criar(req.usuario, validar(cupomSchema, body));
  }
  @Patch(":id") editar(@Req() req: AuthRequest, @Param("id") id: string, @Body() body: unknown) {
    return this.service.editar(req.usuario, validar(gestaoId, id), validar(cupomEdicaoSchema, body));
  }
}
