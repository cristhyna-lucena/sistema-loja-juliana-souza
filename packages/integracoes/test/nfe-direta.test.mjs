// NF-e e NFC-e direto na SEFAZ: chave, XML, QR Code, assinatura, autorização e eventos (sem rede).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import forge from "node-forge";
import { SignedXml } from "xml-crypto";
import {
  lerCertificadoA1, digitoChave, montarNota, suplementoNfce, assinarNota, autorizar, montarEvento, enviarEvento, horarioLocal,
} from "../dist/index.js";

function certificado() {
  const k = forge.pki.rsa.generateKeyPair(1024);
  const c = forge.pki.createCertificate();
  c.publicKey = k.publicKey; c.serialNumber = "05";
  c.validity.notBefore = new Date(Date.now() - 86400000); c.validity.notAfter = new Date(Date.now() + 86400000);
  c.setSubject([{ name: "commonName", value: "TESTE" }]); c.setIssuer([{ name: "commonName", value: "TESTE" }]);
  c.sign(k.privateKey, forge.md.sha256.create());
  return lerCertificadoA1(Buffer.from(forge.asn1.toDer(forge.pkcs12.toPkcs12Asn1(k.privateKey, [c], "s", { algorithm: "3des" })).getBytes(), "binary"), "s");
}
const CERT = certificado();
const AGORA = new Date("2026-12-07T15:00:00Z");
const ENDERECO = { logradouro: "Rua Venezuela", numero: "2061", complemento: "Lote B", bairro: "Centro", cidade: "Vera", uf: "MT", cep: "78880-000", codigoIbge: "5108501" };
const ITEM = {
  numero_item: "1", codigo_produto: "SKU-1", descricao: "Fluido 10 em 1 & cia", codigo_ncm: "33059000", cfop: "5102",
  unidade_comercial: "UN", quantidade_comercial: "2.000", valor_unitario_comercial: "24.90", valor_bruto: "49.80",
  valor_desconto: "0.00", valor_frete: "0.00", icms_origem: "0", icms_situacao_tributaria: "102",
};
const NFCE = {
  provedor: "SEFAZ_DIRETA", modelo: "NFCE", serie: 1, numero: 15, natureza: "Venda de mercadorias", presenca: "1",
  emitente: { cnpj: "33995235000110", razaoSocial: "JS LUMINE ESTETICA E COSMETICOS LTDA", nomeFantasia: "Juliana Souza", ie: "139775803", crt: "1", endereco: ENDERECO },
  itens: [ITEM], totais: { produtos: "49.80", desconto: "0.00", frete: "0.00", total: "49.80" },
  modalidadeFrete: "9", pagamentos: [{ tPag: "01", valor: "50.00" }],
};

test("dígito da chave confere com uma NF-e real", () => {
  const chave = "31260909616409000101550020000019931369812020";
  assert.equal(digitoChave(chave.slice(0, 43)), Number(chave.slice(-1)));
});

test("horário no fuso de Cuiabá", () => {
  assert.equal(horarioLocal(AGORA, -4), "2026-12-07T11:00:00-04:00");
});

test("NFC-e em homologação: chave, identificação, item e pagamento", () => {
  const { chave, xml } = montarNota(NFCE, { ambiente: "homologacao", emitidaEm: AGORA, codigoNumerico: 12345678 });
  assert.equal(chave.length, 44);
  assert.equal(chave.slice(0, 6), "512612");
  assert.equal(chave.slice(20, 22), "65");
  assert.match(xml, new RegExp(`<infNFe versao="4.00" Id="NFe${chave}">`));
  assert.match(xml, /<tpAmb>2<\/tpAmb>/);
  assert.match(xml, /<xProd>NOTA FISCAL EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL<\/xProd>/);
  assert.match(xml, /<ICMSSN102><orig>0<\/orig><CSOSN>102<\/CSOSN><\/ICMSSN102>/);
  assert.doesNotMatch(xml, /<PIS>/, "PIS é opcional na NFC-e");
  assert.match(xml, /<detPag><tPag>01<\/tPag><vPag>50.00<\/vPag><\/detPag><vTroco>0.20<\/vTroco>/);
  assert.match(xml, /<qCom>2.0000<\/qCom><vUnCom>24.9000000000<\/vUnCom>/);
});

