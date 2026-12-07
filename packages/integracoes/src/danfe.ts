// DANFE (NF-e, A4) e DANFE NFC-e (bobina 80 mm) gerados pelo sistema a partir do XML autorizado (nfeProc).
import { XMLParser } from "fast-xml-parser";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import { formatarDataHora, formatarDocumento, formatarReais, textoParaPdf } from "./danfse";

type No = Record<string, unknown>;
const leitor = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true, parseTagValue: false, cdataPropName: false });
const no = (v: unknown): No => (v && typeof v === "object" && !Array.isArray(v) ? (v as No) : {});
const txt = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const lista = (v: unknown) => (Array.isArray(v) ? v : v === undefined ? [] : [v]);

const PAGAMENTOS: Record<string, string> = {
  "01": "Dinheiro", "02": "Cheque", "03": "Cartão de crédito", "04": "Cartão de débito", "05": "Crédito loja", "15": "Boleto",
  "16": "Depósito", "17": "Pix", "18": "Transferência", "90": "Sem pagamento", "99": "Outros",
};

/** Dados da nota autorizada usados no PDF. */
export function lerNotaAutorizada(xml: string) {
  const raiz = leitor.parse(xml) as No;
  const proc = no(raiz.nfeProc);
  const nfe = no(proc.NFe ?? raiz.NFe);
  const inf = no(nfe.infNFe);
  const ide = no(inf.ide), emit = no(inf.emit), dest = no(inf.dest), tot = no(no(inf.total).ICMSTot);
  const ender = no(emit.enderEmit), enderDest = no(dest.enderDest);
  const prot = no(no(proc.protNFe).infProt);
  const chave = txt(inf["@_Id"]).replace(/^NFe/, "");
  return {
    modelo: txt(ide.mod) === "65" ? ("NFCE" as const) : ("NFE" as const),
    chave,
    numero: txt(ide.nNF),
    serie: txt(ide.serie),
    emitidaEm: txt(ide.dhEmi),
    natureza: txt(ide.natOp),
    homologacao: txt(ide.tpAmb) === "2",
    emitente: {
      nome: txt(emit.xNome), fantasia: txt(emit.xFant), cnpj: txt(emit.CNPJ), ie: txt(emit.IE),
      endereco: `${txt(ender.xLgr)}, ${txt(ender.nro)}${txt(ender.xCpl) ? " - " + txt(ender.xCpl) : ""} - ${txt(ender.xBairro)} - ${txt(ender.xMun)}/${txt(ender.UF)} - CEP ${txt(ender.CEP)}`,
      fone: txt(ender.fone),
    },
    destinatario: dest.xNome || dest.CPF || dest.CNPJ
      ? {
          nome: txt(dest.xNome), documento: txt(dest.CPF ?? dest.CNPJ),
          endereco: enderDest.xLgr ? `${txt(enderDest.xLgr)}, ${txt(enderDest.nro)} - ${txt(enderDest.xBairro)} - ${txt(enderDest.xMun)}/${txt(enderDest.UF)} - CEP ${txt(enderDest.CEP)}` : "",
        }
      : null,
    itens: lista(inf.det).map((d) => {
      const p = no(no(d).prod);
      return { codigo: txt(p.cProd), descricao: txt(p.xProd), ncm: txt(p.NCM), cfop: txt(p.CFOP), unidade: txt(p.uCom), quantidade: txt(p.qCom), unitario: txt(p.vUnCom), total: txt(p.vProd) };
    }),
    totais: { produtos: txt(tot.vProd), desconto: txt(tot.vDesc), frete: txt(tot.vFrete), total: txt(tot.vNF) },
    pagamentos: lista(no(inf.pag).detPag).map((p) => ({ forma: PAGAMENTOS[txt(no(p).tPag)] ?? txt(no(p).xPag) ?? "Outros", valor: txt(no(p).vPag) })),
    troco: txt(no(inf.pag).vTroco),
    modalidadeFrete: txt(no(inf.transp).modFrete),
    informacoes: txt(no(inf.infAdic).infCpl),
    qrCode: txt(no(no(nfe.infNFeSupl)).qrCode).trim(),
    urlChave: txt(no(no(nfe.infNFeSupl)).urlChave),
    protocolo: txt(prot.nProt),
    autorizadaEm: txt(prot.dhRecbto),
  };
}
export type NotaAutorizada = ReturnType<typeof lerNotaAutorizada>;

