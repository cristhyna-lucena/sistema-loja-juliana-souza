"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  conteudoSiteDadosSchema,
  type ConteudoSite,
  type ConteudoSiteDTO,
  type SlideTopo,
} from "@sistema/shared";
import { gestaoRequest } from "../lib/gestao-client";
import { useComercialAction } from "../lib/comercial-client";
import { CommercialFeedback } from "./comercial-common";
import { SiteImageField } from "./site-content-image";
import { SiteVideoField } from "./site-content-video";

const LOJA = process.env.NEXT_PUBLIC_LOJA_URL ?? "https://julianasouzaoficial.com.br";
const IMAGENS_PADRAO = {
  topo: LOJA + "/brand/html-original/b7d970ebdc30cbe9b2e6a8ef.webp",
  presentes: LOJA + "/brand/presente-padrao.webp",
  linhas: [
    LOJA + "/brand/html-original/fbbf45243d6f959c9190524d.webp",
    LOJA + "/brand/html-original/0bcd6be7594c5f754809d2c2.webp",
    LOJA + "/brand/html-original/ea08a9de74cbc3dfaa7b3df9.webp",
  ],
};
type Aba = "topo" | "linhas" | "banners" | "videos" | "outros";
const ABAS: [Aba, string][] = [
  ["topo", "Topo da página"],
  ["linhas", "Nossas linhas"],
  ["banners", "Banners"],
  ["videos", "Vídeos"],
  ["outros", "Novidades e rodapé"],
];

function Campo({ id, rotulo, valor, max, alterar, area, dica }: {
  id: string; rotulo: string; valor: string; max: number;
  alterar: (value: string) => void; area?: boolean; dica?: ReactNode;
}) {
  return (
    <div className="site-campo">
      <label htmlFor={id}>{rotulo}</label>
      {area ? (
        <textarea id={id} rows={3} maxLength={max} value={valor}
          onChange={(event) => alterar(event.target.value)} />
      ) : (
        <input id={id} maxLength={max} value={valor}
          onChange={(event) => alterar(event.target.value)} />
      )}
      {dica && <p className="muted">{dica}</p>}
    </div>
  );
}

function SlideCampos({ prefixo, slide, padrao, alterar }: {
  prefixo: string; slide: SlideTopo; padrao: string;
  alterar: (fn: (slide: SlideTopo) => void) => void;
}) {
  return (
    <>
      <div className="site-grid">
        <Campo id={prefixo + "-selo"} rotulo="Frase pequena acima do título" max={60} valor={slide.selo} alterar={(v) => alterar((x) => { x.selo = v; })} />
        <Campo id={prefixo + "-titulo"} rotulo="Título (1ª linha)" max={40} valor={slide.titulo} alterar={(v) => alterar((x) => { x.titulo = v; })} />
        <Campo id={prefixo + "-destaque"} rotulo="Título em destaque (2ª linha)" max={40} valor={slide.destaque} alterar={(v) => alterar((x) => { x.destaque = v; })} />
        <Campo id={prefixo + "-botao"} rotulo="Texto do botão" max={40} valor={slide.botao} alterar={(v) => alterar((x) => { x.botao = v; })} />
        <Campo id={prefixo + "-categoria"} rotulo="Botão abre a categoria (opcional)" max={60} valor={slide.categoria}
          dica="Nome igual ao da categoria. Em branco, mostra todos os produtos." alterar={(v) => alterar((x) => { x.categoria = v; })} />
      </div>
      <Campo id={prefixo + "-texto"} rotulo="Texto" area max={160} valor={slide.texto} alterar={(v) => alterar((x) => { x.texto = v; })} />
      <SiteImageField id={prefixo + "-imagem"} rotulo="Imagem" dica="Foto dos produtos sem fundo ou com fundo claro. Ideal: quadrada, 1400 × 1400 px."
        valor={slide.imagemId} padrao={padrao} alterar={(v) => alterar((x) => { x.imagemId = v; })} />
      <Campo id={prefixo + "-legenda"} rotulo="Legenda abaixo da imagem" max={60} valor={slide.legendaImagem} alterar={(v) => alterar((x) => { x.legendaImagem = v; })} />
    </>
  );
}

