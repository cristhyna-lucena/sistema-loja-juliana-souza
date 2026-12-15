"use client";
import { useEffect, useState } from "react";
import { MAX_VIDEO_SITE_BYTES } from "@sistema/shared";
import { gestaoRequest } from "../lib/gestao-client";

const TIPOS: Record<string, string> = { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm" };

// Vídeo do site enviado pelo painel: vai direto para o armazenamento, com barra de progresso.
export function SiteVideoField({ id, valor, alterar }: { id: string; valor: string | null; alterar: (videoId: string | null) => void }) {
  const [url, setUrl] = useState(""), [progresso, setProgresso] = useState<number | null>(null), [erro, setErro] = useState("");
  useEffect(() => {
    let ativo = true;
    if (!valor) { setUrl(""); return; }
    gestaoRequest<{ url: string }>("conteudo-site/videos/" + valor).then((r) => ativo && setUrl(r.url)).catch(() => ativo && setUrl(""));
    return () => { ativo = false; };
  }, [valor]);
  async function enviar(arquivo: File) {
    setErro("");
    const extensao = arquivo.name.split(".").pop()?.toLowerCase() ?? "";
    const tipo = TIPOS[extensao] ?? (arquivo.type in { "video/mp4": 1, "video/quicktime": 1, "video/webm": 1 } ? arquivo.type : "");
    if (!tipo) { setErro("Envie um vídeo MP4, MOV ou WebM."); return; }
    if (arquivo.size > MAX_VIDEO_SITE_BYTES) { setErro("O vídeo pode ter até 250 MB."); return; }
    setProgresso(0);
    try {
      const inicio = await gestaoRequest<{ id: string; url: string }>("conteudo-site/videos", { method: "POST", body: JSON.stringify({ tamanho: arquivo.size, mimeTipo: tipo }) });
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", inicio.url);
        xhr.setRequestHeader("Content-Type", tipo);
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgresso(Math.round((e.loaded / e.total) * 100)); };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("O envio do vídeo falhou (" + xhr.status + "). Tente de novo.")));
        xhr.onerror = () => reject(new Error("A conexão caiu durante o envio. Tente de novo."));
        xhr.send(arquivo);
      });
      await gestaoRequest("conteudo-site/videos/" + inicio.id + "/confirmar", { method: "POST", body: "{}" });
      alterar(inicio.id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar o vídeo.");
    } finally {
      setProgresso(null);
    }
  }
  return (
    <div className="site-video-campo">
      <label htmlFor={id}>Vídeo enviado (toca sozinho no quadro, sem som; com som ao clicar)</label>
      {valor && url && <video src={url} muted loop autoPlay playsInline controls className="site-video-previa" />}
      {valor && !url && <p className="muted">Vídeo guardado.</p>}
      <input id={id} type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm" disabled={progresso !== null}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void enviar(f); }} />
      {progresso !== null && <p role="status">Enviando vídeo… {progresso}% (não feche esta tela)</p>}
      {erro && <p role="alert">{erro}</p>}
      {valor && <button type="button" className="secondary" disabled={progresso !== null} onClick={() => alterar(null)}>Remover vídeo</button>}
      <p className="muted">MP4 do celular funciona melhor (até 250 MB). Depois de enviar, clique em Salvar conteúdo do site.</p>
    </div>
  );
}