/** Barras do Code 128 (conjunto C, só dígitos em pares): larguras de barra/espaço por símbolo. */
const CODE128 =
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
export function barrasCode128C(digitos: string) {
  if (!/^(\d\d)+$/.test(digitos)) throw new Error("Code 128C exige quantidade par de dígitos.");
  const codigos = [105];
  for (let i = 0; i < digitos.length; i += 2) codigos.push(Number(digitos.slice(i, i + 2)));
  const soma = codigos.reduce((t, c, i) => t + c * (i === 0 ? 1 : i), 0);
  codigos.push(soma % 103, 106);
  return codigos.map((c) => CODE128[c]).join("").split("").map(Number);
}

const reais = (v: string) => formatarReais(v || "0");
const quantidade = (v: string) => Number(v || 0).toLocaleString("pt-BR", { maximumFractionDigits: 4 });
const chaveEmBlocos = (c: string) => c.replace(/(\d{4})(?=\d)/g, "$1 ");

function quebrarTexto(texto: string, fonte: PDFFont, tamanho: number, largura: number) {
  const linhas: string[] = [];
  for (const paragrafo of textoParaPdf(texto).split("\n")) {
    let atual = "";
    for (const palavra of paragrafo.split(" ")) {
      const teste = atual ? atual + " " + palavra : palavra;
      if (fonte.widthOfTextAtSize(teste, tamanho) <= largura) atual = teste;
      else {
        if (atual) linhas.push(atual);
        atual = palavra;
        while (fonte.widthOfTextAtSize(atual, tamanho) > largura && atual.length > 1) {
          let corte = atual.length - 1;
          while (corte > 1 && fonte.widthOfTextAtSize(atual.slice(0, corte), tamanho) > largura) corte--;
          linhas.push(atual.slice(0, corte));
          atual = atual.slice(corte);
        }
      }
    }
    linhas.push(atual);
  }
  return linhas;
}