test("NF-e exige destinatário com endereço e leva PIS/COFINS", () => {
  const nfe = { ...NFCE, modelo: "NFE" };
  assert.throws(() => montarNota(nfe, { ambiente: "homologacao", emitidaEm: AGORA }), /destinatário/);
  const { xml } = montarNota(
    { ...nfe, destinatario: { documento: "529.982.247-25", nome: "Maria", endereco: { ...ENDERECO, uf: "MG", codigoIbge: "3170206", cidade: "Uberlandia" } } },
    { ambiente: "producao", emitidaEm: AGORA },
  );
  assert.match(xml, /<idDest>2<\/idDest>/);
  assert.match(xml, /<CPF>52998224725<\/CPF><xNome>Maria<\/xNome>/);
  assert.match(xml, /<PIS><PISOutr><CST>49<\/CST>/);
  assert.match(xml, /<xProd>Fluido 10 em 1 &amp; cia<\/xProd>/);
});

test("CSOSN não suportado é recusado com mensagem clara", () => {
  const nota = { ...NFCE, itens: [{ ...ITEM, icms_situacao_tributaria: "900" }] };
  assert.throws(() => montarNota(nota, { ambiente: "homologacao", emitidaEm: AGORA }), /CSOSN 900/);
});

test("QR Code versão 2 com o hash do CSC", () => {
  const chave = "51261233995235000110650010000000151123456780";
  const { qrCode, xml } = suplementoNfce(chave, "producao", "MT", { id: "000001", codigo: "ABC123" });
  const hash = createHash("sha1").update(`${chave}|2|1|1ABC123`).digest("hex").toUpperCase();
  assert.equal(qrCode, `http://www.sefaz.mt.gov.br/nfce/consultanfce?p=${chave}|2|1|1|${hash}`);
  assert.match(xml, /<urlChave>http:\/\/www.sefaz.mt.gov.br\/nfce\/consultanfce<\/urlChave>/);
  assert.throws(() => suplementoNfce(chave, "producao", "MT", { id: "", codigo: "" }), /CSC/);
});

test("assinatura válida e infNFeSupl entre o infNFe e a assinatura", () => {
  const { chave, xml } = montarNota(NFCE, { ambiente: "homologacao", emitidaEm: AGORA });
  const supl = suplementoNfce(chave, "homologacao", "MT", { id: "1", codigo: "X" }).xml;
  const assinado = assinarNota(xml, CERT, supl);
  assert.ok(assinado.indexOf("</infNFe><infNFeSupl>") > 0);
  assert.ok(assinado.indexOf("</infNFeSupl><Signature") > 0);
  const verificador = new SignedXml({ publicCert: CERT.certificadoPem });
  verificador.loadSignature(assinado.match(/<Signature[\s\S]*<\/Signature>/)[0]);
  assert.equal(verificador.checkSignature(assinado), true);
});

test("autorização: 100 gera o nfeProc; rejeição devolve o motivo", async () => {
  const { chave, xml } = montarNota(NFCE, { ambiente: "homologacao", emitidaEm: AGORA });
  const assinado = assinarNota(xml, CERT);
  const opcoes = { uf: "MT", modelo: "NFCE", ambiente: "homologacao", certificado: CERT };
  let pedido = "";
  const ok = await autorizar(assinado, chave, opcoes, async (url, acao, corpo) => {
    pedido = url + " " + acao + " " + corpo;
    return `<soap:Envelope><soap:Body><nfeResultMsg><retEnviNFe versao="4.00"><cStat>104</cStat><xMotivo>Lote processado</xMotivo><protNFe versao="4.00"><infProt><chNFe>${chave}</chNFe><dhRecbto>2026-12-07T11:00:01-04:00</dhRecbto><nProt>151260000000001</nProt><cStat>100</cStat><xMotivo>Autorizado o uso da NF-e</xMotivo></infProt></protNFe></retEnviNFe></nfeResultMsg></soap:Body></soap:Envelope>`;
  });
  assert.match(pedido, /^https:\/\/homologacao.sefaz.mt.gov.br\/nfcews\/services\/NfeAutorizacao4 /);
  assert.match(pedido, /<indSinc>1<\/indSinc><NFe /);
  assert.equal(ok.ok, true);
  assert.equal(ok.protocolo, "151260000000001");
  assert.match(ok.xml, /<nfeProc [^>]*versao="4.00"><NFe [\s\S]*<\/NFe><protNFe/);
  const rejeitada = await autorizar(assinado, chave, opcoes, async () =>
    `<retEnviNFe><cStat>104</cStat><protNFe><infProt><cStat>539</cStat><xMotivo>Duplicidade de NF-e</xMotivo></infProt></protNFe></retEnviNFe>`);
  assert.deepEqual(rejeitada, { ok: false, chave, cStat: "539", motivo: "Duplicidade de NF-e" });
});

