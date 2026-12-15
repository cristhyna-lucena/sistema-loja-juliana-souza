"use client";
import { useEffect, useState, type FormEvent } from "react";
import { cupomSchema, formatPrice, type CupomDTO, type Pagina, type ProdutoDTO } from "@sistema/shared";
import { useComercialAction, useComercialData } from "../lib/comercial-client";
import { CommercialFeedback } from "./comercial-common";
import { catalogRequest } from "../lib/catalogo-client";

type Form = {
  codigo: string; descricao: string; tipoDesconto: "" | "PERCENTUAL" | "VALOR"; valorDesconto: string;
  brinde: "" | "PRODUTO" | "SERVICO"; brindeId: string; pedidoMinimo: string;
  validoDe: string; validoAte: string; limiteUsos: string; usosPorCliente: string; ativo: boolean;
};
const vazio: Form = { codigo: "", descricao: "", tipoDesconto: "PERCENTUAL", valorDesconto: "", brinde: "", brindeId: "", pedidoMinimo: "", validoDe: "", validoAte: "", limiteUsos: "", usosPorCliente: "1", ativo: true };
const dataBr = (d: string | null) => (d ? d.split("-").reverse().join("/") : "");
function oQueDa(c: CupomDTO) {
  const partes = [];
  if (c.tipoDesconto === "PERCENTUAL") partes.push(Number(c.valorDesconto).toLocaleString("pt-BR") + "% de desconto");
  if (c.tipoDesconto === "VALOR" && c.valorDesconto) partes.push(formatPrice(c.valorDesconto) + " de desconto");
  if (c.brindeNome) partes.push("brinde: " + c.brindeNome);
  return partes.join(" + ");
}

