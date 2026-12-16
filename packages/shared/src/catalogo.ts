import { z } from "zod";
const nome = z.string().trim().min(1, "Informe o nome.").max(160, "Use até 160 caracteres.").transform(value => value.replace(/\s+/g, " "));
const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/, "Identificador inválido.");
const MILHAR = /^\d{1,3}(\.\d{3}){1,3}(,\d{1,2})?$/;
/** Aceita 7000, 7000,50, 7000.50 e também com ponto de milhar: 7.000 ou 7.000,50. */
/** Teclado de celular/tablet às vezes põe espaço depois do ponto ("3. 468,46"); "R$" e espaços são ignorados. */
export const precoSchema = z.string().transform(value => value.replace(/R\$|\s/g, "")).pipe(z.string().regex(/^(\d{1,10}([.,]\d{1,2})?|\d{1,3}(\.\d{3}){1,3}(,\d{1,2})?)$/, "Informe um valor não negativo, com até duas casas decimais (ex.: 7.000,00).")).transform(value => { const limpo = MILHAR.test(value) ? value.replace(/\./g, "") : value; const [inteiro, decimal = ""] = limpo.replace(",", ".").split("."); return BigInt(inteiro).toString() + "." + decimal.padEnd(2, "0"); });
export const custoSchema = z.string().trim().regex(/^\d{1,8}([.,]\d{1,4})?$/, "Informe um custo não negativo, com até quatro casas decimais.").transform(value => { const [inteiro, decimal = ""] = value.replace(",", ".").split("."); return BigInt(inteiro).toString() + "." + decimal.padEnd(4, "0"); });
export const estoqueMinimoSchema = z.string().trim().regex(/^\d{1,9}([.,]\d{1,3})?$/, "Informe uma quantidade não negativa, com até três casas decimais.").transform(value => { const [inteiro, decimal = ""] = value.replace(",", ".").split("."); return BigInt(inteiro).toString() + "." + decimal.padEnd(3, "0"); });
export const percentualSchema = z.string().trim().regex(/^\d{1,2}([.,]\d{1,2})?$/, "Informe um percentual de 0 a 99,99, com até duas casas decimais.").transform(value => { const [inteiro, decimal = ""] = value.replace(",", ".").split("."); return BigInt(inteiro).toString() + "." + decimal.padEnd(2, "0"); });
const produtoCampos = z.strictObject({
  nome, descricao: z.string().trim().max(5000, "Use até 5000 caracteres.").nullable().transform(value => value || null),
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9._\/-]{0,63}$/, "Use até 64 letras sem acentos, números, ponto, barra, hífen ou sublinhado."),
  tipo: z.enum(["REVENDA", "INSUMO", "AMBOS"]),
  unidade: z.enum(["UN", "ML", "G", "L", "KG"]),
  precoVenda: precoSchema, categoriaId: id.nullable(), ativo: z.boolean(),
  custoCompra: custoSchema.nullable(), estoqueMinimo: estoqueMinimoSchema,
  custoFrete: custoSchema.nullable(), custoEmbalagem: custoSchema.nullable(), custoImpostoCompra: custoSchema.nullable(),
  impostoPercentual: percentualSchema.nullable(), margemLucroPercentual: percentualSchema.nullable(),
});
export const produtoSchema = produtoCampos.extend({ custoCompra: custoSchema.nullable().default(null), estoqueMinimo: estoqueMinimoSchema.default("0.000"), custoFrete: custoSchema.nullable().default(null), custoEmbalagem: custoSchema.nullable().default(null), custoImpostoCompra: custoSchema.nullable().default(null), impostoPercentual: percentualSchema.nullable().default(null), margemLucroPercentual: percentualSchema.nullable().default(null) });
export const categoriaSchema = z.strictObject({ nome, ativa: z.boolean() });
const versao = z.number().int().positive();
export const produtoEdicaoSchema = produtoCampos.partial().extend({ versao }).refine(value => Object.keys(value).length > 1, "Informe uma alteração.");
export const categoriaEdicaoSchema = categoriaSchema.partial().extend({ versao }).refine(value => Object.keys(value).length > 1, "Informe uma alteração.");
export const listaCatalogoSchema = z.strictObject({
  q: z.string().trim().max(100).default(""),
  status: z.enum(["todos", "ativos", "inativos"]).default("todos"),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type ProdutoInput = z.infer<typeof produtoSchema>;
export type ProdutoEdicao = z.infer<typeof produtoEdicaoSchema>;
export type CategoriaInput = z.infer<typeof categoriaSchema>;
export type CategoriaEdicao = z.infer<typeof categoriaEdicaoSchema>;
export type ListaCatalogo = z.infer<typeof listaCatalogoSchema>;
export type CategoriaDTO = { id: string; nome: string; ativa: boolean; versao: number };
export type ProdutoDTO = Omit<ProdutoInput, "categoriaId"> & { id: string; categoriaId: string | null; categoria: CategoriaDTO | null; custoMedio: string | null; imagemPrincipal?: {id:string;alt:string}; versao: number };
export type Pagina<T> = { itens: T[]; total: number; page: number; pageSize: number; pages: number };
export function formatPrice(value: string) { const [whole, cents = "00"] = value.split("."); return "R$\u00a0" + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + cents.padEnd(2, "0"); }

/** Formação de preço: custos em R$ e percentuais sobre o preço de venda (texto com vírgula ou ponto; vazio = 0). */
export type PrecificacaoEntrada = { custoCompra?: string | null; custoFrete?: string | null; custoEmbalagem?: string | null; custoImpostoCompra?: string | null; impostoPercentual?: string | null; margemLucroPercentual?: string | null; precoVenda?: string | null };
export type PrecificacaoResultado = { custoTotal: number; precoSugerido: number | null; lucroNoPreco: number | null; margemNoPreco: number | null };
const numero = (valor?: string | null) => { const t = String(valor ?? "").trim(); const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t); return Number.isFinite(n) && n > 0 ? n : 0; };
const centavos = (valor: number) => Math.round(valor * 100) / 100;
export function calcularPrecificacao(entrada: PrecificacaoEntrada): PrecificacaoResultado {
  const custoTotal = numero(entrada.custoCompra) + numero(entrada.custoFrete) + numero(entrada.custoEmbalagem) + numero(entrada.custoImpostoCompra);
  const imposto = numero(entrada.impostoPercentual) / 100;
  const divisor = 1 - imposto - numero(entrada.margemLucroPercentual) / 100;
  const precoSugerido = custoTotal > 0 && divisor > 0 ? Math.ceil(custoTotal / divisor * 100 - 1e-6) / 100 : null;
  const preco = numero(entrada.precoVenda);
  const lucroNoPreco = preco > 0 && custoTotal > 0 ? centavos(preco - preco * imposto - custoTotal) : null;
  const margemNoPreco = lucroNoPreco === null ? null : centavos(lucroNoPreco / preco * 100);
  return { custoTotal: centavos(custoTotal), precoSugerido, lucroNoPreco, margemNoPreco };
}

/** Imposto da compra que vem na nota em R$ (ex.: ICMS-ST + FCP): a parte que cabe a uma unidade,
 *  proporcional ao valor dela no total dos produtos da nota. Retorna null se faltar dado. */
export function ratearImpostoDaNota(entrada: { valorUnitario?: string | null; impostoNota?: string | null; totalProdutosNota?: string | null }): { percentual: number; porUnidade: number } | null {
  const unitario = numero(entrada.valorUnitario), imposto = numero(entrada.impostoNota), produtos = numero(entrada.totalProdutosNota);
  if (!unitario || !imposto || !produtos) return null;
  return { percentual: Math.round(imposto / produtos * 10000) / 100, porUnidade: centavos(unitario * imposto / produtos) };
}
