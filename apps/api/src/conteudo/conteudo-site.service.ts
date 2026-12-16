import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Prisma } from "@sistema/db";
import {
  MediaStorage,
  PhotoValidationError,
  createVideoQueue,
  enqueueVideo,
  processSiteImage,
} from "@sistema/media";
import {
  CONTEUDO_SITE_PADRAO,
  conteudoSiteDadosSchema,
  type ConteudoSite,
  type ConteudoSiteDTO,
} from "@sistema/shared";
import type { Identity } from "../auth/auth.service";
import { DatabaseService } from "../database.service";

// Partes fixas do site (topo, linhas, vídeos, banners) editadas no painel.
@Injectable()
export class ConteudoSiteService {
  private storage?: MediaStorage;
  private videoQueue?: ReturnType<typeof createVideoQueue>;
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  private files() {
    try {
      return (this.storage ??= new MediaStorage());
    } catch {
      throw new ServiceUnavailableException("Armazenamento de imagens indisponível.");
    }
  }
  // Conteúdo salvo; se algo estiver fora do formato (ou nada salvo), usa os textos padrão.
  async obter(empresaId: string): Promise<ConteudoSiteDTO> {
    const row = await this.db.client.conteudoSite.findUnique({
      where: { empresaId },
    });
    const dados = row ? conteudoSiteDadosSchema.safeParse(row.dados) : null;
    return {
      versao: row?.versao ?? 0,
      dados: dados?.success ? dados.data : CONTEUDO_SITE_PADRAO,
    };
  }
  private imagens(dados: ConteudoSite) {
    return [
      dados.topo.imagemId,
      dados.presentes.imagemId,
      ...dados.slides.map((slide) => slide.imagemId),
      ...dados.linhas.itens.map((item) => item.imagemId),
    ].filter((id): id is string => !!id);
  }
  async salvar(
    user: Identity,
    input: { versao: number; dados: ConteudoSite },
  ): Promise<ConteudoSiteDTO> {
    return this.db.client.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${"conteudo-site:" + user.empresaId}, 0))`;
      const atual = await tx.conteudoSite.findUnique({
        where: { empresaId: user.empresaId },
      });
      if ((atual?.versao ?? 0) !== input.versao)
        throw new ConflictException(
          "O conteúdo foi alterado por outra pessoa. Recarregue a página antes de salvar.",
        );
      const ids = [...new Set(this.imagens(input.dados))];
      if (
        ids.length &&
        (await tx.imagemSite.count({
          where: { empresaId: user.empresaId, id: { in: ids } },
        })) !== ids.length
      )
        throw new BadRequestException("Uma das imagens não foi encontrada. Envie de novo.");
      const dados = input.dados as unknown as Prisma.InputJsonObject;
      const row = atual
        ? await tx.conteudoSite.update({
            where: { empresaId: user.empresaId },
            data: { dados, versao: { increment: 1 } },
          })
        : await tx.conteudoSite.create({
            data: { empresaId: user.empresaId, dados },
          });
      await tx.auditLog.create({
        data: {
          empresaId: user.empresaId,
          usuarioId: user.id || null,
          acao: "SALVAR_CONTEUDO_SITE",
          entidade: "ConteudoSite",
          entidadeId: user.empresaId,
          dados: { versao: row.versao },
        },
      });
      return { versao: row.versao, dados: input.dados };
    });
  }
  async enviarImagem(user: Identity, base64: string) {
    const original = Buffer.from(base64, "base64");
    let imagem: Awaited<ReturnType<typeof processSiteImage>>;
    try {
      imagem = await processSiteImage(original);
    } catch (error) {
      if (error instanceof PhotoValidationError)
        throw new BadRequestException(error.message);
      throw error;
    }
    const chave = "site/" + user.empresaId + "/" + randomUUID() + ".webp";
    try {
      const storage = this.files();
      await storage.ensureBucket();
      await storage.put(chave, imagem.buffer, "image/webp");
    } catch {
      throw new ServiceUnavailableException("Não foi possível guardar a imagem. Tente de novo.");
    }
    const row = await this.db.client.imagemSite.create({
      data: {
        empresaId: user.empresaId,
        chave,
        largura: imagem.largura,
        altura: imagem.altura,
        bytes: imagem.buffer.length,
      },
    });
    return { id: row.id, largura: row.largura, altura: row.altura };
  }
  // Vídeo do site: o navegador envia direto para o armazenamento; aqui só autorizamos e conferimos.
  private chaveVideo(empresaId: string, id: string) {
    return "site/" + empresaId + "/videos/" + id;
  }
  async iniciarVideo(user: Identity, input: { tamanho: number; mimeTipo: string }) {
    const id = randomUUID();
    try {
      const url = await this.files().presignPut(this.chaveVideo(user.empresaId, id), input.tamanho, input.mimeTipo, 3600);
      return { id, url };
    } catch {
      throw new ServiceUnavailableException("Não foi possível preparar o envio do vídeo. Tente de novo.");
    }
  }
  async confirmarVideo(user: Identity, id: string) {
    try {
      const info = await this.files().head(this.chaveVideo(user.empresaId, id));
      if (!info.ContentLength || !String(info.ContentType ?? "").startsWith("video/"))
        throw new BadRequestException("O arquivo enviado não é um vídeo.");
      // Converte em segundo plano para H.264 (vídeo de celular em HEVC fica preto no computador).
      try { this.videoQueue ??= createVideoQueue(); await enqueueVideo(this.videoQueue, user.empresaId, id); } catch {}
      return { id, bytes: info.ContentLength };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new NotFoundException("O vídeo não chegou ao armazenamento. Envie de novo.");
    }
  }
  /** Link temporário (12 h) para o site tocar o vídeo. */
  async urlVideo(empresaId: string, id: string) {
    try {
      return { url: await this.files().presignGet(this.chaveVideo(empresaId, id), 12 * 3600) };
    } catch {
      throw new ServiceUnavailableException("Vídeo indisponível no momento.");
    }
  }
  async arquivo(empresaId: string, id: string) {
    const row = await this.db.client.imagemSite.findFirst({
      where: { empresaId, id },
    });
    if (!row) throw new NotFoundException("Imagem não encontrada.");
    try {
      return (await this.files().object(row.chave)).Body;
    } catch {
      throw new ServiceUnavailableException("Não foi possível carregar a imagem.");
    }
  }
}
