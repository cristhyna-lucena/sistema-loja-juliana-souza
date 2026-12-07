import { z } from "zod";

// Texto de consentimento mostrado no site; é guardado junto com cada cadastro (LGPD).
export const TEXTO_CONSENTIMENTO_NOVIDADES =
  "Aceito receber novidades e promoções da Juliana Souza por e-mail. Posso cancelar quando quiser pelo link em cada mensagem.";

export const novidadesInscricaoSchema = z.strictObject({
  nome: z.string().trim().min(2, "Informe seu nome.").max(80),
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254),
  aceite: z.literal(true, { message: "Marque a caixa de consentimento para continuar." }),
});
export type NovidadesInscricaoInput = z.infer<typeof novidadesInscricaoSchema>;

export const novidadesSairSchema = z.strictObject({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Link inválido."),
});

export const novidadesListaSchema = z.object({
  q: z.string().trim().max(100).default(""),
  situacao: z.enum(["ATIVOS", "DESCADASTRADOS", "TODOS"]).default("ATIVOS"),
  page: z.coerce.number().int().min(1).default(1),
});

export type InteresseNovidadeDTO = {
  id: string;
  nome: string;
  email: string;
  consentimentoEm: string;
  descadastradoEm: string | null;
  createdAt: string;
};