/** DANFE NFC-e em bobina de 80 mm (226 pt), altura conforme o conteúdo. */
async function danfeNfce(n: NotaAutorizada) {
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica), negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const L = 226, M = 10, U = L - 2 * M;
  type Linha = { t: string; f: PDFFont; s: number; a: "e" | "c" | "d"; d?: string } | { linha: true } | { qr: true } | { espaco: number };
  const linhas: Linha[] = [];
  const add = (t: string, o: { f?: PDFFont; s?: number; a?: "e" | "c" | "d"; d?: string } = {}) => {
    const f = o.f ?? normal, s = o.s ?? 7;
    for (const l of quebrarTexto(t, f, s, o.d ? U * 0.62 : U)) linhas.push({ t: l, f, s, a: o.a ?? "e", d: o.d });
  };
  const sep = () => linhas.push({ linha: true });
  add(n.emitente.fantasia || n.emitente.nome, { f: negrito, s: 9, a: "c" });
  if (n.emitente.fantasia) add(n.emitente.nome, { a: "c" });
  add(`CNPJ ${formatarDocumento(n.emitente.cnpj)}  IE ${n.emitente.ie}`, { a: "c" });
  add(n.emitente.endereco, { a: "c", s: 6.5 });
  sep();
  add("DANFE NFC-e - Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica", { f: negrito, a: "c", s: 7 });
  if (n.homologacao) add("EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO - SEM VALOR FISCAL", { f: negrito, a: "c" });
  sep();
  for (const [i, item] of n.itens.entries()) {
    add(`${i + 1}  ${item.descricao}`, { s: 6.5 });
    add(`${quantidade(item.quantidade)} ${item.unidade} x ${reais(item.unitario)}`, { s: 6.5, d: reais(item.total) });
  }
  sep();
  add(`Qtde. total de itens`, { d: String(n.itens.length) });
  add(`Valor total R$`, { d: reais(n.totais.produtos) });
  if (Number(n.totais.desconto) > 0) add("Desconto R$", { d: reais(n.totais.desconto) });
  if (Number(n.totais.frete) > 0) add("Frete R$", { d: reais(n.totais.frete) });
  add("Valor a pagar R$", { f: negrito, d: reais(n.totais.total) });
  add("FORMA DE PAGAMENTO", { f: negrito, d: "VALOR PAGO R$" });
  for (const p of n.pagamentos) add(p.forma, { d: reais(p.valor) });
  if (Number(n.troco) > 0) add("Troco R$", { d: reais(n.troco) });
  sep();
  add("Consulte pela Chave de Acesso em", { a: "c", f: negrito });
  add(n.urlChave, { a: "c" });
  add(chaveEmBlocos(n.chave), { a: "c", s: 6.5 });
  sep();
  add(n.destinatario?.documento ? `CONSUMIDOR - ${formatarDocumento(n.destinatario.documento)} ${n.destinatario.nome}` : "CONSUMIDOR NÃO IDENTIFICADO", { a: "c" });
  sep();
  add(`NFC-e nº ${n.numero}  Série ${n.serie}  ${formatarDataHora(n.emitidaEm)}`, { f: negrito, a: "c" });
  add(`Protocolo de autorização: ${n.protocolo}`, { a: "c" });
  add(`Data de autorização: ${formatarDataHora(n.autorizadaEm)}`, { a: "c" });
  linhas.push({ espaco: 4 }, { qr: true }, { espaco: 4 });
  if (n.informacoes) add(n.informacoes, { s: 6.5, a: "c" });
  const QR = 120;
  const altura = M * 2 + linhas.reduce((t, l) => t + ("qr" in l ? QR : "linha" in l ? 6 : "espaco" in l ? l.espaco : l.s + 2.5), 0);
  const pagina = pdf.addPage([L, altura]);
  let y = altura - M;
  const qr = n.qrCode ? await pdf.embedPng(await QRCode.toBuffer(n.qrCode, { margin: 0, width: 360, errorCorrectionLevel: "M" })) : null;
  for (const l of linhas) {
    if ("espaco" in l) y -= l.espaco;
    else if ("linha" in l) {
      pagina.drawLine({ start: { x: M, y: y - 3 }, end: { x: L - M, y: y - 3 }, thickness: 0.5, color: rgb(0.4, 0.4, 0.4), dashArray: [2, 2] });
      y -= 6;
    } else if ("qr" in l) {
      if (qr) pagina.drawImage(qr, { x: (L - QR) / 2, y: y - QR, width: QR, height: QR });
      y -= QR;
    } else {
      y -= l.s + 2.5;
      const largura = l.f.widthOfTextAtSize(l.t, l.s);
      const x = l.a === "c" ? (L - largura) / 2 : M;
      pagina.drawText(l.t, { x, y, size: l.s, font: l.f });
      if (l.d) pagina.drawText(textoParaPdf(l.d), { x: L - M - l.f.widthOfTextAtSize(textoParaPdf(l.d), l.s), y, size: l.s, font: l.f });
    }
  }
  return pdf.save();
}

