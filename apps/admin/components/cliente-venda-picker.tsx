"use client";
import { useEffect, useState } from "react";
import type { Pagina } from "@sistema/shared";
import type { ContatoDTO } from "../lib/gestao-client";
import { useComercialData } from "../lib/comercial-client";

const rotulo = (c: ContatoDTO) => c.nome + (c.cpfCnpj ? " · " + c.cpfCnpj : "");

/** Campo único para escolher a cliente da venda: digita e escolhe na lista logo abaixo. Vazio = consumidor não identificado. */
export function ClienteVendaPicker({ value, nome, onChange }: { value: string; nome: string; onChange: (id: string, nome: string) => void }) {
  const [texto, setTexto] = useState(""), [query, setQuery] = useState("");
  useEffect(() => { const t = setTimeout(() => setQuery(texto.trim()), 300); return () => clearTimeout(t); }, [texto]);
  const clientes = useComercialData<Pagina<ContatoDTO>>("clientes?status=ativos&pageSize=8&q=" + encodeURIComponent(query));
  const itens = clientes.data?.itens ?? [];
  if (value) {
    return <div className="cliente-picker">
      <span className="cliente-picker-label">Cliente da venda</span>
      <div className="cliente-picker-escolhida"><strong>{nome}</strong><button type="button" className="secondary" onClick={() => { onChange("", ""); setTexto(""); }}>Trocar cliente</button></div>
    </div>;
  }
  return <div className="cliente-picker">
    <label htmlFor="cliente-venda">Cliente da venda</label>
    <input id="cliente-venda" type="search" autoComplete="off" maxLength={100} value={texto} onChange={e => setTexto(e.target.value)} placeholder="Digite o nome, CPF/CNPJ ou e-mail da cliente" />
    {clientes.error && <p role="alert">{clientes.error}</p>}
    <ul className="cliente-picker-lista" aria-label="Clientes encontradas">
      {itens.map(c => <li key={c.id}><button type="button" onClick={() => onChange(c.id, rotulo(c))}>{rotulo(c)}</button></li>)}
    </ul>
    {!clientes.loading && !clientes.error && !itens.length && <p className="muted">Nenhuma cliente encontrada{query ? " para “" + query + "”" : ""}.</p>}
    <p className="muted">Sem cliente escolhida, a venda fica como consumidor não identificado.</p>
  </div>;
}
