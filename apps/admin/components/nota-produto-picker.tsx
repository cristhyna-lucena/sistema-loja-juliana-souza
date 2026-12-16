"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { produtoSchema, formatPrice, type ProdutoDTO, type Pagina } from "@sistema/shared";
import { catalogRequest, CatalogError } from "../lib/catalogo-client";

export type ItemNota = { nome: string; codigoFornecedor: string; custoUnitario: string; fatorConversao: string };

// Sugestão de SKU a partir do código do fornecedor (só letras, números, ponto, barra, hífen e sublinhado).
export function skuSugerido(codigo: string, nome: string) {
  const base = (codigo || nome).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9._/-]+/g, "-").replace(/^[^A-Z0-9]+/, "").slice(0, 64);
  return base || "PROD";
}
// Custo por unidade de estoque = custo da unidade comprada ÷ unidades de estoque por unidade comprada.
export function custoPorUnidade(custoUnitario: string, fator: string) {
  const custo = Number(custoUnitario.replace(",", ".")), f = Number(fator.replace(",", "."));
  if (!Number.isFinite(custo) || custo < 0 || !Number.isFinite(f) || f <= 0) return "";
  return (Math.round((custo / f) * 10000) / 10000).toFixed(4).replace(/\.?0+$/, "").replace(".", ",");
}
// Primeiras palavras da descrição da nota, para sugerir produtos parecidos.
export function termoDaDescricao(descricao: string) {
  return descricao.split(/\s+/).filter(p => p.length > 2 && !/^\d/.test(p)).slice(0, 2).join(" ");
}

// Produto ativo com exatamente este SKU (a busca da API acha por trecho; aqui só vale o SKU igual).
export async function produtoPorSku(sku: string): Promise<ProdutoDTO | null> {
  const alvo = sku.trim().toUpperCase();
  if (!alvo) return null;
  try {
    const r = await catalogRequest<Pagina<ProdutoDTO>>("produtos?status=ativos&pageSize=20&q=" + encodeURIComponent(alvo));
    return r.itens.find(p => p.sku.toUpperCase() === alvo) ?? null;
  } catch { return null; }
}