test("cancelamento: evento 110111 assinado e registrado", async () => {
  const chave = "51261233995235000110650010000000151123456780";
  const evento = montarEvento(chave, "33995235000110", "homologacao", { tipo: "cancelamento", protocolo: "151260000000001", justificativa: "Venda desfeita pela cliente" }, AGORA, CERT);
  assert.match(evento, new RegExp(`<infEvento Id="ID110111${chave}01"><cOrgao>51</cOrgao><tpAmb>2</tpAmb>`));
  assert.match(evento, /<dhEvento>2026-12-07T11:00:00-04:00<\/dhEvento>/);
  assert.match(evento, /<nProt>151260000000001<\/nProt><xJust>Venda desfeita pela cliente<\/xJust>/);
  assert.match(evento, /<Signature/);
  const r = await enviarEvento(evento, { uf: "MT", modelo: "NFCE", ambiente: "homologacao", certificado: CERT }, async () =>
    `<retEnvEvento><cStat>128</cStat><retEvento versao="1.00"><infEvento><cStat>135</cStat><xMotivo>Evento registrado</xMotivo><nProt>151260000000002</nProt></infEvento></retEvento></retEnvEvento>`);
  assert.equal(r.registrado, true);
  assert.equal(r.protocolo, "151260000000002");
  assert.match(r.xml, /<procEventoNFe [^>]*><evento [\s\S]*<\/evento><retEvento/);
  assert.throws(() => montarEvento(chave, "33995235000110", "homologacao", { tipo: "cancelamento", protocolo: "1", justificativa: "curta" }, AGORA, CERT), /15 caracteres/);
});

test("DANFE: cupom NFC-e de 80 mm e DANFE A4 com várias páginas", async () => {
  const { gerarDanfe, barrasCode128C } = await import("../dist/index.js");
  const { PDFDocument } = await import("pdf-lib");
  const barras = barrasCode128C("51261233995235000110650010000000151123456780");
  // início C (11 módulos) + 22 pares (11 cada) + verificador (11) + fim (13)
  assert.equal(barras.reduce((t, b) => t + b, 0), 11 + 22 * 11 + 11 + 13);
  const prot = (c) => `<protNFe versao="4.00"><infProt><chNFe>${c}</chNFe><dhRecbto>2026-12-07T11:00:01-04:00</dhRecbto><nProt>151260000000001</nProt><cStat>100</cStat></infProt></protNFe>`;
  const nfce = montarNota(NFCE, { ambiente: "producao", emitidaEm: AGORA });
  const supl = suplementoNfce(nfce.chave, "producao", "MT", { id: "1", codigo: "X" }).xml;
  const pdfNfce = await PDFDocument.load(await gerarDanfe(`<nfeProc versao="4.00">${nfce.xml.replace("</infNFe>", "</infNFe>" + supl)}${prot(nfce.chave)}</nfeProc>`));
  assert.equal(Math.round(pdfNfce.getPage(0).getWidth()), 226);
  const itens = Array.from({ length: 70 }, (_, i) => ({ ...ITEM, numero_item: String(i + 1) }));
  const nfe = montarNota({ ...NFCE, modelo: "NFE", itens, destinatario: { documento: "52998224725", nome: "Maria", endereco: ENDERECO } }, { ambiente: "producao", emitidaEm: AGORA });
  const pdfNfe = await PDFDocument.load(await gerarDanfe(`<nfeProc versao="4.00">${nfe.xml}${prot(nfe.chave)}</nfeProc>`));
  assert.equal(pdfNfe.getPageCount(), 2);
});

