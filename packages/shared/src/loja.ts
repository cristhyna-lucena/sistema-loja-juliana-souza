import { z } from "zod";
import { clienteSchema, gestaoId } from "./gestao";
import { enderecoSchema, FORMAS_PAGAMENTO_MANUAL } from "./administracao";
import { operacaoId } from "./operacoes";
import { codigoCupomSchema } from "./cupons";
export const lojaLoginSchema = z.strictObject({
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  senha: z.string().min(1).max(128),
});
export const lojaCadastroSchema = z.strictObject({
  nome: clienteSchema.shape.nome,
  cpfCnpj: clienteSchema.shape.cpfCnpj.refine(
    (value) => !!value,
    "Informe CPF/CNPJ.",
  ),
  telefone: clienteSchema.shape.telefone,
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  senha: z.string().min(12).max(128),
  consentimento: z.literal(true),
});
export const carrinhoSchema = z
  .array(
    z.strictObject({
      produtoId: gestaoId,
      quantidade: z.number().int().min(1).max(1000),
    }),
  )
  .min(1)
  .max(30)
  .refine(
    (value) =>
      new Set(value.map((item) => item.produtoId)).size === value.length,
    "Cada produto deve aparecer uma vez.",
  );
export const freteConsultaSchema = z.strictObject({
  itens: carrinhoSchema,
  cep: z.string().regex(/^\d{8}$/),
});
const gatewayCheckout = z.enum(["MERCADO_PAGO", "ASAAS", "PAGARME", "MANUAL"]);
const exigeFormaNoManual = (value: {
  gateway: string;
  formaPagamento?: string | undefined;
}) => value.gateway !== "MANUAL" || Boolean(value.formaPagamento);
export const checkoutSchema = z.strictObject({
  chaveOperacao: operacaoId,
  itens: carrinhoSchema,
  endereco: enderecoSchema,
  gateway: gatewayCheckout,
  formaPagamento: z.enum(FORMAS_PAGAMENTO_MANUAL).optional(),
  servicoFrete: z
    .string()
    .regex(/^(GRATIS|RETIRADA|COMBINAR|\d{5}|FRENET:[A-Za-z0-9._-]{1,40})$/),
  cpfNaNota: z.boolean(),
  notaPorEmail: z.boolean(),
  cupom: codigoCupomSchema.optional(),
}).refine(exigeFormaNoManual, {
  message: "Escolha a forma de pagamento.",
  path: ["formaPagamento"],
});
export type CheckoutLojaInput = z.infer<typeof checkoutSchema>;
export const lojaCatalogoSchema = z.strictObject({
  q: z.string().trim().max(100).default(""),
  categoriaId: gestaoId.optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(40).default(12),
});
export type LojaProdutoDTO = {
  id: string;
  nome: string;
  descricao: string | null;
  preco: string;
  slug: string;
  categoria: string | null;
  disponivel: string;
  imagens: { id: string; alt: string }[];
};
export const checkoutServicoSchema = z.strictObject({
  chaveOperacao: operacaoId,
  servicoId: gestaoId,
  quantidade: z.number().int().min(1).max(10),
  gateway: gatewayCheckout,
  formaPagamento: z.enum(FORMAS_PAGAMENTO_MANUAL).optional(),
  notaPorEmail: z.boolean(),
}).refine(exigeFormaNoManual, {
  message: "Escolha a forma de pagamento.",
  path: ["formaPagamento"],
});
export type CheckoutServicoInput = z.infer<typeof checkoutServicoSchema>;
export const aplicarCupomSchema = z.strictObject({ codigo: codigoCupomSchema, itens: carrinhoSchema });
