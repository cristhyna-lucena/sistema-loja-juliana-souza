"use client";
import { useEffect, useState } from "react";
import type { Pagina } from "@sistema/shared";
import type { ContatoDTO } from "../lib/gestao-client";
import { useComercialData } from "../lib/comercial-client";

const rotulo = (c: ContatoDTO) => c.nome + (c.cpfCnpj ? " · " + c.cpfCnpj : "");

/** Campo único para escolher a cliente da venda: digita e escolhe na lista logo abaixo. Vazio = consumidor não identificado. */
export function ClienteVendaPicker({ value, nome, onChange }: { value: string; nome: string; onChange: (id: string, nome: string) => void }) {
  const [texto, setTexto] = useState(""), [query, setQuery] = useState(""), [aberta, setAberta] = useState(false);
  useEffect(() => { const t = setTimeout(() => setQuery(texto.trim()), 300); return () => clearTimeout(t); }, [texto]);
  const buscar = aberta;
  const clientes = useComercialData<Pagina<ContatoDTO>>(buscar ? "clientes?status=ativos&pageSize=8&q=" + encodeURIComponent(query) : null);
  const itens = buscar ? clientes.data?.itens ?? [] : [];
  if (value) {
    return <div className="cliente-picker">
      <span className="cliente-picker-label">Cliente da venda</span>
      <div className="cliente-picker-escolhida"><strong>{nome}</strong><button type="button" className="secondary" onClick={() => { onChange("", ""); setTexto(""); }}>Trocar cliente</button></div>
    </div>;
  }
  // A lista abre ao entrar no campo (Tab, clique ou digitação) e fecha quando o foco sai do campo e da lista.
  return <div className="cliente-picker" onFocus={() => setAberta(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAberta(false); }}>
    <label htmlFor="cliente-venda">Cliente da venda</label>
    <input id="cliente-venda" type="search" autoComplete="off" maxLength={100} value={texto} onChange={e => setTexto(e.target.value)} placeholder="Digite o nome, CPF/CNPJ ou e-mail da cliente" />
    {buscar && clientes.error && <p role="alert">{clientes.error}</p>}
    {itens.length > 0 && <ul className="cliente-picker-lista" aria-label="Clientes encontradas">
      {itens.map(c => <li key={c.id}><button type="button" onClick={() => onChange(c.id, rotulo(c))}>{rotulo(c)}</button></li>)}
    </ul>}
    {buscar && !clientes.loading && !clientes.error && !itens.length && <p className="muted">Nenhuma cliente encontrada{query ? " para “" + query + "”" : ""}.</p>}
    <p className="muted">Sem cliente escolhida, a venda fica como consumidor não identificado.</p>
  </div>;
}