test("NFC-e com substituição tributária (CSOSN 500) leva CEST e grupo ICMSSN500", () => {
  const item = { ...ITEM, cfop: "5405", cest: "20.021.00", icms_situacao_tributaria: "500" };
  const { xml } = montarNota({ ...NFCE, itens: [item] }, { ambiente: "producao", emitidaEm: AGORA, codigoNumerico: 12345678 });
  assert.match(xml, /<NCM>33059000<\/NCM><CEST>2002100<\/CEST><CFOP>5405<\/CFOP>/);
  assert.match(xml, /<ICMS><ICMSSN500><orig>0<\/orig><CSOSN>500<\/CSOSN><\/ICMSSN500><\/ICMS>/);
});

test("NFC-e paga com Pix leva o grupo card (evita rejeição 391)", () => {
  const { xml } = montarNota({ ...NFCE, pagamentos: [{ tPag: "17", valor: "49.80" }] }, { ambiente: "producao", emitidaEm: AGORA, codigoNumerico: 12345678 });
  assert.match(xml, /<detPag><tPag>17<\/tPag><vPag>49\.80<\/vPag><card><tpIntegra>2<\/tpIntegra><\/card><\/detPag>/);
});

test("inutilização: Id, campos, assinatura e resposta 102 homologada", async () => {
  const { montarInutilizacao, inutilizar } = await import("../dist/index.js");
  const pedido = montarInutilizacao({ uf: "MT", cnpj: "33.995.235/0001-10", modelo: "NFCE", serie: 1, inicio: 2, fim: 3, justificativa: "Notas recusadas pela SEFAZ & numeração pulada", ano: 2026 }, "producao", CERT);
  assert.match(pedido, /<infInut Id="ID51263399523500011065001000000002000000003">/);
  assert.match(pedido, /<tpAmb>1<\/tpAmb><xServ>INUTILIZAR<\/xServ><cUF>51<\/cUF><ano>26<\/ano><CNPJ>33995235000110<\/CNPJ><mod>65<\/mod><serie>1<\/serie><nNFIni>2<\/nNFIni><nNFFin>3<\/nNFFin>/);
  assert.match(pedido, /<xJust>Notas recusadas pela SEFAZ &amp; numeração pulada<\/xJust>/);
  assert.match(pedido, /<Signature[\s\S]*URI="#ID51263399523500011065001000000002000000003"/);
  let chamada;
  const envio = async (url, acao, env) => { chamada = { url, acao, env }; return `<soap:Envelope><soap:Body><nfeResultMsg><retInutNFe versao="4.00"><infInut><tpAmb>1</tpAmb><cStat>102</cStat><xMotivo>Inutilizacao de numero homologado</xMotivo><nProt>151260000000099</nProt></infInut></retInutNFe></nfeResultMsg></soap:Body></soap:Envelope>`; };
  const r = await inutilizar(pedido, { uf: "MT", modelo: "NFCE", ambiente: "producao", certificado: CERT }, envio);
  assert.equal(chamada.url, "https://nfce.sefaz.mt.gov.br/nfcews/services/NfeInutilizacao4");
  assert.equal(chamada.acao, "http://www.portalfiscal.inf.br/nfe/wsdl/NFeInutilizacao4/nfeInutilizacaoNF");
  assert.ok(r.homologada); assert.equal(r.protocolo, "151260000000099");
  assert.match(r.xml, /^<\?xml[^>]*><procInutNFe [^>]*><inutNFe[\s\S]*<\/inutNFe><retInutNFe/);
  assert.throws(() => montarInutilizacao({ uf: "MT", cnpj: "33995235000110", modelo: "NFCE", serie: 1, inicio: 3, fim: 2, justificativa: "Notas recusadas pela SEFAZ", ano: 2026 }, "producao", CERT));
  assert.throws(() => montarInutilizacao({ uf: "MT", cnpj: "33995235000110", modelo: "NFCE", serie: 1, inicio: 2, fim: 3, justificativa: "curta", ano: 2026 }, "producao", CERT));
});
