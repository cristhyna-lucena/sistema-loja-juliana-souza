import { z } from "zod";
import { precoSchema } from "./catalogo";
import { gestaoId } from "./gestao";

// Cupom do site: a Juliana cria no painel e a cliente digita no carrinho.
export const codigoCupomSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,30}$/, "Use de 3 a 30 letras, números, - ou _ (sem espaço).");
const data = z.iso.date().nullable().default(null);
const cupomCampos = z.strictObject({
  // O painel manda a chave da operação em todo envio; o cupom não precisa dela (código é único).
  chaveOperacao: z.string().max(100).optional(),
  codigo: codigoCupomSchema,
  descricao: z.string().trim().max(200).nullable().default(null),
  tipoDesconto: z.enum(["PERCENTUAL", "VALOR"]).nullable().default(null),
  valorDesconto: precoSchema.nullable().default(null),
  brindeProdutoId: gestaoId.nullable().default(null),
  brindeServicoId: gestaoId.nullable().default(null),
  pedidoMinimo: precoSchema.default("0.00"),
  validoDe: data,
  validoAte: data,
  limiteUsos: z.number().int().min(1).max(100000).nullable().default(null),
  usosPorCliente: z.number().int().min(1).max(100).default(1),
  ativo: z.boolean().default(true),
});
type CupomCampos = z.infer<typeof cupomCampos>;
const regras = (v: CupomCampos, ctx: z.RefinementCtx) => {
  const temDesconto = v.tipoDesconto !== null;
  if (temDesconto && (v.valorDesconto === null || Number(v.valorDesconto) <= 0))
    ctx.addIssue({ code: "custom", path: ["valorDesconto"], message: "Informe o valor do desconto." });
  if (v.tipoDesconto === "PERCENTUAL" && Number(v.valorDesconto) > 100)
    ctx.addIssue({ code: "custom", path: ["valorDesconto"], message: "O desconto em % vai até 100." });
  if (v.brindeProdutoId && v.brindeServicoId)
    ctx.addIssue({ code: "custom", path: ["brindeServicoId"], message: "Escolha um brinde só: um produto ou um serviço." });
  if (!temDesconto && !v.brindeProdutoId && !v.brindeServicoId)
    ctx.addIssue({ code: "custom", path: ["tipoDesconto"], message: "O cupom precisa ter desconto, brinde ou os dois." });
  if (v.validoDe && v.validoAte && v.validoAte < v.validoDe)
    ctx.addIssue({ code: "custom", path: ["validoAte"], message: "A data final deve ser depois da inicial." });
};
export const cupomSchema = cupomCampos.superRefine(regras);
export const cupomEdicaoSchema = cupomCampos.extend({ versao: z.number().int().positive() }).superRefine(regras);
export type CupomInput = z.infer<typeof cupomSchema>;
export type CupomDTO = Omit<CupomInput, "valorDesconto" | "pedidoMinimo"> & {
  id: string;
  valorDesconto: string | null;
  pedidoMinimo: string;
  brindeNome: string | null;
  usos: number;
  versao: number;
  createdAt: string;
};
/** Resultado de aplicar um cupom ao carrinho, mostrado no site antes de pagar. */
export type CupomAplicadoDTO = {
  codigo: string;
  descricao: string | null;
  desconto: string;
  brinde: { tipo: "PRODUTO" | "SERVICO"; id: string; nome: string } | null;
};
