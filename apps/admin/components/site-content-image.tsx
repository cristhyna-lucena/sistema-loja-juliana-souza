"use client";
import { useState } from "react";
import { gestaoRequest } from "../lib/gestao-client";

// Reduz no navegador (até 2000 px, WebP) para o envio ficar leve; a API confere e converte de novo.
async function reduzir(arquivo: File): Promise<string> {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) =>
    canvas.toBlob(ok, "image/webp", 0.85),
  );
  if (!blob) throw new Error("Não foi possível preparar a imagem.");
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binario = "";
  for (let i = 0; i < bytes.length; i += 32768)
    binario += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binario);
}

export function SiteImageField({
  id,
  rotulo,
  dica,
  valor,
  padrao,
  alterar,
}: {
  id: string;
  rotulo: string;
  dica: string;
  valor: string | null;
  padrao: string;
  alterar: (value: string | null) => void;
}) {
  const [enviando, setEnviando] = useState(false),
    [erro, setErro] = useState("");
  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro("");
    if (!/^image\/(jpeg|png|webp)$/.test(arquivo.type))
      return setErro("Use uma imagem JPG, PNG ou WebP.");
    if (arquivo.size > 15 * 1024 * 1024) return setErro("A imagem deve ter até 15 MB.");
    setEnviando(true);
    try {
      const conteudo = await reduzir(arquivo);
      const result = await gestaoRequest<{ id: string }>("conteudo-site/imagens", {
        method: "POST",
        body: JSON.stringify({ chaveOperacao: crypto.randomUUID(), conteudo }),
      });
      alterar(result.id);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível enviar a imagem.");
    } finally {
      setEnviando(false);
    }
  }
  return (
    <div className="site-imagem">
      <img
        src={valor ? "/api/gestao/conteudo-site/imagens/" + valor : padrao}
        alt={"Prévia: " + rotulo}
      />
      <div>
        <label htmlFor={id}>{rotulo}</label>
        <p className="muted">{dica}</p>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={enviando}
          onChange={(event) => {
            void escolher(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {enviando && <p role="status">Enviando imagem…</p>}
        {erro && <p role="alert">{erro}</p>}
        {valor && (
          <button type="button" className="secondary" onClick={() => alterar(null)}>
            Voltar para a imagem padrão
          </button>
        )}
      </div>
    </div>
  );
}
