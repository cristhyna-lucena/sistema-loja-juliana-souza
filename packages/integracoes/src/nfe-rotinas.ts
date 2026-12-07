// Rotinas do processador para NF-e e NFC-e emitidas direto na SEFAZ (nota com payload.provedor = "SEFAZ_DIRETA").
import { readFileSync } from "node:fs";
import { Prisma, type PrismaClient } from "@sistema/db";
import { IntegrationError } from "./http";
import { carregarCertificadoA1, enviarSoap, type CertificadoA1, type EnvioSoap } from "./sefaz";
import {
  assinarNota, autorizar, consultarChave, enviarEvento, montarEvento, montarNota, suplementoNfce,
  type Csc, type DadosNota, type ResponsavelTecnico,
} from "./nfe-direta";

type Job = Prisma.IntegracaoJobGetPayload<{}>;
type Nota = Prisma.NotaEmitidaGetPayload<{}>;
export type DependenciasNfe = {
  certificado?: () => CertificadoA1;
  envio?: EnvioSoap;
  agora?: () => Date;
  csc?: () => Csc;
  responsavelTecnico?: () => ResponsavelTecnico | null;
};

export const ehSefazDireta = (nota: Nota) => (nota.payload as { provedor?: unknown } | null)?.provedor === "SEFAZ_DIRETA";
/** PDF (DANFE ou DANFE NFC-e) gerado pelo próprio sistema a partir do XML autorizado. */
export const urlDanfeSistema = (notaId: string) => `/api/gestao/fiscal/emitidas/${notaId}/danfe`;

/** CSC da NFC-e lido só do servidor: NFCE_CSC_ID e o código em NFCE_CSC_ARQUIVO (arquivo com acesso restrito). */
export function carregarCsc(): Csc {
  const id = process.env.NFCE_CSC_ID ?? "";
  const arquivo = process.env.NFCE_CSC_ARQUIVO ?? "";
  let codigo = "";
  try {
    codigo = arquivo ? readFileSync(arquivo, "utf8").trim() : "";
  } catch {
    codigo = "";
  }
  if (!id || !codigo) throw new IntegrationError("NFC-e (CSC não configurado no servidor)", 422, false);
  return { id, codigo };
}
export function carregarResponsavelTecnico(): ResponsavelTecnico | null {
  const { RESP_TECNICO_CNPJ: cnpj, RESP_TECNICO_CONTATO: contato, RESP_TECNICO_EMAIL: email, RESP_TECNICO_FONE: fone } = process.env;
  return cnpj && contato && email && fone ? { cnpj, contato, email, fone } : null;
}

const nomeModelo = (d: DadosNota) => (d.modelo === "NFCE" ? "NFC-e" : "NF-e");

