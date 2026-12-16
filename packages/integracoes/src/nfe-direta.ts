// NF-e (modelo 55) e NFC-e (modelo 65) emitidas direto na SEFAZ do estado, com o certificado A1 da empresa.
// Layout 4.00. Ver SPEC-NFE-NFCE-DIRETA.md.
import { createHash, randomInt } from "node:crypto";
import { IntegrationError } from "./http";
import { assinarXml } from "./nfse-nacional";
import { CODIGO_UF, enviarSoap, type AmbienteFiscal, type CertificadoA1, type EnvioSoap } from "./sefaz";

export const NFE_NAMESPACE = "http://www.portalfiscal.inf.br/nfe";
export type ModeloNota = "NFE" | "NFCE";
export const codigoModelo = (modelo: ModeloNota) => (modelo === "NFCE" ? "65" : "55");
const producao = (ambiente: AmbienteFiscal) => ambiente === "producao";
const tpAmb = (ambiente: AmbienteFiscal) => (producao(ambiente) ? "1" : "2");

type Servico = "NFeAutorizacao4" | "NFeConsultaProtocolo4" | "NFeRecepcaoEvento4" | "NFeStatusServico4" | "NFeInutilizacao4";
/** Caminho do serviço em cada SEFAZ (MT usa nomes próprios). */
const BASES: Record<string, Record<ModeloNota, { producao: string; homologacao: string }>> = {
  MT: {
    NFE: {
      producao: "https://nfe.sefaz.mt.gov.br/nfews/v2/services/",
      homologacao: "https://homologacao.sefaz.mt.gov.br/nfews/v2/services/",
    },
    NFCE: {
      producao: "https://nfce.sefaz.mt.gov.br/nfcews/services/",
      homologacao: "https://homologacao.sefaz.mt.gov.br/nfcews/services/",
    },
  },
};
const NOMES_MT: Record<Servico, string> = {
  NFeAutorizacao4: "NfeAutorizacao4",
  NFeConsultaProtocolo4: "NfeConsulta4",
  NFeRecepcaoEvento4: "RecepcaoEvento4",
  NFeStatusServico4: "NfeStatusServico4",
  NFeInutilizacao4: "NfeInutilizacao4",
};
export function urlServico(uf: string, modelo: ModeloNota, ambiente: AmbienteFiscal, servico: Servico) {
  const base = BASES[uf.toUpperCase()]?.[modelo];
  if (!base) throw new IntegrationError(`SEFAZ (emissão direta ainda não configurada para ${uf})`, 422, false);
  return (producao(ambiente) ? base.producao : base.homologacao) + NOMES_MT[servico];
}

/** QR Code e consulta pela chave da NFC-e (publicados pela SEFAZ-MT). */
const QRCODE: Record<string, { producao: [string, string]; homologacao: [string, string] }> = {
  MT: {
    producao: ["http://www.sefaz.mt.gov.br/nfce/consultanfce", "http://www.sefaz.mt.gov.br/nfce/consultanfce"],
    homologacao: ["http://homologacao.sefaz.mt.gov.br/nfce/consultanfce", "http://homologacao.sefaz.mt.gov.br/nfce/consultanfce"],
  },
};

