import { z } from "zod";
import { operacaoId } from "./operacoes";

const texto = (max: number) => z.string().trim().max(max);
const obrigatorio = (max: number) => z.string().trim().min(1).max(max);
// Imagem enviada pelo painel (ImagemSite) ou nenhuma (o site usa a imagem padrão).
const imagemId = z
  .string()
  .regex(/^[a-z0-9]{20,40}$/)
  .nullable()
  .default(null);
// Vídeo: só endereços https do YouTube, do Instagram ou do TikTok (tocam no próprio site).
const linkVideo = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) =>
      !value ||
      /^https:\/\/(www\.)?(youtube\.com|youtu\.be|instagram\.com|tiktok\.com)\//.test(value),
    "Use um link https do YouTube, do Instagram ou do TikTok.",
  )
  .default("");

export const linhaSiteSchema = z.strictObject({
  nome: obrigatorio(60),
  titulo: obrigatorio(100),
  beneficios: z.array(obrigatorio(120)).min(1).max(4),
  imagemId,
  etapa: texto(40),
  etapaTexto: texto(300),
});
// Vídeo enviado pelo painel: fica guardado no site e toca sozinho no quadro (sem som), com som ao clicar.
export const idVideoSite = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
export const MAX_VIDEO_SITE_BYTES = 250 * 1024 * 1024;
export const videoSiteSchema = z.strictObject({
  titulo: obrigatorio(60),
  texto: texto(100),
  link: linkVideo,
  videoId: idVideoSite.nullable().default(null),
});
export const videoInicioSchema = z.strictObject({
  tamanho: z.number().int().positive().max(MAX_VIDEO_SITE_BYTES, "O vídeo pode ter até 250 MB."),
  mimeTipo: z.enum(["video/mp4", "video/webm", "video/quicktime"], { message: "Envie um vídeo MP4, MOV ou WebM." }),
});
// Um slide do topo da página. O botão leva aos produtos (ou só aos da categoria informada).
export const slideTopoSchema = z.strictObject({
  selo: texto(60),
  titulo: obrigatorio(40),
  destaque: texto(40),
  texto: texto(160),
  botao: obrigatorio(40),
  imagemId,
  legendaImagem: texto(60),
  categoria: texto(60).default(""),
});
export type SlideTopo = z.infer<typeof slideTopoSchema>;
export const conteudoSiteDadosSchema = z.strictObject({
  topo: slideTopoSchema,
  // Slides a mais no topo: com pelo menos um, o topo vira carrossel.
  slides: z.array(slideTopoSchema).max(4).default([]),
  linhas: z.strictObject({
    titulo: obrigatorio(100),
    texto: texto(200),
    itens: z.array(linhaSiteSchema).max(6),
    dicaTitulo: texto(80),
    dicaTexto: texto(400),
  }),
  banner: z.strictObject({ titulo: obrigatorio(80), botao: obrigatorio(40) }),
  presentes: z.strictObject({
    titulo: obrigatorio(40),
    texto: texto(100),
    botao: obrigatorio(40),
    imagemId,
  }),
  videos: z.strictObject({
    titulo: obrigatorio(60),
    texto: texto(160),
    itens: z.array(videoSiteSchema).max(3),
  }),
  novidades: z.strictObject({ titulo: obrigatorio(60), texto: texto(160) }),
  rodape: z.strictObject({ texto: texto(160) }),
});
export type ConteudoSite = z.infer<typeof conteudoSiteDadosSchema>;
export const conteudoSiteSchema = z.strictObject({
  chaveOperacao: operacaoId,
  versao: z.number().int().min(0),
  dados: conteudoSiteDadosSchema,
});
// Envio de imagem: WebP/JPG/PNG em base64, já reduzida no navegador (até 2,5 MB).
export const imagemSiteSchema = z.strictObject({
  chaveOperacao: operacaoId,
  conteudo: z
    .string()
    .max(3_400_000)
    .regex(/^[A-Za-z0-9+/]+=*$/, "Imagem inválida."),
});

// Textos que o site já usa: o painel começa com eles e o site cai neles se nada foi salvo.
export const CONTEUDO_SITE_PADRAO: ConteudoSite = {
  topo: {
    selo: "Beleza em cada detalhe",
    titulo: "Beleza que",
    destaque: "Transforma",
    texto: "Cuidado, autoestima e bem-estar em cada fase da sua vida.",
    botao: "Conheça nossos produtos",
    imagemId: null,
    legendaImagem: "Sakura Essencial Care",
    categoria: "",
  },
  slides: [],
  linhas: {
    titulo: "Conheça nossas linhas de tratamento capilar",
    texto: "Soluções para as diferentes necessidades do seu cabelo.",
    itens: [
      {
        nome: "Scalp Hair",
        titulo: "Cuidados com a raiz e o couro cabeludo",
        beneficios: [
          "Limpeza e equilíbrio do couro cabeludo",
          "Remoção de impurezas e excesso de oleosidade",
          "Fortalecimento e cuidados com a fibra capilar",
        ],
        imagemId: null,
        etapa: "Reconstrução",
        etapaTexto:
          "Tratamento voltado ao fortalecimento e aos cuidados com a fibra capilar.",
      },
      {
        nome: "Milagre Capilar",
        titulo: "Seu ritual de cuidado com os fios",
        beneficios: [
          "Limpeza suave e cuidado diário",
          "Brilho e maciez dos fios",
          "Shampoo, máscara teia e fluido multifuncional",
        ],
        imagemId: null,
        etapa: "Reestruturação",
        etapaTexto:
          "Uma etapa de cuidado com a máscara teia da linha Milagre Capilar, conforme as orientações da embalagem.",
      },
      {
        nome: "Sakura Essencial Care",
        titulo: "Nutrição, maciez e beleza",
        beneficios: [
          "Cuidado diário para todos os tipos de cabelo",
          "Brilho e maciez",
          "Shampoo, leave-in e máscara para seu ritual",
        ],
        imagemId: null,
        etapa: "Nutrição",
        etapaTexto:
          "Nutrição, maciez, brilho e movimento dos fios. Respeite as orientações de uso do produto.",
      },
    ],
    dicaTitulo: "Você pode combinar as linhas!",
    dicaTexto:
      "Utilize conforme a necessidade do seu cabelo ou monte um cronograma capilar, intercalando as máscaras das linhas Scalp Hair, Milagre Capilar e Sakura Essencial Care.",
  },
  banner: { titulo: "Cuide-se com o que você merece ♡", botao: "Ver produtos" },
  presentes: {
    titulo: "Presentes Especiais ♡",
    texto: "Um carinho para quem faz parte da sua vida.",
    botao: "Conheça em breve",
    imagemId: null,
  },
  videos: {
    titulo: "O cuidado na vida real",
    texto: "Dicas de uso e rotinas de cuidado da Juliana Souza.",
    itens: [
      { titulo: "Seu ritual, seu momento", texto: "Vídeos autorizados em preparação", link: "", videoId: null },
      { titulo: "Amor em cada detalhe", texto: "Novas histórias de cuidado em breve", link: "", videoId: null },
      { titulo: "Um momento só seu", texto: "Conheça as linhas pelo catálogo", link: "", videoId: null },
    ],
  },
  novidades: {
    titulo: "Cadastre-se e receba novidades",
    texto: "Lançamentos, novidades e promoções direto no seu e-mail.",
  },
  rodape: { texto: "Beleza, cuidado e carinho em cada escolha." },
};
export type ConteudoSiteDTO = { versao: number; dados: ConteudoSite };