export function SiteContentPanel() {
  const [conteudo, setConteudo] = useState<ConteudoSiteDTO | null>(null),
    [aba, setAba] = useState<Aba>("topo"),
    [erro, setErro] = useState(""),
    [sucesso, setSucesso] = useState("");
  const action = useComercialAction();
  async function carregar() {
    try {
      setConteudo(await gestaoRequest<ConteudoSiteDTO>("conteudo-site"));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível carregar.");
    }
  }
  useEffect(() => {
    void carregar();
  }, []);
  function mudar(fn: (dados: ConteudoSite) => void) {
    setSucesso("");
    setConteudo((atual) => {
      if (!atual) return atual;
      const dados = structuredClone(atual.dados);
      fn(dados);
      return { ...atual, dados };
    });
  }
  async function salvar(event: FormEvent) {
    event.preventDefault();
    if (!conteudo) return;
    // Benefícios: tira linhas vazias digitadas na caixa de texto antes de conferir.
    const limpo = structuredClone(conteudo.dados);
    for (const linha of limpo.linhas.itens)
      linha.beneficios = linha.beneficios.map((b) => b.trim()).filter(Boolean);
    const valido = conteudoSiteDadosSchema.safeParse(limpo);
    if (!valido.success)
      return setErro("Confira os campos: " + valido.error.issues[0]?.message);
    setErro("");
    const result = await action.run<ConteudoSiteDTO>("conteudo-site", {
      versao: conteudo.versao,
      dados: valido.data,
    });
    if (result) {
      setConteudo(result);
      setSucesso("Conteúdo salvo. O site já mostra as mudanças (recarregue a página do site).");
    }
  }
  if (erro && !conteudo) return <p role="alert">{erro}</p>;
  if (!conteudo) return <p role="status">Carregando conteúdo do site…</p>;
  const d = conteudo.dados;
  return (
    <form className="site-conteudo" onSubmit={salvar}>
      <div className="page-heading">
        <div>
          <h1>Conteúdo do site</h1>
          <p>Textos e imagens das partes fixas da página inicial. Produtos, fotos e categorias continuam nos menus Produtos e Categorias.</p>
        </div>
        <a className="secondary" href={LOJA} target="_blank" rel="noreferrer">Abrir o site</a>
      </div>
      <div className="config-abas" role="tablist">
        {ABAS.map(([valor, nome]) => (
          <button key={valor} type="button" role="tab" aria-selected={aba === valor}
            className={"config-aba-botao" + (aba === valor ? " is-active" : "")}
            onClick={() => setAba(valor)}>{nome}</button>
        ))}
      </div>
      <section className="config-parte" hidden={aba !== "topo"}>
        <h2>Topo da página</h2>
        <p className="muted">Com mais de um slide, o topo vira carrossel: troca sozinho a cada 4 segundos, tem bolinhas para escolher e dá para arrastar no celular.</p>
        <fieldset className="site-linha">
          <legend>Slide 1 (principal)</legend>
          <SlideCampos prefixo="topo" slide={d.topo} padrao={IMAGENS_PADRAO.topo}
            alterar={(fn) => mudar((x) => fn(x.topo))} />
        </fieldset>
        {d.slides.map((slide, i) => (
          <fieldset className="site-linha" key={i}>
            <legend>Slide {i + 2}</legend>
            <SlideCampos prefixo={"slide-" + i} slide={slide} padrao={IMAGENS_PADRAO.topo}
              alterar={(fn) => mudar((x) => fn(x.slides[i]!))} />
            <button type="button" className="secondary" onClick={() => mudar((x) => { x.slides.splice(i, 1); })}>Remover este slide</button>
          </fieldset>
        ))}
        {d.slides.length < 4 && (
          <button type="button" className="secondary" onClick={() => mudar((x) => {
            x.slides.push({ ...structuredClone(x.topo), imagemId: null, titulo: "Novo slide", destaque: "", categoria: "" });
          })}>Adicionar slide</button>
        )}
      </section>
      <section className="config-parte" hidden={aba !== "linhas"}>
        <h2>Nossas linhas</h2>
        <Campo id="linhas-titulo" rotulo="Título da seção" max={100} valor={d.linhas.titulo} alterar={(v) => mudar((x) => { x.linhas.titulo = v; })} />
        <Campo id="linhas-texto" rotulo="Texto da seção" max={200} valor={d.linhas.texto} alterar={(v) => mudar((x) => { x.linhas.texto = v; })} />
        {d.linhas.itens.map((linha, i) => (
          <fieldset className="site-linha" key={i}>
            <legend>Linha {i + 1}: {linha.nome || "sem nome"}</legend>
            <div className="site-grid">
              <Campo id={"linha-nome-" + i} rotulo="Nome da linha" max={60} valor={linha.nome}
                dica="Igual ao nome da categoria, para o botão mostrar os produtos dela."
                alterar={(v) => mudar((x) => { x.linhas.itens[i]!.nome = v; })} />
              <Campo id={"linha-titulo-" + i} rotulo="Frase de destaque" max={100} valor={linha.titulo} alterar={(v) => mudar((x) => { x.linhas.itens[i]!.titulo = v; })} />
              <Campo id={"linha-etapa-" + i} rotulo="Etapa no cronograma" max={40} valor={linha.etapa} alterar={(v) => mudar((x) => { x.linhas.itens[i]!.etapa = v; })} />
            </div>
            <Campo id={"linha-beneficios-" + i} rotulo="Benefícios (um por linha, até 4)" area max={500}
              valor={linha.beneficios.join("\n")}
              alterar={(v) => mudar((x) => { x.linhas.itens[i]!.beneficios = v.split("\n").slice(0, 4); })} />
            <Campo id={"linha-etapa-texto-" + i} rotulo="Texto da etapa" area max={300} valor={linha.etapaTexto} alterar={(v) => mudar((x) => { x.linhas.itens[i]!.etapaTexto = v; })} />
            <SiteImageField id={"linha-imagem-" + i} rotulo="Foto da linha" dica="Foto da linha completa. Ideal: quadrada, 1200 × 1200 px."
              valor={linha.imagemId} padrao={IMAGENS_PADRAO.linhas[i] ?? IMAGENS_PADRAO.topo}
              alterar={(v) => mudar((x) => { x.linhas.itens[i]!.imagemId = v; })} />
            <button type="button" className="secondary" onClick={() => mudar((x) => { x.linhas.itens.splice(i, 1); })}>Remover esta linha</button>
          </fieldset>
        ))}
        {d.linhas.itens.length < 6 && (
          <button type="button" className="secondary" onClick={() => mudar((x) => {
            x.linhas.itens.push({ nome: "Nova linha", titulo: "Frase de destaque", beneficios: ["Benefício"], imagemId: null, etapa: "", etapaTexto: "" });
          })}>Adicionar linha</button>
        )}
        <Campo id="linhas-dica-titulo" rotulo="Título do aviso abaixo das linhas" max={80} valor={d.linhas.dicaTitulo} alterar={(v) => mudar((x) => { x.linhas.dicaTitulo = v; })} />
        <Campo id="linhas-dica-texto" rotulo="Texto do aviso" area max={400} valor={d.linhas.dicaTexto} alterar={(v) => mudar((x) => { x.linhas.dicaTexto = v; })} />
      </section>
      <section className="config-parte" hidden={aba !== "banners"}>
        <h2>Faixa &quot;Cuide-se&quot;</h2>
        <div className="site-grid">
          <Campo id="banner-titulo" rotulo="Frase" max={80} valor={d.banner.titulo} alterar={(v) => mudar((x) => { x.banner.titulo = v; })} />
          <Campo id="banner-botao" rotulo="Texto do botão" max={40} valor={d.banner.botao} alterar={(v) => mudar((x) => { x.banner.botao = v; })} />
        </div>
        <h2>Cartão &quot;Presentes especiais&quot;</h2>
        <div className="site-grid">
          <Campo id="presentes-titulo" rotulo="Título" max={40} valor={d.presentes.titulo} alterar={(v) => mudar((x) => { x.presentes.titulo = v; })} />
          <Campo id="presentes-texto" rotulo="Texto" max={100} valor={d.presentes.texto} alterar={(v) => mudar((x) => { x.presentes.texto = v; })} />
          <Campo id="presentes-botao" rotulo="Texto do botão" max={40} valor={d.presentes.botao}
            dica="O botão leva à categoria com o nome &quot;Presentes&quot; ou &quot;Kits e presentes&quot;, se existir."
            alterar={(v) => mudar((x) => { x.presentes.botao = v; })} />
        </div>
        <SiteImageField id="presentes-imagem" rotulo="Imagem do cartão" dica="Ideal: 900 × 900 px, fundo claro."
          valor={d.presentes.imagemId} padrao={IMAGENS_PADRAO.presentes} alterar={(v) => mudar((x) => { x.presentes.imagemId = v; })} />
      </section>
      <section className="config-parte" hidden={aba !== "videos"}>
        <h2>Vídeos</h2>
        <Campo id="videos-titulo" rotulo="Título da seção" max={60} valor={d.videos.titulo} alterar={(v) => mudar((x) => { x.videos.titulo = v; })} />
        <Campo id="videos-texto" rotulo="Texto da seção" max={160} valor={d.videos.texto} alterar={(v) => mudar((x) => { x.videos.texto = v; })} />
        {d.videos.itens.map((video, i) => (
          <fieldset className="site-linha" key={i}>
            <legend>Vídeo {i + 1}</legend>
            <div className="site-grid">
              <Campo id={"video-titulo-" + i} rotulo="Título" max={60} valor={video.titulo} alterar={(v) => mudar((x) => { x.videos.itens[i]!.titulo = v; })} />
              <Campo id={"video-texto-" + i} rotulo="Texto curto" max={100} valor={video.texto} alterar={(v) => mudar((x) => { x.videos.itens[i]!.texto = v; })} />
            </div>
            <Campo id={"video-link-" + i} rotulo="Link do vídeo (YouTube, Instagram ou TikTok)" max={300} valor={video.link}
              dica="Opcional. Se enviar um vídeo abaixo, o vídeo enviado é o que aparece no site (o link fica de reserva)."
              alterar={(v) => mudar((x) => { x.videos.itens[i]!.link = v; })} />
            <SiteVideoField id={"video-arquivo-" + i} valor={video.videoId ?? null} alterar={(v) => mudar((x) => { x.videos.itens[i]!.videoId = v; })} />
          </fieldset>
        ))}
      </section>
      <section className="config-parte" hidden={aba !== "outros"}>
        <h2>Cadastro de novidades</h2>
        <Campo id="novidades-titulo" rotulo="Título" max={60} valor={d.novidades.titulo} alterar={(v) => mudar((x) => { x.novidades.titulo = v; })} />
        <Campo id="novidades-texto" rotulo="Texto" max={160} valor={d.novidades.texto} alterar={(v) => mudar((x) => { x.novidades.texto = v; })} />
        <h2>Rodapé</h2>
        <Campo id="rodape-texto" rotulo="Frase abaixo da marca" max={160} valor={d.rodape.texto} alterar={(v) => mudar((x) => { x.rodape.texto = v; })} />
      </section>
      <CommercialFeedback error={action.error || erro} uncertain={action.uncertain} />
      {sucesso && <p role="status">{sucesso}</p>}
      <div className="form-actions site-salvar">
        <button disabled={action.busy}>{action.busy ? "Salvando…" : action.uncertain ? "Reenviar conteúdo" : "Salvar conteúdo do site"}</button>
        <button type="button" className="secondary" onClick={() => { setSucesso(""); void carregar(); }}>Descartar alterações</button>
      </div>
    </form>
  );
}
