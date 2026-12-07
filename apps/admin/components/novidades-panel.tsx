"use client";
import { useState } from "react";
import type { InteresseNovidadeDTO } from "@sistema/shared";
import { useComercialData } from "../lib/comercial-client";

type Lista = { itens: InteresseNovidadeDTO[]; total: number; ativos: number; page: number; pages: number };
const data = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "—");

// Interessados cadastrados no bloco "Cadastre-se e receba novidades" do site.
export function NovidadesPanel() {
  const [busca, setBusca] = useState(""), [q, setQ] = useState(""), [situacao, setSituacao] = useState("ATIVOS"), [page, setPage] = useState(1);
  const filtro = "q=" + encodeURIComponent(q) + "&situacao=" + situacao;
  const lista = useComercialData<Lista>("novidades?" + filtro + "&page=" + page);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">LOJA ONLINE</p>
          <h1>Interessados em novidades</h1>
          <p className="muted">Pessoas que se cadastraram no site para receber novidades por e-mail, com consentimento registrado.</p>
        </div>
        <a className="button-link" href={"/api/gestao/novidades/csv?" + filtro} download>Exportar CSV</a>
      </div>
      <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(busca.trim()); }}>
        <div>
          <label htmlFor="busca-novidades">Buscar</label>
          <input id="busca-novidades" type="search" placeholder="Nome ou e-mail" maxLength={100} value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <div>
          <label htmlFor="situacao-novidades">Situação</label>
          <select id="situacao-novidades" value={situacao} onChange={(e) => { setSituacao(e.target.value); setPage(1); }}>
            <option value="ATIVOS">Recebendo novidades</option>
            <option value="DESCADASTRADOS">Descadastrados</option>
            <option value="TODOS">Todos</option>
          </select>
        </div>
        <button type="submit">Filtrar</button>
      </form>
      {lista.error && <p role="alert">{lista.error}</p>}
      {lista.loading && !lista.data && <p role="status">Carregando interessados…</p>}
      {lista.data && (
        <>
          <p className="muted"><strong>{lista.data.ativos}</strong> pessoa(s) recebendo novidades · {lista.data.total} no filtro atual</p>
          {lista.data.itens.length ? (
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Lista de interessados">
              <table>
                <thead><tr><th>Nome</th><th>E-mail</th><th>Cadastro</th><th>Situação</th></tr></thead>
                <tbody>
                  {lista.data.itens.map((item) => (
                    <tr key={item.id}>
                      <td>{item.nome}</td>
                      <td>{item.email}</td>
                      <td>{data(item.createdAt)}</td>
                      <td>{item.descadastradoEm ? "Descadastrado em " + data(item.descadastradoEm) : "Recebendo"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="notice">Nenhum interessado encontrado. Os cadastros feitos no site aparecem aqui.</p>
          )}
          {lista.data.pages > 1 && (
            <div className="pagination">
              <button type="button" className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button>
              <span>Página {lista.data.page} de {lista.data.pages}</span>
              <button type="button" className="secondary" disabled={page >= lista.data.pages} onClick={() => setPage(page + 1)}>Próxima</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