/** DANFE da NF-e em A4 retrato; os itens continuam em novas páginas quando não cabem. */
async function danfeNfe(n: NotaAutorizada) {
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica), negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595.28, H = 841.89, M = 24, U = W - 2 * M;
  const cinza = rgb(0.3, 0.3, 0.3);
  const caixa = (p: PDFPage, x: number, y: number, w: number, h: number, rotulo: string, valor: string, o: { s?: number; f?: PDFFont; d?: boolean } = {}) => {
    p.drawRectangle({ x, y: y - h, width: w, height: h, borderColor: cinza, borderWidth: 0.5 });
    p.drawText(textoParaPdf(rotulo.toUpperCase()), { x: x + 2, y: y - 7, size: 5.5, font: normal, color: cinza });
    const s = o.s ?? 8, f = o.f ?? normal;
    const linhas = quebrarTexto(valor || "", f, s, w - 4);
    linhas.slice(0, Math.max(1, Math.floor((h - 9) / (s + 1.5)))).forEach((l, i) => {
      const lx = o.d ? x + w - 2 - f.widthOfTextAtSize(l, s) : x + 2;
      p.drawText(l, { x: lx, y: y - 9 - (i + 1) * (s + 1) + 1, size: s, font: f });
    });
  };
  const cabecalho = (p: PDFPage, folha: number, total: number) => {
    let y = H - M;
    // Emitente | DANFE | código de barras e chave
    caixa(p, M, y, 230, 90, "Emitente", `${n.emitente.nome}\n${n.emitente.endereco}${n.emitente.fone ? "\nFone " + n.emitente.fone : ""}`, { s: 8 });
    p.drawRectangle({ x: M + 230, y: y - 90, width: 90, height: 90, borderColor: cinza, borderWidth: 0.5 });
    p.drawText("DANFE", { x: M + 255, y: y - 18, size: 13, font: negrito });
    for (const [i, t] of ["Documento Auxiliar da", "Nota Fiscal Eletrônica", "0 - Entrada  1 - Saída   [1]", `Nº ${n.numero.padStart(9, "0")}`, `Série ${n.serie}`, `Folha ${folha}/${total}`].entries())
      p.drawText(textoParaPdf(t), { x: M + 236, y: y - 30 - i * 9.5, size: i >= 3 ? 8 : 6.5, font: i >= 3 ? negrito : normal });
    const bx = M + 320, bw = U - 320;
    p.drawRectangle({ x: bx, y: y - 90, width: bw, height: 90, borderColor: cinza, borderWidth: 0.5 });
    const barras = barrasCode128C(n.chave);
    const modulo = (bw - 16) / barras.reduce((t, b) => t + b, 0);
    let x = bx + 8;
    barras.forEach((b, i) => {
      if (i % 2 === 0) p.drawRectangle({ x, y: y - 40, width: b * modulo, height: 32, color: rgb(0, 0, 0) });
      x += b * modulo;
    });
    p.drawText("CHAVE DE ACESSO", { x: bx + 4, y: y - 50, size: 5.5, font: normal, color: cinza });
    p.drawText(chaveEmBlocos(n.chave), { x: bx + 4, y: y - 60, size: 8, font: negrito });
    for (const [i, t] of ["Consulta de autenticidade no portal nacional da NF-e", "www.nfe.fazenda.gov.br/portal ou no site da SEFAZ autorizadora"].entries())
      p.drawText(textoParaPdf(t), { x: bx + 4, y: y - 72 - i * 8, size: 6.5, font: normal });
    y -= 90;
    caixa(p, M, y, 320, 22, "Natureza da operação", n.natureza);
    caixa(p, M + 320, y, U - 320, 22, "Protocolo de autorização de uso", `${n.protocolo} - ${formatarDataHora(n.autorizadaEm)}`);
    y -= 22;
    caixa(p, M, y, 180, 22, "Inscrição estadual", n.emitente.ie);
    caixa(p, M + 180, y, 180, 22, "CNPJ", formatarDocumento(n.emitente.cnpj));
    caixa(p, M + 360, y, U - 360, 22, "Data de emissão", formatarDataHora(n.emitidaEm));
    y -= 22;
    if (n.homologacao) p.drawText("SEM VALOR FISCAL - HOMOLOGAÇÃO".replace("Ç", "C").replace("Ã", "A"), { x: M + 60, y: H / 2, size: 30, font: negrito, color: rgb(0.85, 0.2, 0.2), opacity: 0.35 });
    return y;
  };
  return { pdf, normal, negrito, W, H, M, U, caixa, cabecalho };
}

