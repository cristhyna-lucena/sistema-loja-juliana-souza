"use client";
import { useMemo, useState } from "react";
import { MANUAL, type BlocoManual, type SecaoManual } from "../lib/manual-conteudo";

const normalizar = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const textoDaSecao = (secao: SecaoManual) => normalizar([secao.titulo, secao.resumo, ...secao.blocos.flatMap((b) => [b.titulo, b.texto ?? "", ...(b.passos ?? []), ...(b.dicas ?? []), ...(b.tabela?.linhas.flat() ?? [])])].join(" "));

function Bloco({ bloco }: { bloco: BlocoManual }) {
  return (
    <div className="manual-bloco">
      <h3>{bloco.titulo}</h3>
      {bloco.texto && <p>{bloco.texto}</p>}
      {bloco.passos && <ol className="manual-passos">{bloco.passos.map((passo) => <li key={passo}>{passo}</li>)}</ol>}
      {bloco.tabela && (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={bloco.titulo}>
          <table className="manual-tabela">
            <thead><tr>{bloco.tabela.cabecalho.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{bloco.tabela.linhas.map((linha) => <tr key={linha.join("|")}>{linha.map((celula, i) => i === 0 ? <th key={i} scope="row">{celula}</th> : <td key={i}>{celula}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {bloco.dicas && <div className="manual-dica"><strong>Dica</strong><ul>{bloco.dicas.map((dica) => <li key={dica}>{dica}</li>)}</ul></div>}
    </div>
  );
}

export function ManualView() {
  const [busca, setBusca] = useState("");
  const indice = useMemo(() => MANUAL.map((secao) => ({ secao, texto: textoDaSecao(secao) })), []);
  const termo = normalizar(busca.trim());
  const visiveis = termo ? indice.filter((item) => termo.split(/\s+/).every((p) => item.texto.includes(p))).map((item) => item.secao) : MANUAL;
  return (
    <div className="manual">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AJUDA</p>
          <h1>Manual do sistema</h1>
          <p className="muted">Passo a passo de cada tela do painel: cadastros, fotos, estoque, vendas, financeiro e notas fiscais.</p>
        </div>
        <button type="button" className="secondary" onClick={() => window.print()}>Imprimir manual</button>
      </div>
      <div className="manual-corpo">
      <aside className="manual-lateral">
      <div className="manual-busca">
        <label htmlFor="busca-manual">Buscar no manual</label>
        <input id="busca-manual" type="search" placeholder="Ex.: foto, NFC-e, cancelar venda, estoque" value={busca} onChange={(e) => setBusca(e.target.value)} />
        {termo && <p className="muted" role="status">{visiveis.length ? visiveis.length + " seção(ões) encontrada(s)." : "Nada encontrado. Tente outra palavra."}</p>}
      </div>
      <nav className="manual-indice" aria-label="Índice do manual">
        <h2>Índice</h2>
        <ol>{visiveis.map((secao) => <li key={secao.id} value={MANUAL.indexOf(secao) + 1}><a href={"#" + secao.id}>{secao.titulo}</a></li>)}</ol>
      </nav>
      </aside>
      <div className="manual-conteudo">
      {visiveis.map((secao) => (
        <section className="manual-secao" id={secao.id} key={secao.id} aria-labelledby={"titulo-" + secao.id}>
          <h2 id={"titulo-" + secao.id}>{MANUAL.indexOf(secao) + 1}. {secao.titulo}</h2>
          <p className="muted">{secao.resumo}</p>
          {secao.blocos.map((bloco) => <Bloco key={bloco.titulo} bloco={bloco} />)}
          <p><a className="manual-topo" href="#conteudo-principal">↑ Voltar ao topo</a></p>
        </section>
      ))}
      </div>
      </div>
    </div>
  );
}
