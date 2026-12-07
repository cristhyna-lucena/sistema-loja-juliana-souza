import { Inject, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { randomBytes, randomUUID } from "node:crypto";
import { Prisma } from "@sistema/db";
import { TEXTO_CONSENTIMENTO_NOVIDADES, type InteresseNovidadeDTO, type NovidadesInscricaoInput } from "@sistema/shared";
import { DatabaseService } from "../database.service";
import { AuthService } from "../auth/auth.service";

const MENSAGEM_OK = "Cadastro recebido! Enviamos uma mensagem de boas-vindas para o seu e-mail.";

// Cadastro de interesse em novidades (site) e lista para o painel.
@Injectable()
export class NovidadesService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(AuthService) private readonly auth: AuthService,
  ) {}

  private async empresaId() {
    const empresas = await this.db.client.empresa.findMany({ where: { ativa: true, ...(process.env.EMPRESA_ID ? { id: process.env.EMPRESA_ID } : {}) }, select: { id: true }, take: 2 });
    if (empresas.length !== 1) throw new ServiceUnavailableException("Loja indisponível no momento.");
    return empresas[0].id;
  }

  async inscrever(input: NovidadesInscricaoInput, ip: string) {
    await this.auth.limitar("novidades:" + input.email, ip);
    const empresaId = await this.empresaId();
    const agora = new Date();
    await this.db.client.$transaction(async (tx) => {
      const atual = await tx.interesseNovidade.findUnique({ where: { empresaId_email: { empresaId, email: input.email } } });
      // Já ativo: só atualiza o nome, sem reenviar e-mail.
      if (atual && !atual.descadastradoEm) {
        await tx.interesseNovidade.update({ where: { id: atual.id }, data: { nome: input.nome } });
        return;
      }
      const token = randomBytes(32).toString("base64url");
      const dados = { nome: input.nome, consentimentoEm: agora, textoConsentimento: TEXTO_CONSENTIMENTO_NOVIDADES, tokenDescadastro: token, descadastradoEm: null };
      if (atual) await tx.interesseNovidade.update({ where: { id: atual.id }, data: dados });
      else await tx.interesseNovidade.create({ data: { empresaId, email: input.email, ...dados } });
      if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return;
      const origem = process.env.LOJA_ORIGIN ?? "http://127.0.0.1:3000";
      const sair = new URL("/novidades/sair", origem);
      sair.hash = token;
      await tx.integracaoJob.create({
        data: {
          empresaId,
          tipo: "EMAIL",
          referencia: randomUUID(),
          payload: {
            para: input.email,
            assunto: "Boas-vindas às novidades da Juliana Souza",
            texto:
              "Olá, " + input.nome + "!\n\n" +
              "Obrigada por se cadastrar. A partir de agora você recebe em primeira mão as novidades, lançamentos e promoções da Juliana Souza.\n\n" +
              "Conheça a loja: " + origem + "\n\n" +
              "Com carinho,\nJuliana Souza — Amor em cada detalhe\n\n" +
              "Não quer mais receber? Cancele aqui: " + sair.toString(),
          },
        },
      });
    });
    return { message: MENSAGEM_OK };
  }

  async sair(token: string) {
    const atual = await this.db.client.interesseNovidade.findUnique({ where: { tokenDescadastro: token } });
    if (!atual) throw new NotFoundException("Link inválido ou já utilizado.");
    if (!atual.descadastradoEm) await this.db.client.interesseNovidade.update({ where: { id: atual.id }, data: { descadastradoEm: new Date() } });
    return { message: "Pronto. Você não vai mais receber novidades por e-mail." };
  }

  private filtro(empresaId: string, q: string, situacao: "ATIVOS" | "DESCADASTRADOS" | "TODOS"): Prisma.InteresseNovidadeWhereInput {
    return {
      empresaId,
      ...(situacao === "ATIVOS" ? { descadastradoEm: null } : situacao === "DESCADASTRADOS" ? { descadastradoEm: { not: null } } : {}),
      ...(q ? { OR: [{ nome: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {}),
    };
  }

  private dto(row: { id: string; nome: string; email: string; consentimentoEm: Date; descadastradoEm: Date | null; createdAt: Date }): InteresseNovidadeDTO {
    return { id: row.id, nome: row.nome, email: row.email, consentimentoEm: row.consentimentoEm.toISOString(), descadastradoEm: row.descadastradoEm?.toISOString() ?? null, createdAt: row.createdAt.toISOString() };
  }

  async listar(empresaId: string, q: string, situacao: "ATIVOS" | "DESCADASTRADOS" | "TODOS", page: number) {
    const where = this.filtro(empresaId, q, situacao), pageSize = 30;
    const [total, ativos, rows] = await Promise.all([
      this.db.client.interesseNovidade.count({ where }),
      this.db.client.interesseNovidade.count({ where: { empresaId, descadastradoEm: null } }),
      this.db.client.interesseNovidade.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    return { itens: rows.map((r) => this.dto(r)), total, ativos, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async csv(empresaId: string, q: string, situacao: "ATIVOS" | "DESCADASTRADOS" | "TODOS") {
    const rows = await this.db.client.interesseNovidade.findMany({ where: this.filtro(empresaId, q, situacao), orderBy: { createdAt: "desc" }, take: 20000 });
    const campo = (v: string) => '"' + v.replace(/"/g, '""').replace(/^[=+\-@\t\r]/, "'$&") + '"';
    const data = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
    const linhas = rows.map((r) => [r.nome, r.email, data(r.createdAt), r.descadastradoEm ? "Descadastrado" : "Ativo", data(r.descadastradoEm)].map(campo).join(";"));
    return "﻿" + ["Nome;E-mail;Cadastro;Situação;Descadastro", ...linhas].join("\r\n") + "\r\n";
  }
}