async function montarDanfeNfe(n: NotaAutorizada) {
  const { pdf, normal, negrito, W, H, M, U, caixa, cabecalho } = await danfeNfe(n);
  const COLUNAS: [string, number, (i: NotaAutorizada["itens"][number]) => string, boolean][] = [
    ["Código", 52, (i) => i.codigo, false],
    ["Descrição do produto", 205, (i) => i.descricao, false],
    ["NCM", 42, (i) => i.ncm, false],
    ["CFOP", 28, (i) => i.cfop, false],
    ["Un", 22, (i) => i.unidade, false],
    ["Quant.", 46, (i) => quantidade(i.quantidade), true],
    ["Valor unit.", 75, (i) => reais(i.unitario), true],
    ["Valor total", U - 470, (i) => reais(i.total), true],
  ];
  const LINHA = 11, RODAPE = 70;
  // Primeira página: cabeçalho + destinatário + totais + transporte; as seguintes só cabeçalho.
  const paginas: PDFPage[] = [];
  let restantes = [...n.itens];
  const blocosPrimeira = 22 * 3 + 12 + 22 * 2 + 12 + 22 + 12;
  const cabem = (primeira: boolean) => Math.floor((H - M - 134 - (primeira ? blocosPrimeira : 0) - (primeira ? RODAPE : 0) - 20 - M) / LINHA);
  const grupos: (typeof n.itens)[] = [];
  grupos.push(restantes.splice(0, cabem(true)));
  while (restantes.length) grupos.push(restantes.splice(0, cabem(false)));
  for (const [g, itens] of grupos.entries()) {
    const p = pdf.addPage([W, H]);
    paginas.push(p);
    let y = cabecalho(p, g + 1, grupos.length);
    const titulo = (t: string) => {
      p.drawText(t, { x: M, y: y - 9, size: 6.5, font: negrito });
      y -= 12;
    };
    if (g === 0) {
      titulo("DESTINATÁRIO / REMETENTE".replace("Á", "A"));
      const dest = n.destinatario;
      caixa(p, M, y, 380, 22, "Nome / razão social", dest?.nome ?? "");
      caixa(p, M + 380, y, U - 380, 22, "CNPJ / CPF", dest?.documento ? formatarDocumento(dest.documento) : "");
      y -= 22;
      caixa(p, M, y, U, 22, "Endereço", dest?.endereco ?? "");
      y -= 22;
      titulo("CÁLCULO DO IMPOSTO".replace("Á", "A"));
      const t = n.totais;
      const valores: [string, string][] = [["Base de cálculo do ICMS", "0,00"], ["Valor do ICMS", "0,00"], ["Valor total dos produtos", reais(t.produtos)], ["Valor do frete", reais(t.frete)], ["Desconto", reais(t.desconto)], ["Valor total da nota", reais(t.total)]];
      const lw = U / valores.length;
      valores.forEach(([r, v], i) => caixa(p, M + i * lw, y, lw, 22, r, v, { d: true, f: i === valores.length - 1 ? negrito : normal }));
      y -= 22;
      titulo("TRANSPORTADOR / VOLUMES TRANSPORTADOS");
      caixa(p, M, y, U, 22, "Modalidade do frete", ({ "0": "0 - Por conta do emitente", "1": "1 - Por conta do destinatário", "2": "2 - Por conta de terceiros", "9": "9 - Sem ocorrência de transporte" } as Record<string, string>)[n.modalidadeFrete] ?? n.modalidadeFrete);
      y -= 22;
    }
    titulo("DADOS DOS PRODUTOS / SERVIÇOS".replace("Ç", "C"));
    let x = M;
    for (const [rotulo, largura] of COLUNAS) {
      p.drawRectangle({ x, y: y - LINHA, width: largura, height: LINHA, borderColor: rgb(0.3, 0.3, 0.3), borderWidth: 0.5, color: rgb(0.92, 0.92, 0.92) });
      p.drawText(textoParaPdf(rotulo.toUpperCase()), { x: x + 2, y: y - 8, size: 5.5, font: negrito });
      x += largura;
    }
    y -= LINHA;
    for (const item of itens) {
      x = M;
      for (const [, largura, valor, direita] of COLUNAS) {
        const texto = quebrarTexto(valor(item), normal, 6.5, largura - 4)[0] ?? "";
        p.drawText(texto, { x: direita ? x + largura - 2 - normal.widthOfTextAtSize(texto, 6.5) : x + 2, y: y - 8, size: 6.5, font: normal });
        x += largura;
      }
      p.drawLine({ start: { x: M, y: y - LINHA }, end: { x: M + U, y: y - LINHA }, thickness: 0.3, color: rgb(0.7, 0.7, 0.7) });
      y -= LINHA;
    }
    if (g === 0) {
      const pagamentos = n.pagamentos.map((pg) => `${pg.forma}: ${reais(pg.valor)}`).join("  ");
      caixa(p, M, M + RODAPE, U, RODAPE, "Dados adicionais - informações complementares", [n.informacoes, pagamentos ? "Pagamento: " + pagamentos : ""].filter(Boolean).join("\n"), { s: 7 });
    }
  }
  return pdf.save();
}

/** PDF da nota autorizada: DANFE (NF-e) ou DANFE NFC-e, conforme o modelo do XML. */
export async function gerarDanfe(xml: string) {
  const nota = lerNotaAutorizada(xml);
  if (!/^\d{44}$/.test(nota.chave)) throw new Error("XML sem chave de acesso.");
  return nota.modelo === "NFCE" ? danfeNfce(nota) : montarDanfeNfe(nota);
}