export const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");
/** Texto seguro para XML (sem quebras e com os 5 caracteres especiais escapados). */
export function xmlTexto(valor: unknown, maximo = 500) {
  return String(valor ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maximo)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
const tag = (nome: string, valor: unknown) =>
  valor === undefined || valor === null || valor === "" ? "" : `<${nome}>${xmlTexto(valor)}</${nome}>`;

/** Dígito verificador da chave (módulo 11, pesos 2 a 9). */
export function digitoChave(semDigito: string) {
  let soma = 0,
    peso = 2;
  for (let i = semDigito.length - 1; i >= 0; i--) {
    soma += Number(semDigito[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function montarChave(d: { uf: string; emitidaEm: Date; cnpj: string; modelo: ModeloNota; serie: number; numero: number; codigo: number }) {
  const cUF = CODIGO_UF[d.uf.toUpperCase()];
  if (!cUF) throw new IntegrationError("SEFAZ (UF da empresa)", 422, false);
  const aamm = horarioLocal(d.emitidaEm).slice(2, 7).replace("-", "");
  const base =
    String(cUF) +
    aamm +
    somenteDigitos(d.cnpj).padStart(14, "0") +
    codigoModelo(d.modelo) +
    String(d.serie).padStart(3, "0") +
    String(d.numero).padStart(9, "0") +
    "1" +
    String(d.codigo).padStart(8, "0");
  return base + digitoChave(base);
}

/** Data e hora no fuso de Cuiabá (MT, UTC-4, sem horário de verão), no formato AAAA-MM-DDThh:mm:ss-04:00. */
export function horarioLocal(agora: Date, deslocamentoHoras = -4) {
  const local = new Date(agora.getTime() + deslocamentoHoras * 3_600_000);
  const sinal = deslocamentoHoras < 0 ? "-" : "+";
  return local.toISOString().slice(0, 19) + sinal + String(Math.abs(deslocamentoHoras)).padStart(2, "0") + ":00";
}
export const novoCodigoNumerico = () => randomInt(10_000_000, 99_999_999);
export const sha1Hex = (texto: string) => createHash("sha1").update(texto).digest("hex").toUpperCase();
export { tag, tpAmb, producao, QRCODE, enviarSoap, type EnvioSoap, type CertificadoA1 };

/** Item no formato que a API já monta para a nota (mesmos nomes de campo). */
export type ItemNota = {
  numero_item: string;
  codigo_produto: string;
  descricao: string;
  codigo_ncm: string;
  cest?: string | null;
  cfop: string;
  unidade_comercial: string;
  quantidade_comercial: string;
  valor_unitario_comercial: string;
  valor_bruto: string;
  valor_desconto: string;
  valor_frete: string;
  icms_origem: string;
  icms_situacao_tributaria: string;
  pis_situacao_tributaria?: string;
  pis_aliquota_porcentual?: string;
  pis_base_calculo?: string;
  pis_valor?: string;
  cofins_situacao_tributaria?: string;
  cofins_aliquota_porcentual?: string;
  cofins_base_calculo?: string;
  cofins_valor?: string;
};
export type Endereco = { logradouro: string; numero: string; complemento?: string | null; bairro: string; cidade: string; uf: string; cep: string; codigoIbge: string };
/** Forma de pagamento já no código da SEFAZ (tPag): 01 dinheiro, 03 crédito, 04 débito, 15 boleto, 17 Pix, 18 transferência, 99 outros. */
export type Pagamento = { tPag: string; valor: string; descricao?: string };
export type DadosNota = {
  provedor: "SEFAZ_DIRETA";
  modelo: ModeloNota;
  serie: number;
  numero: number;
  natureza: string;
  presenca: "1" | "2" | "9";
  emitente: { cnpj: string; razaoSocial: string; nomeFantasia?: string | null; ie: string; crt: "1" | "3"; endereco: Endereco; telefone?: string | null };
  destinatario?: { documento: string; nome: string; email?: string | null; endereco?: Endereco | null } | null;
  itens: ItemNota[];
  totais: { produtos: string; desconto: string; frete: string; total: string };
  modalidadeFrete: "0" | "1" | "9";
  pagamentos: Pagamento[];
  informacoes?: string | null;
};
export type ResponsavelTecnico = { cnpj: string; contato: string; email: string; fone: string };

/** Fuso de cada UF (sem horário de verão). */
const FUSO_UF: Record<string, number> = { AC: -5, AM: -4, MT: -4, MS: -4, RO: -4, RR: -4 };
export const fusoDaUf = (uf: string) => FUSO_UF[uf.toUpperCase()] ?? -3;
const HOMOLOGACAO_TEXTO = "NOTA FISCAL EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL";
const dinheiro = (valor: unknown) => Number(valor ?? 0).toFixed(2);
const soma = (valores: unknown[]) => valores.reduce<number>((t, v) => t + Math.round(Number(v ?? 0) * 100), 0) / 100;

function enderecoXml(grupo: "enderEmit" | "enderDest", e: Endereco, fone?: string | null) {
  return (
    `<${grupo}>${tag("xLgr", e.logradouro)}${tag("nro", e.numero)}${tag("xCpl", e.complemento)}${tag("xBairro", e.bairro)}` +
    `${tag("cMun", e.codigoIbge)}${tag("xMun", e.cidade)}${tag("UF", e.uf)}${tag("CEP", somenteDigitos(e.cep))}` +
    `<cPais>1058</cPais><xPais>BRASIL</xPais>${tag("fone", fone ? somenteDigitos(fone) : "")}</${grupo}>`
  );
}

/** ICMS do item. Simples Nacional (CRT 1): CSOSN 102, 103, 300, 400 e 500; regime normal: CST 00, 40, 41 e 60. */
function icmsXml(item: ItemNota, crt: "1" | "3") {
  const orig = tag("orig", item.icms_origem || "0");
  const codigo = String(item.icms_situacao_tributaria ?? "");
  if (crt === "1") {
    if (["102", "103", "300", "400"].includes(codigo)) return `<ICMS><ICMSSN102>${orig}<CSOSN>${codigo}</CSOSN></ICMSSN102></ICMS>`;
    if (codigo === "500") return `<ICMS><ICMSSN500>${orig}<CSOSN>500</CSOSN></ICMSSN500></ICMS>`;
    throw new IntegrationError(`SEFAZ (CSOSN ${codigo || "vazio"} de ${item.descricao} ainda não suportado; use 102, 103, 300, 400 ou 500)`, 422, false);
  }
  if (["40", "41", "50"].includes(codigo)) return `<ICMS><ICMS40>${orig}<CST>${codigo}</CST></ICMS40></ICMS>`;
  if (codigo === "60") return `<ICMS><ICMS60>${orig}<CST>60</CST></ICMS60></ICMS>`;
  throw new IntegrationError(`SEFAZ (CST de ICMS ${codigo || "vazio"} de ${item.descricao} ainda não suportado)`, 422, false);
}

/** PIS ou COFINS do item. Sem dados no produto, usa CST 49 (Simples) com valores zerados. */
function contribuicaoXml(grupo: "PIS" | "COFINS", cst?: string, aliquota?: string, base?: string, valor?: string) {
  const c = cst || "49";
  const p = grupo === "PIS" ? "pPIS" : "pCOFINS",
    v = grupo === "PIS" ? "vPIS" : "vCOFINS";
  if (["01", "02"].includes(c))
    return `<${grupo}><${grupo}Aliq><CST>${c}</CST><vBC>${dinheiro(base)}</vBC><${p}>${Number(aliquota ?? 0).toFixed(4)}</${p}><${v}>${dinheiro(valor)}</${v}></${grupo}Aliq></${grupo}>`;
  if (["04", "05", "06", "07", "08", "09"].includes(c)) return `<${grupo}><${grupo}NT><CST>${c}</CST></${grupo}NT></${grupo}>`;
  return `<${grupo}><${grupo}Outr><CST>${c}</CST><vBC>${dinheiro(base)}</vBC><${p}>${Number(aliquota ?? 0).toFixed(4)}</${p}><${v}>${dinheiro(valor)}</${v}></${grupo}Outr></${grupo}>`;
}

function itemXml(item: ItemNota, indice: number, d: DadosNota, homologacao: boolean) {
  const descricao = homologacao && indice === 0 ? HOMOLOGACAO_TEXTO : item.descricao;
  const quantidade = Number(item.quantidade_comercial).toFixed(4);
  const unitario = Number(item.valor_unitario_comercial).toFixed(10);
  const unidade = (item.unidade_comercial || "UN").slice(0, 6);
  const prod =
    `<prod>${tag("cProd", item.codigo_produto)}<cEAN>SEM GTIN</cEAN>${tag("xProd", descricao)}${tag("NCM", somenteDigitos(item.codigo_ncm))}` +
    `${tag("CEST", item.cest ? somenteDigitos(item.cest) : "")}${tag("CFOP", item.cfop)}${tag("uCom", unidade)}<qCom>${quantidade}</qCom>` +
    `<vUnCom>${unitario}</vUnCom><vProd>${dinheiro(item.valor_bruto)}</vProd><cEANTrib>SEM GTIN</cEANTrib>${tag("uTrib", unidade)}` +
    `<qTrib>${quantidade}</qTrib><vUnTrib>${unitario}</vUnTrib>` +
    (Number(item.valor_frete) > 0 ? `<vFrete>${dinheiro(item.valor_frete)}</vFrete>` : "") +
    (Number(item.valor_desconto) > 0 ? `<vDesc>${dinheiro(item.valor_desconto)}</vDesc>` : "") +
    `<indTot>1</indTot></prod>`;
  // Na NFC-e o grupo de PIS/COFINS é opcional; na NF-e é obrigatório.
  const contribuicoes =
    d.modelo === "NFE" || item.pis_situacao_tributaria || item.cofins_situacao_tributaria
      ? contribuicaoXml("PIS", item.pis_situacao_tributaria, item.pis_aliquota_porcentual, item.pis_base_calculo, item.pis_valor) +
        contribuicaoXml("COFINS", item.cofins_situacao_tributaria, item.cofins_aliquota_porcentual, item.cofins_base_calculo, item.cofins_valor)
      : "";
  return `<det nItem="${indice + 1}">${prod}<imposto>${icmsXml(item, d.emitente.crt)}${contribuicoes}</imposto></det>`;
}

export type OpcoesMontagem = {
  ambiente: AmbienteFiscal;
  emitidaEm: Date;
  codigoNumerico?: number;
  responsavelTecnico?: ResponsavelTecnico | null;
};

/** Monta o XML da nota (sem assinatura) e devolve a chave. */
export function montarNota(d: DadosNota, o: OpcoesMontagem): { chave: string; xml: string } {
  const homologacao = !producao(o.ambiente);
  const uf = d.emitente.endereco.uf.toUpperCase();
  if (!d.itens.length) throw new IntegrationError("SEFAZ (nota sem itens)", 422, false);
  if (d.modelo === "NFE" && !d.destinatario?.endereco) throw new IntegrationError("SEFAZ (NF-e exige destinatário com endereço)", 422, false);
  const codigo = o.codigoNumerico ?? novoCodigoNumerico();
  const chave = montarChave({ uf, emitidaEm: o.emitidaEm, cnpj: d.emitente.cnpj, modelo: d.modelo, serie: d.serie, numero: d.numero, codigo });
  const destinoUf = d.destinatario?.endereco?.uf?.toUpperCase();
  const idDest = destinoUf && destinoUf !== uf ? "2" : "1";
  const ide =
    `<ide><cUF>${CODIGO_UF[uf]}</cUF><cNF>${String(codigo).padStart(8, "0")}</cNF>${tag("natOp", d.natureza)}` +
    `<mod>${codigoModelo(d.modelo)}</mod><serie>${d.serie}</serie><nNF>${d.numero}</nNF>` +
    `<dhEmi>${horarioLocal(o.emitidaEm, fusoDaUf(uf))}</dhEmi><tpNF>1</tpNF><idDest>${idDest}</idDest>` +
    `<cMunFG>${d.emitente.endereco.codigoIbge}</cMunFG><tpImp>${d.modelo === "NFCE" ? 4 : 1}</tpImp><tpEmis>1</tpEmis>` +
    `<cDV>${chave.slice(-1)}</cDV><tpAmb>${tpAmb(o.ambiente)}</tpAmb><finNFe>1</finNFe><indFinal>1</indFinal>` +
    `<indPres>${d.presenca}</indPres>${d.presenca === "1" ? "" : "<indIntermed>0</indIntermed>"}` +
    `<procEmi>0</procEmi><verProc>sistema-loja 1.0</verProc></ide>`;
  const e = d.emitente;
  const emit =
    `<emit><CNPJ>${somenteDigitos(e.cnpj)}</CNPJ>${tag("xNome", e.razaoSocial)}${tag("xFant", e.nomeFantasia)}` +
    `${enderecoXml("enderEmit", e.endereco, e.telefone)}${tag("IE", somenteDigitos(e.ie))}<CRT>${e.crt}</CRT></emit>`;
  let dest = "";
  if (d.destinatario) {
    const doc = somenteDigitos(d.destinatario.documento);
    dest =
      `<dest>${doc.length === 11 ? `<CPF>${doc}</CPF>` : `<CNPJ>${doc}</CNPJ>`}` +
      tag("xNome", homologacao ? "NF-E EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL" : d.destinatario.nome) +
      (d.destinatario.endereco ? enderecoXml("enderDest", d.destinatario.endereco) : "") +
      `<indIEDest>9</indIEDest>${tag("email", d.destinatario.email)}</dest>`;
  }
  const detalhes = d.itens.map((item, i) => itemXml(item, i, d, homologacao)).join("");
  const vPIS = soma(d.itens.map((i) => (["01", "02"].includes(i.pis_situacao_tributaria ?? "") ? i.pis_valor : 0)));
  const vCOFINS = soma(d.itens.map((i) => (["01", "02"].includes(i.cofins_situacao_tributaria ?? "") ? i.cofins_valor : 0)));
  const total =
    `<total><ICMSTot><vBC>0.00</vBC><vICMS>0.00</vICMS><vICMSDeson>0.00</vICMSDeson><vFCP>0.00</vFCP><vBCST>0.00</vBCST>` +
    `<vST>0.00</vST><vFCPST>0.00</vFCPST><vFCPSTRet>0.00</vFCPSTRet><vProd>${dinheiro(d.totais.produtos)}</vProd>` +
    `<vFrete>${dinheiro(d.totais.frete)}</vFrete><vSeg>0.00</vSeg><vDesc>${dinheiro(d.totais.desconto)}</vDesc><vII>0.00</vII>` +
    `<vIPI>0.00</vIPI><vIPIDevol>0.00</vIPIDevol><vPIS>${dinheiro(vPIS)}</vPIS><vCOFINS>${dinheiro(vCOFINS)}</vCOFINS>` +
    `<vOutro>0.00</vOutro><vNF>${dinheiro(d.totais.total)}</vNF></ICMSTot></total>`;
  const pagos = d.pagamentos.length ? d.pagamentos : [{ tPag: "99", valor: d.totais.total, descricao: "Outros" }];
  const troco = Math.max(0, soma(pagos.map((p) => p.valor)) - Number(d.totais.total));
  const pag =
    `<pag>${pagos
      .map(
        (p) =>
          `<detPag><tPag>${p.tPag}</tPag>${p.tPag === "99" ? tag("xPag", p.descricao || "Outros") : ""}<vPag>${dinheiro(p.valor)}</vPag>` +
          // Cartão e Pix: a SEFAZ exige o grupo card (rejeição 391); tpIntegra 2 = maquininha/Pix sem integração.
          (["03", "04", "17"].includes(p.tPag) ? "<card><tpIntegra>2</tpIntegra></card>" : "") +
          `</detPag>`,
      )
      .join("")}${troco > 0 ? `<vTroco>${dinheiro(troco)}</vTroco>` : ""}</pag>`;
  const adicionais = d.informacoes ? `<infAdic>${tag("infCpl", d.informacoes)}</infAdic>` : "";
  const rt = o.responsavelTecnico;
  const respTec = rt
    ? `<infRespTec><CNPJ>${somenteDigitos(rt.cnpj)}</CNPJ>${tag("xContato", rt.contato)}${tag("email", rt.email)}${tag("fone", somenteDigitos(rt.fone))}</infRespTec>`
    : "";
  const infNFe =
    `<infNFe versao="4.00" Id="NFe${chave}">${ide}${emit}${dest}${detalhes}${total}` +
    `<transp><modFrete>${d.modalidadeFrete}</modFrete></transp>${pag}${adicionais}${respTec}</infNFe>`;
  return { chave, xml: `<NFe xmlns="${NFE_NAMESPACE}">${infNFe}</NFe>` };
}

/** CSC da NFC-e: identificador (sem zeros à esquerda no QR Code) e o código, lido só do servidor. */
export type Csc = { id: string; codigo: string };

/** QR Code versão 2 (emissão online): p = chave|2|tpAmb|idCSC|SHA1(chave|2|tpAmb|idCSC + CSC). */
export function suplementoNfce(chave: string, ambiente: AmbienteFiscal, uf: string, csc: Csc) {
  const urls = QRCODE[uf.toUpperCase()]?.[producao(ambiente) ? "producao" : "homologacao"];
  if (!urls) throw new IntegrationError(`SEFAZ (QR Code da NFC-e não configurado para ${uf})`, 422, false);
  const idToken = String(Number(somenteDigitos(csc.id)));
  if (!csc.codigo || idToken === "NaN" || idToken === "0") throw new IntegrationError("SEFAZ (CSC da NFC-e não configurado no servidor)", 422, false);
  const parametros = `${chave}|2|${tpAmb(ambiente)}|${idToken}`;
  const qrCode = `${urls[0]}?p=${parametros}|${sha1Hex(parametros + csc.codigo)}`;
  return { qrCode, xml: `<infNFeSupl><qrCode><![CDATA[${qrCode}]]></qrCode><urlChave>${urls[1]}</urlChave></infNFeSupl>` };
}

/** Assina o infNFe; na NFC-e o infNFeSupl entra entre o infNFe e a assinatura (fora da parte assinada). */
export function assinarNota(xml: string, certificado: CertificadoA1, suplemento?: string) {
  const assinado = assinarXml(xml, "infNFe", certificado);
  if (!suplemento) return assinado;
  return assinado.replace("</infNFe>", "</infNFe>" + suplemento);
}

const WSDL = (servico: string) => `http://www.portalfiscal.inf.br/nfe/wsdl/${servico}`;
export function envelope(servico: Servico, corpo: string) {
  return (
    `<?xml version="1.0" encoding="utf-8"?><soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope"><soap12:Body>` +
    `<nfeDadosMsg xmlns="${WSDL(servico)}">${corpo}</nfeDadosMsg></soap12:Body></soap12:Envelope>`
  );
}
const ACOES: Record<Servico, string> = {
  NFeAutorizacao4: "nfeAutorizacaoLote",
  NFeConsultaProtocolo4: "nfeConsultaNF",
  NFeRecepcaoEvento4: "nfeRecepcaoEvento",
  NFeStatusServico4: "nfeStatusServicoNF",
  NFeInutilizacao4: "nfeInutilizacaoNF",
};
export async function chamar(
  servico: Servico,
  corpo: string,
  o: { uf: string; modelo: ModeloNota; ambiente: AmbienteFiscal; certificado: CertificadoA1 },
  envio: EnvioSoap = enviarSoap,
) {
  return envio(urlServico(o.uf, o.modelo, o.ambiente, servico), `${WSDL(servico)}/${ACOES[servico]}`, envelope(servico, corpo), o.certificado);
}

/** Primeiro trecho <nome ...>...</nome> do XML de resposta (as respostas da SEFAZ não repetem estes grupos). */
export function trecho(xml: string, nome: string) {
  const m = xml.match(new RegExp(`<(?:\\w+:)?${nome}[\\s>][\\s\\S]*?</(?:\\w+:)?${nome}>`));
  return m ? m[0] : "";
}
export const valor = (xml: string, nome: string) => (xml.match(new RegExp(`<(?:\\w+:)?${nome}>([^<]*)</`)) ?? [])[1] ?? "";

export type ResultadoAutorizacao =
  | { ok: true; chave: string; protocolo: string; recebidaEm: string; xml: string; cStat: string; motivo: string }
  | { ok: false; chave: string; cStat: string; motivo: string };

/** Envia uma nota assinada (lote de uma nota, síncrono) e devolve o nfeProc quando autorizada. */
export async function autorizar(
  notaAssinada: string,
  chave: string,
  o: { uf: string; modelo: ModeloNota; ambiente: AmbienteFiscal; certificado: CertificadoA1 },
  envio: EnvioSoap = enviarSoap,
): Promise<ResultadoAutorizacao> {
  const lote = String(Date.now()).slice(-15);
  const corpo = `<enviNFe xmlns="${NFE_NAMESPACE}" versao="4.00"><idLote>${lote}</idLote><indSinc>1</indSinc>${notaAssinada.replace(/^<\?xml[^>]*>/, "")}</enviNFe>`;
  const resposta = await chamar("NFeAutorizacao4", corpo, o, envio);
  const ret = trecho(resposta, "retEnviNFe");
  if (!ret) throw new IntegrationError("SEFAZ (resposta da autorização ilegível)", 502, true);
  const prot = trecho(ret, "protNFe");
  const cStat = prot ? valor(prot, "cStat") : valor(ret, "cStat");
  const motivo = prot ? valor(prot, "xMotivo") : valor(ret, "xMotivo");
  // 100 autorizada; 150 autorizada fora de prazo.
  if (prot && (cStat === "100" || cStat === "150")) {
    const xml = `<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="${NFE_NAMESPACE}" versao="4.00">${notaAssinada.replace(/^<\?xml[^>]*>/, "")}${prot}</nfeProc>`;
    return { ok: true, chave, protocolo: valor(prot, "nProt"), recebidaEm: valor(prot, "dhRecbto"), xml, cStat, motivo };
  }
  return { ok: false, chave, cStat, motivo };
}

/** Consulta a situação pela chave; devolve o protNFe quando a nota está autorizada. */
export async function consultarChave(
  chave: string,
  o: { uf: string; modelo: ModeloNota; ambiente: AmbienteFiscal; certificado: CertificadoA1 },
  envio: EnvioSoap = enviarSoap,
) {
  const corpo = `<consSitNFe xmlns="${NFE_NAMESPACE}" versao="4.00"><tpAmb>${tpAmb(o.ambiente)}</tpAmb><xServ>CONSULTAR</xServ><chNFe>${chave}</chNFe></consSitNFe>`;
  const resposta = await chamar("NFeConsultaProtocolo4", corpo, o, envio);
  const ret = trecho(resposta, "retConsSitNFe");
  const prot = trecho(ret, "protNFe");
  return { cStat: valor(ret, "cStat"), motivo: valor(ret, "xMotivo"), protNFe: prot, autorizada: ["100", "150"].includes(valor(prot, "cStat")) };
}

const CONDICAO_CCE =
  "A Carta de Correcao e disciplinada pelo paragrafo 1o-A do art. 7o do Convenio S/N, de 15 de dezembro de 1970 e pode ser utilizada para regularizacao de erro ocorrido na emissao de documento fiscal, desde que o erro nao esteja relacionado com: I - as variaveis que determinam o valor do imposto tais como: base de calculo, aliquota, diferenca de preco, quantidade, valor da operacao ou da prestacao; II - a correcao de dados cadastrais que implique mudanca do remetente ou do destinatario; III - a data de emissao ou de saida.";

export type Evento =
  | { tipo: "cancelamento"; protocolo: string; justificativa: string }
  | { tipo: "correcao"; correcao: string; sequencia: number };

/** Monta e assina o evento (110111 cancelamento; 110110 carta de correção). */
export function montarEvento(chave: string, cnpj: string, ambiente: AmbienteFiscal, evento: Evento, agora: Date, certificado: CertificadoA1) {
  const tpEvento = evento.tipo === "cancelamento" ? "110111" : "110110";
  const seq = evento.tipo === "cancelamento" ? 1 : evento.sequencia;
  const texto = evento.tipo === "cancelamento" ? evento.justificativa : evento.correcao;
  if (xmlTexto(texto, 1000).length < 15) throw new IntegrationError("SEFAZ (texto do evento precisa de pelo menos 15 caracteres)", 422, false);
  const cUF = chave.slice(0, 2);
  const id = `ID${tpEvento}${chave}${String(seq).padStart(2, "0")}`;
  const detalhe =
    evento.tipo === "cancelamento"
      ? `<detEvento versao="1.00"><descEvento>Cancelamento</descEvento><nProt>${evento.protocolo}</nProt>${tag("xJust", texto.slice(0, 255))}</detEvento>`
      : `<detEvento versao="1.00"><descEvento>Carta de Correcao</descEvento>${tag("xCorrecao", texto.slice(0, 1000))}<xCondUso>${CONDICAO_CCE}</xCondUso></detEvento>`;
  const xml =
    `<evento xmlns="${NFE_NAMESPACE}" versao="1.00"><infEvento Id="${id}"><cOrgao>${cUF}</cOrgao><tpAmb>${tpAmb(ambiente)}</tpAmb>` +
    `<CNPJ>${somenteDigitos(cnpj)}</CNPJ><chNFe>${chave}</chNFe><dhEvento>${horarioLocal(agora, fusoDaUf(ufDaChave(cUF)))}</dhEvento>` +
    `<tpEvento>${tpEvento}</tpEvento><nSeqEvento>${seq}</nSeqEvento><verEvento>1.00</verEvento>${detalhe}</infEvento></evento>`;
  return assinarXml(xml, "infEvento", certificado);
}
const ufDaChave = (cUF: string) => Object.entries(CODIGO_UF).find(([, c]) => String(c) === cUF)?.[0] ?? "";

/** Envia o evento; 135/136 registrado, 155 cancelamento fora de prazo homologado. */
export async function enviarEvento(
  eventoAssinado: string,
  o: { uf: string; modelo: ModeloNota; ambiente: AmbienteFiscal; certificado: CertificadoA1 },
  envio: EnvioSoap = enviarSoap,
) {
  const corpo = `<envEvento xmlns="${NFE_NAMESPACE}" versao="1.00"><idLote>${String(Date.now()).slice(-15)}</idLote>${eventoAssinado.replace(/^<\?xml[^>]*>/, "")}</envEvento>`;
  const resposta = await chamar("NFeRecepcaoEvento4", corpo, o, envio);
  const ret = trecho(resposta, "retEvento");
  const cStat = valor(ret, "cStat") || valor(resposta, "cStat");
  const motivo = valor(ret, "xMotivo") || valor(resposta, "xMotivo");
  const registrado = ["135", "136", "155"].includes(cStat);
  const xml = registrado
    ? `<?xml version="1.0" encoding="UTF-8"?><procEventoNFe xmlns="${NFE_NAMESPACE}" versao="1.00">${eventoAssinado.replace(/^<\?xml[^>]*>/, "")}${ret}</procEventoNFe>`
    : "";
  return { registrado, cStat, motivo, protocolo: valor(ret, "nProt"), xml };
}

export type Inutilizacao = { uf: string; cnpj: string; modelo: ModeloNota; serie: number; inicio: number; fim: number; justificativa: string; ano: number };

/** Pedido de inutilização (infInut) assinado. Id = ID + cUF + ano + CNPJ + modelo + série(3) + início(9) + fim(9). */
export function montarInutilizacao(d: Inutilizacao, ambiente: AmbienteFiscal, certificado: CertificadoA1) {
  const cUF = CODIGO_UF[d.uf.toUpperCase()];
  if (!cUF) throw new IntegrationError(`SEFAZ (UF ${d.uf} desconhecida)`, 422, false);
  const cnpj = somenteDigitos(d.cnpj);
  const justificativa = String(d.justificativa ?? "").replace(/\s+/g, " ").trim().slice(0, 255);
  if (justificativa.length < 15) throw new IntegrationError("SEFAZ (justificativa precisa de pelo menos 15 letras)", 400, false);
  if (!Number.isInteger(d.inicio) || !Number.isInteger(d.fim) || d.inicio < 1 || d.fim < d.inicio || d.fim > 999_999_999)
    throw new IntegrationError("SEFAZ (faixa de números inválida)", 400, false);
  const ano = String(d.ano % 100).padStart(2, "0");
  const mod = codigoModelo(d.modelo);
  const id = `ID${cUF}${ano}${cnpj}${mod}${String(d.serie).padStart(3, "0")}${String(d.inicio).padStart(9, "0")}${String(d.fim).padStart(9, "0")}`;
  const xml =
    `<inutNFe xmlns="${NFE_NAMESPACE}" versao="4.00"><infInut Id="${id}"><tpAmb>${tpAmb(ambiente)}</tpAmb><xServ>INUTILIZAR</xServ>` +
    `<cUF>${cUF}</cUF><ano>${ano}</ano><CNPJ>${cnpj}</CNPJ><mod>${mod}</mod><serie>${d.serie}</serie>` +
    `<nNFIni>${d.inicio}</nNFIni><nNFFin>${d.fim}</nNFFin>${tag("xJust", justificativa)}</infInut></inutNFe>`;
  return assinarXml(xml, "infInut", certificado);
}

/** Envia a inutilização; 102 = homologada. Devolve o procInutNFe para guardar. */
export async function inutilizar(
  pedidoAssinado: string,
  o: { uf: string; modelo: ModeloNota; ambiente: AmbienteFiscal; certificado: CertificadoA1 },
  envio: EnvioSoap = enviarSoap,
) {
  const pedido = pedidoAssinado.replace(/^<\?xml[^>]*>/, "");
  const resposta = await chamar("NFeInutilizacao4", pedido, o, envio);
  const ret = trecho(resposta, "retInutNFe");
  const cStat = valor(ret, "cStat") || valor(resposta, "cStat");
  const motivo = valor(ret, "xMotivo") || valor(resposta, "xMotivo");
  const homologada = cStat === "102";
  const xml = homologada ? `<?xml version="1.0" encoding="UTF-8"?><procInutNFe xmlns="${NFE_NAMESPACE}" versao="4.00">${pedido}${ret}</procInutNFe>` : "";
  return { homologada, cStat, motivo, protocolo: valor(ret, "nProt"), xml };
}