export function CuponsPanel() {
  const lista = useComercialData<CupomDTO[]>("cupons");
  const [produtos, setProdutos] = useState<ProdutoDTO[]>([]);
  useEffect(() => { catalogRequest<Pagina<ProdutoDTO>>("produtos?status=ativos&pageSize=100").then((r) => setProdutos(r.itens.filter((p) => p.tipo !== "INSUMO"))).catch(() => setProdutos([])); }, []);
  const servicos = useComercialData<{ itens: { id: string; nome: string; ativo: boolean }[] }>("servicos?pageSize=100");
  const action = useComercialAction();
  const [form, setForm] = useState<Form>(vazio), [editando, setEditando] = useState<CupomDTO | null>(null);
  const campo = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  function editar(c: CupomDTO) {
    setEditando(c);
    setForm({
      codigo: c.codigo, descricao: c.descricao ?? "", tipoDesconto: c.tipoDesconto ?? "", valorDesconto: c.valorDesconto ?? "",
      brinde: c.brindeProdutoId ? "PRODUTO" : c.brindeServicoId ? "SERVICO" : "", brindeId: c.brindeProdutoId ?? c.brindeServicoId ?? "",
      pedidoMinimo: c.pedidoMinimo === "0.00" ? "" : c.pedidoMinimo, validoDe: c.validoDe ?? "", validoAte: c.validoAte ?? "",
      limiteUsos: c.limiteUsos ? String(c.limiteUsos) : "", usosPorCliente: String(c.usosPorCliente), ativo: c.ativo,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function corpo(f: Form) {
    return {
      codigo: f.codigo, descricao: f.descricao.trim() || null,
      tipoDesconto: f.tipoDesconto || null, valorDesconto: f.tipoDesconto ? f.valorDesconto : null,
      brindeProdutoId: f.brinde === "PRODUTO" ? f.brindeId || null : null, brindeServicoId: f.brinde === "SERVICO" ? f.brindeId || null : null,
      pedidoMinimo: f.pedidoMinimo || "0", validoDe: f.validoDe || null, validoAte: f.validoAte || null,
      limiteUsos: f.limiteUsos ? Number(f.limiteUsos) : null, usosPorCliente: Number(f.usosPorCliente || "1"), ativo: f.ativo,
    };
  }
  async function salvar(e: FormEvent) {
    e.preventDefault();
    const body = corpo(form);
    const ok = cupomSchema.safeParse(body);
    if (!ok.success) { action.setError(ok.error.issues.map((i) => i.message).join(" ")); return; }
    const r = editando
      ? await action.run<CupomDTO>("cupons/" + editando.id, { ...body, versao: editando.versao }, "PATCH")
      : await action.run<CupomDTO>("cupons", body);
    if (r) { setForm(vazio); setEditando(null); lista.reload(); }
  }
  async function alternar(c: CupomDTO) {
    const { id, brindeNome, usos, createdAt, ...resto } = c;
    void brindeNome; void usos; void createdAt;
    if (await action.run<CupomDTO>("cupons/" + id, { ...resto, ativo: !c.ativo }, "PATCH")) lista.reload();
  }
  const opcoesBrinde = form.brinde === "PRODUTO" ? produtos.map((p) => ({ id: p.id, nome: p.nome + " · " + formatPrice(p.precoVenda) }))
    : form.brinde === "SERVICO" ? (servicos.data?.itens ?? []).filter((s) => s.ativo).map((s) => ({ id: s.id, nome: s.nome })) : [];
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">LOJA ONLINE</p><h1>Cupons</h1>
        <p className="muted">Crie o cupom, divulgue o código e a cliente digita no carrinho do site. Pode dar desconto, brinde ou os dois.</p></div></div>
      <form className="catalog-form" onSubmit={salvar}>
        <h2>{editando ? "Editar cupom " + editando.codigo : "Novo cupom"}</h2>
        <fieldset disabled={action.busy}>
          <div className="form-grid">
            <div><label htmlFor="cupom-codigo">Código do cupom</label>
              <input id="cupom-codigo" required maxLength={30} value={form.codigo} placeholder="Ex.: NATAL10" onChange={(e) => campo("codigo", e.target.value.toUpperCase().replace(/\s/g, ""))} /></div>
            <div><label htmlFor="cupom-descricao">Descrição (opcional, aparece para a cliente)</label>
              <input id="cupom-descricao" maxLength={200} value={form.descricao} placeholder="Ex.: Natal Juliana Souza" onChange={(e) => campo("descricao", e.target.value)} /></div>
            <div><label htmlFor="cupom-tipo">Desconto</label>
              <select id="cupom-tipo" value={form.tipoDesconto} onChange={(e) => campo("tipoDesconto", e.target.value as Form["tipoDesconto"])}>
                <option value="">Sem desconto (só brinde)</option><option value="PERCENTUAL">Em porcentagem (%)</option><option value="VALOR">Em reais (R$)</option></select></div>
            {form.tipoDesconto && <div><label htmlFor="cupom-valor">{form.tipoDesconto === "PERCENTUAL" ? "Desconto (%)" : "Desconto (R$)"}</label>
              <input id="cupom-valor" required inputMode="decimal" maxLength={13} value={form.valorDesconto} placeholder={form.tipoDesconto === "PERCENTUAL" ? "Ex.: 10" : "Ex.: 20,00"} onChange={(e) => campo("valorDesconto", e.target.value)} /></div>}
            <div><label htmlFor="cupom-brinde">Brinde</label>
              <select id="cupom-brinde" value={form.brinde} onChange={(e) => setForm((f) => ({ ...f, brinde: e.target.value as Form["brinde"], brindeId: "" }))}>
                <option value="">Sem brinde</option><option value="PRODUTO">Um produto</option><option value="SERVICO">Uma sessão de serviço</option></select></div>
            {form.brinde && <div><label htmlFor="cupom-brinde-item">{form.brinde === "PRODUTO" ? "Produto de brinde" : "Serviço de brinde"}</label>
              <select id="cupom-brinde-item" required value={form.brindeId} onChange={(e) => campo("brindeId", e.target.value)}>
                <option value="">Selecione</option>{opcoesBrinde.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</select></div>}
            <div><label htmlFor="cupom-minimo">Compra mínima em produtos (R$, opcional)</label>
              <input id="cupom-minimo" inputMode="decimal" maxLength={13} value={form.pedidoMinimo} placeholder="0,00" onChange={(e) => campo("pedidoMinimo", e.target.value)} /></div>
            <div><label htmlFor="cupom-de">Vale a partir de (opcional)</label>
              <input id="cupom-de" type="date" value={form.validoDe} onChange={(e) => campo("validoDe", e.target.value)} /></div>
            <div><label htmlFor="cupom-ate">Vale até (opcional)</label>
              <input id="cupom-ate" type="date" value={form.validoAte} onChange={(e) => campo("validoAte", e.target.value)} /></div>
            <div><label htmlFor="cupom-limite">Quantidade de cupons (total de usos, vazio = sem limite)</label>
              <input id="cupom-limite" type="number" min={1} value={form.limiteUsos} onChange={(e) => campo("limiteUsos", e.target.value)} /></div>
            <div><label htmlFor="cupom-por-cliente">Quantas vezes cada cliente pode usar</label>
              <input id="cupom-por-cliente" type="number" min={1} max={100} required value={form.usosPorCliente} onChange={(e) => campo("usosPorCliente", e.target.value)} /></div>
          </div>
          <label className="checkbox-label"><input type="checkbox" checked={form.ativo} onChange={(e) => campo("ativo", e.target.checked)} />Cupom ativo (desmarque para pausar)</label>
          <div className="form-actions"><button type="submit">{action.busy ? "Salvando…" : editando ? "Salvar cupom" : "Criar cupom"}</button>
            {editando && <button type="button" className="secondary" onClick={() => { setEditando(null); setForm(vazio); }}>Cancelar edição</button>}</div>
        </fieldset>
      </form>
      <CommercialFeedback error={action.error} uncertain={action.uncertain} />
      {lista.error && <p role="alert">{lista.error}</p>}
      <div className="table-scroll commercial-table" tabIndex={0} role="region" aria-label="Cupons"><table>
        <thead><tr><th>Código</th><th>O que dá</th><th>Validade</th><th>Usos</th><th>Situação</th><th>Ações</th></tr></thead>
        <tbody>{(lista.data ?? []).map((c) => (
          <tr key={c.id}><td><strong>{c.codigo}</strong>{c.descricao && <div className="muted">{c.descricao}</div>}</td>
            <td>{oQueDa(c)}{c.pedidoMinimo !== "0.00" && <div className="muted">Compra mínima {formatPrice(c.pedidoMinimo)}</div>}</td>
            <td>{c.validoDe || c.validoAte ? (c.validoDe ? dataBr(c.validoDe) : "…") + " a " + (c.validoAte ? dataBr(c.validoAte) : "…") : "Sem prazo"}</td>
            <td>{c.usos}{c.limiteUsos ? " de " + c.limiteUsos : ""}<div className="muted">{c.usosPorCliente}× por cliente</div></td>
            <td>{c.ativo ? "Ativo" : "Pausado"}</td>
            <td><div className="form-actions"><button type="button" className="secondary" onClick={() => editar(c)}>Editar</button>
              <button type="button" className="secondary" disabled={action.busy} onClick={() => alternar(c)}>{c.ativo ? "Pausar" : "Ativar"}</button></div></td></tr>
        ))}{lista.data && !lista.data.length && <tr><td colSpan={6} className="muted">Nenhum cupom ainda. Crie o primeiro acima.</td></tr>}</tbody>
      </table></div>
    </>
  );
}