export function NotaProdutoPicker({ index, item, produtoId, onSelect }: { index: number; item: ItemNota; produtoId: string; onSelect: (produto: ProdutoDTO | null) => void }) {
  const [selecionado, setSelecionado] = useState<ProdutoDTO | null>(null);
  const [busca, setBusca] = useState(() => (produtoId ? "" : termoDaDescricao(item.nome)));
  const [resultados, setResultados] = useState<ProdutoDTO[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [erroBusca, setErroBusca] = useState("");
  const [criando, setCriando] = useState(false);

  // Produto já vinculado (vem da nota anterior do mesmo fornecedor): busca o nome pelo id.
  useEffect(() => {
    if (!produtoId) { setSelecionado(null); return; }
    if (selecionado?.id === produtoId) return;
    let ativo = true;
    catalogRequest<ProdutoDTO>("produtos/" + encodeURIComponent(produtoId)).then(p => { if (ativo) setSelecionado(p); }).catch(() => { if (ativo) setSelecionado(null); });
    return () => { ativo = false; };
  }, [produtoId, selecionado?.id]);

  // Busca com pausa de 300 ms enquanto digita.
  useEffect(() => {
    if (produtoId || criando) return;
    const termo = busca.trim();
    if (termo.length < 2) { setResultados([]); return; }
    let ativo = true;
    const timer = setTimeout(() => {
      setBuscando(true); setErroBusca("");
      catalogRequest<Pagina<ProdutoDTO>>("produtos?status=ativos&pageSize=20&q=" + encodeURIComponent(termo))
        .then(r => { if (ativo) setResultados(r.itens); })
        .catch(() => { if (ativo) setErroBusca("Não foi possível buscar os produtos."); })
        .finally(() => { if (ativo) setBuscando(false); });
    }, 300);
    return () => { ativo = false; clearTimeout(timer); };
  }, [busca, produtoId, criando]);

  // Item sem vínculo: se já existe produto com o SKU igual ao código do fornecedor, usa ele sozinho.
  const [automatico, setAutomatico] = useState(false);
  const tentouAutomatico = useRef(false);
  useEffect(() => {
    if (produtoId || tentouAutomatico.current) return;
    tentouAutomatico.current = true;
    let ativo = true;
    produtoPorSku(skuSugerido(item.codigoFornecedor, item.nome)).then(p => {
      if (ativo && p) { setAutomatico(true); escolher(p); }
    });
    return () => { ativo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [produtoId]);

  function escolher(produto: ProdutoDTO) { setSelecionado(produto); setCriando(false); onSelect(produto); }

  if (produtoId) return <div className="nota-produto">
    <p className="nota-produto-escolhido">Produto do estoque: <strong>{selecionado ? selecionado.nome + " · " + selecionado.sku : "carregando…"}</strong></p>
    {automatico && <p className="muted">Encontrado pelo código do fornecedor. Se não for este, clique em Trocar produto.</p>}
    <button type="button" className="secondary" onClick={() => { setSelecionado(null); setAutomatico(false); setBusca(termoDaDescricao(item.nome)); onSelect(null); }}>Trocar produto</button>
  </div>;

  if (criando) return <NovoProdutoDaNota index={index} item={item} onCancel={() => setCriando(false)} onCreated={escolher} />;

  return <div className="nota-produto">
    <label htmlFor={"busca-produto" + index}>Produto do estoque</label>
    <input id={"busca-produto" + index} type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Digite nome ou SKU do produto" autoComplete="off" />
    <p className="muted">{buscando ? "Buscando…" : busca.trim().length < 2 ? "Digite ao menos 2 letras." : resultados.length === 0 ? "Nenhum produto encontrado." : "Clique no produto correspondente:"}</p>
    {erroBusca && <p role="alert">{erroBusca}</p>}
    {resultados.length > 0 && <ul className="nota-produto-lista">{resultados.map(p => <li key={p.id}><button type="button" className="secondary" onClick={() => escolher(p)}>{p.nome} · {p.sku} · {formatPrice(p.precoVenda)}</button></li>)}</ul>}
    <button type="button" onClick={() => setCriando(true)}>Cadastrar como novo produto</button>
    {/* Campo escondido só para o navegador exigir a escolha antes de salvar. */}
    <input className="nota-produto-obrigatorio" tabIndex={-1} aria-hidden="true" value="" onChange={() => undefined} required title="Escolha ou cadastre o produto deste item." />
  </div>;
}

function NovoProdutoDaNota({ index, item, onCancel, onCreated }: { index: number; item: ItemNota; onCancel: () => void; onCreated: (produto: ProdutoDTO) => void }) {
  const [nome, setNome] = useState(item.nome);
  const [sku, setSku] = useState(skuSugerido(item.codigoFornecedor, item.nome));
  const [unidade, setUnidade] = useState<"UN" | "ML" | "G" | "L" | "KG">("UN");
  const [custo, setCusto] = useState(custoPorUnidade(item.custoUnitario, item.fatorConversao));
  const [preco, setPreco] = useState("");
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [existente, setExistente] = useState<ProdutoDTO | null>(null);
  async function salvar() {
    setErro(""); setExistente(null);
    const parsed = produtoSchema.safeParse({ nome, descricao: null, sku, precoVenda: preco, custoCompra: custo.trim() || null, tipo: "REVENDA", unidade, categoriaId: null, ativo: true });
    if (!parsed.success) { setErro(parsed.error.issues.map(i => i.message).join(" ")); return; }
    setBusy(true);
    // SKU já cadastrado: em vez de erro, oferece usar o produto que já existe.
    const jaExiste = await produtoPorSku(parsed.data.sku);
    if (jaExiste) { setExistente(jaExiste); setBusy(false); return; }
    try {
      const criado = await catalogRequest<ProdutoDTO>("produtos", { method: "POST", body: JSON.stringify(parsed.data) });
      onCreated(criado);
    } catch (e) {
      setErro(e instanceof CatalogError ? (e.errors?.map(x => x.message).join(" ") || e.message) : "Não foi possível cadastrar. Tente novamente.");
      setBusy(false);
    }
  }
  // Enter num campo deste quadro cadastra o produto, não envia a compra inteira.
  function aoTeclar(e: KeyboardEvent) {
    if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); if (!busy) void salvar(); }
  }
  const id = (campo: string) => "novo-" + campo + index;
  return <div className="nota-produto nota-produto-novo" onKeyDown={aoTeclar}>
    <h4>Cadastrar novo produto a partir deste item</h4>
    <p className="muted">Ele entra ativo e sem categoria. Depois você completa fotos, categoria e formação de preço em Produtos.</p>
    <div className="form-grid">
      <div className="span-full"><label htmlFor={id("nome")}>Nome</label><input id={id("nome")} value={nome} onChange={e => setNome(e.target.value)} maxLength={160} /></div>
      <div><label htmlFor={id("sku")}>SKU</label><input id={id("sku")} value={sku} onChange={e => setSku(e.target.value)} maxLength={64} /></div>
      <div><label htmlFor={id("unidade")}>Unidade</label><select id={id("unidade")} value={unidade} onChange={e => setUnidade(e.target.value as typeof unidade)}><option value="UN">Unidade (UN)</option><option value="ML">Mililitro (ML)</option><option value="G">Grama (G)</option><option value="L">Litro (L)</option><option value="KG">Quilograma (KG)</option></select></div>
      <div><label htmlFor={id("custo")}>Custo de compra por {unidade} (R$)</label><input id={id("custo")} inputMode="decimal" value={custo} onChange={e => setCusto(e.target.value)} maxLength={13} /></div>
      <div><label htmlFor={id("preco")}>Preço de venda (R$)</label><input id={id("preco")} inputMode="decimal" value={preco} onChange={e => setPreco(e.target.value)} maxLength={13} placeholder="0,00" /></div>
    </div>
    {erro && <p role="alert">{erro}</p>}
    {existente && <div role="alert" className="nota-produto-existente">
      <p>Já existe um produto com o SKU {existente.sku}: <strong>{existente.nome}</strong>.</p>
      <button type="button" onClick={() => onCreated(existente)}>Usar este produto neste item</button>
    </div>}
    <div className="form-actions"><button type="button" disabled={busy} onClick={salvar}>{busy ? "Cadastrando…" : "Cadastrar e usar neste item"}</button><button type="button" className="secondary" onClick={onCancel}>Voltar para a busca</button></div>
  </div>;
}