export async function processarNotaDireta(
  db: PrismaClient,
  job: Job,
  nota: Nota,
  ambiente: string,
  payload: { motivo?: unknown; correcao?: unknown },
  dep: DependenciasNfe = {},
) {
  // Nota já autorizada ou cancelada: emitir ou consultar de novo não tem o que fazer.
  if ((job.tipo === "FOCUS_EMITIR" || job.tipo === "FOCUS_CONSULTAR") && (nota.status === "AUTORIZADA" || nota.status === "CANCELADA")) return;
  const dados = nota.payload as unknown as DadosNota;
  const certificado = (dep.certificado ?? carregarCertificadoA1)();
  const envio = dep.envio ?? enviarSoap;
  const agora = (dep.agora ?? (() => new Date()))();
  const retorno = (nota.retorno ?? {}) as Record<string, unknown>;
  const uf = dados.emitente.endereco.uf;
  // O ambiente da nota fica gravado na primeira tentativa: cancelar depois usa o mesmo.
  const amb = typeof retorno.ambiente === "string" ? retorno.ambiente : ambiente;
  const opcoes = { uf, modelo: dados.modelo, ambiente: amb, certificado };
  const atualizar = (data: Prisma.NotaEmitidaUpdateManyMutationInput) =>
    db.notaEmitida.updateMany({ where: { empresaId: job.empresaId, id: nota.id }, data });

  if (job.tipo === "FOCUS_EMITIR" || job.tipo === "FOCUS_CONSULTAR") {
    if (nota.status === "AUTORIZADA" || nota.status === "CANCELADA") return;
    let chave = typeof retorno.chave === "string" ? retorno.chave : "";
    let assinado = typeof retorno.xmlAssinado === "string" ? retorno.xmlAssinado : "";
    if (chave && assinado) {
      // Já foi enviada antes (resposta perdida?): pergunta pela chave antes de reenviar o mesmo XML.
      const c = await consultarChave(chave, opcoes, envio);
      if (c.autorizada) {
        const xml = `<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">${assinado.replace(/^<\?xml[^>]*>/, "")}${c.protNFe}</nfeProc>`;
        await atualizar({ status: "AUTORIZADA", xml, danfeUrl: urlDanfeSistema(nota.id), mensagem: `${nomeModelo(dados)} nº ${dados.numero} autorizada`, retorno: { provedor: "SEFAZ_DIRETA", ambiente: amb, chave, protocolo: c.protNFe.match(/<nProt>(\d+)</)?.[1] ?? "" } as Prisma.InputJsonObject });
        return;
      }
    } else {
      if (job.tipo === "FOCUS_CONSULTAR") return;
      const montada = montarNota(dados, { ambiente: amb, emitidaEm: agora, responsavelTecnico: (dep.responsavelTecnico ?? carregarResponsavelTecnico)() });
      chave = montada.chave;
      const suplemento = dados.modelo === "NFCE" ? suplementoNfce(chave, amb, uf, (dep.csc ?? carregarCsc)()).xml : undefined;
      assinado = assinarNota(montada.xml, certificado, suplemento);
      await atualizar({ status: "PROCESSANDO", retorno: { provedor: "SEFAZ_DIRETA", ambiente: amb, chave, xmlAssinado: assinado } as Prisma.InputJsonObject });
    }
    const r = await autorizar(assinado, chave, opcoes, envio);
    if (r.ok) {
      await atualizar({
        status: "AUTORIZADA",
        xml: r.xml,
        danfeUrl: urlDanfeSistema(nota.id),
        mensagem: `${nomeModelo(dados)} nº ${dados.numero} autorizada`,
        retorno: { provedor: "SEFAZ_DIRETA", ambiente: amb, chave, protocolo: r.protocolo, autorizadaEm: r.recebidaEm } as Prisma.InputJsonObject,
      });
    } else {
      await atualizar({
        status: "ERRO",
        mensagem: `${r.cStat} ${r.motivo}`.slice(0, 1000),
        retorno: { provedor: "SEFAZ_DIRETA", ambiente: amb, chave, cStat: r.cStat, motivo: r.motivo } as Prisma.InputJsonObject,
      });
    }
    return;
  }

  if (job.tipo === "FOCUS_CANCELAR" || job.tipo === "FOCUS_CORRIGIR") {
    const chave = typeof retorno.chave === "string" ? retorno.chave : "";
    const protocolo = typeof retorno.protocolo === "string" ? retorno.protocolo : "";
    if (nota.status !== "AUTORIZADA" || !chave || !protocolo)
      throw new IntegrationError(`${nomeModelo(dados)} (só nota autorizada pode ser cancelada ou corrigida)`, 409, false);
    const correcoes = Array.isArray(retorno.correcoes) ? (retorno.correcoes as Prisma.JsonArray) : [];
    if (job.tipo === "FOCUS_CORRIGIR" && dados.modelo !== "NFE")
      throw new IntegrationError("NFC-e não tem carta de correção", 400, false);
    const evento =
      job.tipo === "FOCUS_CANCELAR"
        ? montarEvento(chave, dados.emitente.cnpj, amb, { tipo: "cancelamento", protocolo, justificativa: String(payload.motivo ?? "") }, agora, certificado)
        : montarEvento(chave, dados.emitente.cnpj, amb, { tipo: "correcao", correcao: String(payload.correcao ?? ""), sequencia: correcoes.length + 1 }, agora, certificado);
    const r = await enviarEvento(evento, opcoes, envio);
    if (!r.registrado) {
      await atualizar({ mensagem: `${job.tipo === "FOCUS_CANCELAR" ? "Cancelamento" : "Carta de correção"} recusada: ${r.cStat} ${r.motivo}`.slice(0, 1000) });
      throw new IntegrationError(`SEFAZ (${r.cStat} ${r.motivo})`, 422, false);
    }
    if (job.tipo === "FOCUS_CANCELAR")
      await atualizar({
        status: "CANCELADA",
        mensagem: `${nomeModelo(dados)} nº ${dados.numero} cancelada`,
        retorno: { ...retorno, cancelamentoProtocolo: r.protocolo, cancelamentoXml: r.xml } as Prisma.InputJsonObject,
      });
    else
      await atualizar({
        mensagem: `Carta de correção nº ${correcoes.length + 1} registrada`,
        retorno: { ...retorno, correcoes: [...correcoes, { protocolo: r.protocolo, texto: String(payload.correcao ?? ""), xml: r.xml }] } as Prisma.InputJsonObject,
      });
    return;
  }
  throw new IntegrationError("SEFAZ (operação não disponível)", 400, false);
}
