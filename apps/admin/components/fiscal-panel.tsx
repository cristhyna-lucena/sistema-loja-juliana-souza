"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatPrice } from "@sistema/shared";
import {
  useComercialAction,
  useComercialData,
  diaLocal,
} from "../lib/comercial-client";
import { CommercialFeedback } from "./comercial-common";

type Recebida = {
  id: string;
  numero: string;
  chave: string;
  fornecedorNome: string;
  valorTotal: string;
  status: string;
  compraId: string | null;
};
type Emitida = {
  id: string;
  modelo: string;
  status: string;
  mensagem: string | null;
  danfeUrl: string | null;
  createdAt: string;
};
type SituacaoBusca = {
  ligada: boolean;
  cnpj: string | null;
  totalNotas: number;
  emAndamento: boolean;
  ultima: {
    situacao: "BUSCANDO" | "BLOQUEADA" | "ERRO" | "CONCLUIDA";
    automatica: boolean;
    pedidaEm: string;
    concluidaEm: string | null;
    notasNovas: number | null;
    erro: string | null;
  } | null;
  proximaBuscaEm: string | null;
};
const dataHora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const formatarCnpj = (cnpj: string | null) =>
  cnpj && /^\d{14}$/.test(cnpj)
    ? cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
    : (cnpj ?? "da loja");

/** Diz, em palavras simples, o que a busca de notas recebidas está fazendo e o que ela encontrou. */
function BuscaRecebidas({
  busca,
  ocupado,
  onBuscar,
}: {
  busca: SituacaoBusca | null;
  ocupado: boolean;
  onBuscar: () => void;
}) {
  if (!busca) return <p className="muted">Carregando a situação da busca…</p>;
  const cnpj = formatarCnpj(busca.cnpj);
  const ultima = busca.ultima;
  const quando = ultima ? dataHora(ultima.concluidaEm ?? ultima.pedidaEm) : "";
  let titulo = "Nenhuma busca feita ainda";
  let texto = `Clique em Buscar notas recebidas para consultar na SEFAZ as notas emitidas contra o CNPJ ${cnpj}.`;
  if (!busca.ligada) {
    titulo = "Busca na SEFAZ desligada";
    texto =
      "Para o sistema buscar as notas emitidas contra o CNPJ da loja, ligue “SEFAZ direta: notas recebidas” em Configurações → Integrações.";
  } else if (ultima?.situacao === "BUSCANDO") {
    titulo = "Buscando notas na SEFAZ…";
    texto = `O sistema está consultando agora as notas emitidas contra o CNPJ ${cnpj}. Costuma levar menos de 1 minuto e esta tela se atualiza sozinha: não precisa clicar de novo.`;
  } else if (ultima?.situacao === "BLOQUEADA") {
    titulo = "A SEFAZ pausou as consultas por 1 hora";
    texto =
      "Isso acontece quando a busca é repetida em seguida sem haver nota nova. Nada foi perdido: o sistema volta a buscar sozinho depois da pausa.";
  } else if (ultima?.situacao === "ERRO") {
    titulo = "A última busca não funcionou";
    texto = `${ultima.erro ?? "Não foi possível consultar a SEFAZ."} Tentativa de ${quando}. Tente de novo; se continuar, confira o certificado A1 e os dados da empresa em Configurações.`;
  } else if (ultima?.situacao === "CONCLUIDA") {
    if (ultima.notasNovas === null) {
      titulo = "Busca concluída";
      texto = `Última busca em ${quando}. As notas encontradas estão na lista abaixo.`;
    } else if (ultima.notasNovas > 0) {
      titulo =
        ultima.notasNovas === 1
          ? "1 nota nova encontrada"
          : `${ultima.notasNovas} notas novas encontradas`;
      texto = `Última busca em ${quando}. ${ultima.notasNovas === 1 ? "Ela está" : "Elas estão"} na lista abaixo, emitida${ultima.notasNovas === 1 ? "" : "s"} contra o CNPJ ${cnpj}.`;
    } else {
      titulo = "Nenhuma nota nova";
      texto =
        `Última busca em ${quando}: a SEFAZ não tem nota nova emitida contra o CNPJ ${cnpj}. ` +
        (busca.totalNotas
          ? `As ${busca.totalNotas === 1 ? "1 nota já encontrada continua" : busca.totalNotas + " notas já encontradas continuam"} na lista abaixo.`
          : "Até agora nenhum fornecedor emitiu nota para este CNPJ (a SEFAZ mostra só os últimos 90 dias).");
    }
  }
  const buscando = ultima?.situacao === "BUSCANDO";
  return (
    <section className="notice" aria-live="polite" data-testid="situacao-busca">
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {busca.ligada && (
        <p className="muted">
          {ultima && !buscando && ultima.automatica
            ? "Essa foi uma busca automática. "
            : ""}
          O sistema busca sozinho a cada 2 horas.
          {busca.proximaBuscaEm && !buscando
            ? ` A SEFAZ exige 1 hora entre uma busca e outra: a busca manual fica liberada às ${hora(busca.proximaBuscaEm)}.`
            : ""}
        </p>
      )}
      <button
        disabled={ocupado || buscando || !busca.ligada || !!busca.proximaBuscaEm}
        onClick={onBuscar}
      >
        {buscando ? "Buscando…" : "Buscar notas recebidas"}
      </button>
    </section>
  );
}
// Nomes internos das rotinas vêm da época da Focus; hoje rodam direto na SEFAZ e no Emissor Nacional.
const operacoes: Record<string, string> = {
  FOCUS_EMITIR: "Emitir nota",
  FOCUS_CONSULTAR: "Consultar nota na SEFAZ",
  FOCUS_CANCELAR: "Cancelar nota",
  FOCUS_CORRIGIR: "Carta de correção",
  FOCUS_SINCRONIZAR: "Buscar notas recebidas",
  FOCUS_MANIFESTAR: "Manifestar nota recebida",
};
const modelos: Record<string, string> = { NFCE: "NFC-e", NFE: "NF-e", NFSE: "NFS-e" };
const status: Record<string, string> = {
  NOVA: "Nova",
  CIENCIA: "Ciência registrada",
  IMPORTADA: "Entrada registrada",
  PENDENTE: "Na fila",
  PROCESSANDO: "Em processamento",
  AUTORIZADA: "Autorizada",
  CANCELADA: "Cancelada",
  ERRO: "Requer revisão",
  CONCLUIDO: "Concluído",
};

export function FiscalPanel({
  initialTab = "emitidas",
}: {
  initialTab?: string;
}) {
  const [tab, setTab] = useState(initialTab),
    [page, setPage] = useState(1),
    [mes, setMes] = useState(diaLocal().slice(0, 7));
  const recebidas = useComercialData<{ itens: Recebida[]; pages: number }>(
      "fiscal/recebidas?page=" + page,
    ),
    emitidas = useComercialData<{ itens: Emitida[]; pages: number }>(
      "fiscal/emitidas?page=" + page,
    );
  const busca = useComercialData<SituacaoBusca>("fiscal/busca-recebidas");
  const buscando = busca.data?.emAndamento ?? false;
  const recarregarBusca = useRef(busca.reload);
  recarregarBusca.current = busca.reload;
  const recarregarRecebidas = useRef(recebidas.reload);
  recarregarRecebidas.current = recebidas.reload;
  const estavaBuscando = useRef(false);
  useEffect(() => {
    // Enquanto a busca roda, confere a cada 5 segundos; ao terminar, recarrega a lista.
    if (!buscando) {
      if (estavaBuscando.current) recarregarRecebidas.current();
      estavaBuscando.current = false;
      return;
    }
    estavaBuscando.current = true;
    const timer = setInterval(() => recarregarBusca.current(), 5000);
    return () => clearInterval(timer);
  }, [buscando]);
  const opcoes = useComercialData<{
    vendas: { id: string; numero: number; clienteNome: string | null }[];
    vouchers: { id: string; codigo: string; servicoNome: string }[];
  }>("fiscal/opcoes");
  const jobs =
    useComercialData<
      {
        id: string;
        tipo: string;
        status: string;
        tentativas: number;
        erro: string | null;
      }[]
    >("fiscal/integracoes");
  const [xml, setXml] = useState(""),
    [fileError, setFileError] = useState(""),
    [success, setSuccess] = useState(""),
    [downloadBusy, setDownloadBusy] = useState(false);
  const [modelo, setModelo] = useState("NFCE"),
    [origemId, setOrigemId] = useState(""),
    [codigoListaServico, setCodigoListaServico] = useState(""),
    [aliquotaIss, setAliquotaIss] = useState(""),
    [codigoNbs, setCodigoNbs] = useState("");
  const [selected, setSelected] = useState<{
      id: string;
      acao: "cancelar" | "corrigir";
    } | null>(null),
    [justificativa, setJustificativa] = useState("");
  const action = useComercialAction();
  function atualizar() {
    recebidas.reload();
    busca.reload();
    emitidas.reload();
    jobs.reload();
    opcoes.reload();
  }
  async function executar(path: string, payload: object, mensagem: string) {
    if (await action.run(path, payload)) {
      setSuccess(mensagem);
      atualizar();
      return true;
    }
    return false;
  }
  async function importar(event: FormEvent) {
    event.preventDefault();
    await executar(
      "fiscal/recebidas/xml",
      { xml },
      "XML importado. Confira os itens antes de dar entrada.",
    );
  }
  async function emitir(event: FormEvent) {
    event.preventDefault();
    await executar(
      "fiscal/emitidas",
      {
        modelo,
        ...(modelo === "NFSE"
          ? {
              voucherId: origemId,
              ...(codigoListaServico ? { codigoListaServico } : {}),
              ...(aliquotaIss ? { aliquotaIss } : {}),
              ...(codigoNbs ? { codigoNbs } : {}),
            }
          : { vendaId: origemId }),
        endereco: null,
      },
      "Emissão enviada para a fila. Atualize para acompanhar o retorno.",
    );
  }
  async function corrigir(event: FormEvent) {
    event.preventDefault();
    if (
      selected &&
      (await executar(
        "fiscal/emitidas/" + selected.id + "/" + selected.acao,
        selected.acao === "cancelar"
          ? { motivo: justificativa }
          : { correcao: justificativa },
        "Solicitação enviada para a fila.",
      ))
    ) {
      setSelected(null);
      setJustificativa("");
    }
  }
  async function exportar() {
    setDownloadBusy(true);
    setFileError("");
    try {
      const response = await fetch(
        "/api/gestao/fiscal/exportar?mes=" + encodeURIComponent(mes),
        { cache: "no-store" },
      );
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message);
      }
      const url = URL.createObjectURL(await response.blob()),
        link = document.createElement("a");
      link.href = url;
      link.download = "notas-" + mes + ".zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setFileError(
        error instanceof Error ? error.message : "Erro ao exportar XMLs.",
      );
    } finally {
      setDownloadBusy(false);
    }
  }
  const lista = tab === "recebidas" ? recebidas : emitidas;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Fiscal</h1>
          <p className="muted">
            Notas recebidas, emissão e acompanhamento das integrações.
          </p>
        </div>
      </div>
      <nav className="commercial-tabs" aria-label="Áreas fiscais">
        {[
          ["emitidas", "Notas emitidas"],
          ["recebidas", "Notas recebidas"],
          ["integracoes", "Fila de integrações"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={tab === key ? "" : "secondary"}
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key);
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <CommercialFeedback error={action.error} uncertain={action.uncertain} />
      {success && <p role="status">{success}</p>}
      {fileError && <p role="alert">{fileError}</p>}
      {tab === "recebidas" && (
        <>
          <BuscaRecebidas
            busca={busca.data}
            ocupado={action.busy}
            onBuscar={() =>
              executar(
                "fiscal/sincronizar",
                {},
                "Busca iniciada. Acompanhe o andamento no quadro abaixo.",
              )
            }
          />
          {busca.error && !busca.data && <p role="alert">{busca.error}</p>}
          {recebidas.error && <p role="alert">{recebidas.error}</p>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Nota</th>
                  <th>Fornecedor</th>
                  <th>Total</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {recebidas.data?.itens.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      Nenhuma nota recebida até agora. Quando um fornecedor
                      emitir nota contra o CNPJ da loja, ela aparece aqui.
                    </td>
                  </tr>
                )}
                {recebidas.data?.itens.map((nota) => (
                  <tr key={nota.id}>
                    <td>
                      <Link href={"/fiscal/recebidas/" + nota.id}>
                        {nota.numero}
                      </Link>
                    </td>
                    <td>{nota.fornecedorNome}</td>
                    <td>{formatPrice(nota.valorTotal)}</td>
                    <td>{status[nota.status] ?? nota.status}</td>
                    <td>
                      {!nota.compraId && (
                        <button
                          className="secondary"
                          disabled={action.locked}
                          onClick={() =>
                            executar(
                              "fiscal/recebidas/" + nota.id + "/ciencia",
                              {},
                              "Manifestação de ciência solicitada. Aguarde o XML completo.",
                            )
                          }
                        >
                          Manifestar ciência
                        </button>
                      )}
                      {nota.compraId && (
                        <Link href={"/compras/" + nota.compraId}>
                          Ver entrada
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form className="catalog-form" onSubmit={importar}>
            <h2>Importar XML de NF-e recebida</h2>
            <fieldset disabled={action.locked}>
              <label htmlFor="xml-recebido">Arquivo XML completo</label>
              <input
                id="xml-recebido"
                type="file"
                accept=".xml,application/xml,text/xml"
                required
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  setFileError("");
                  if (!file) {
                    setXml("");
                    return;
                  }
                  if (file.size > 1_900_000) {
                    setFileError("O XML deve ter até 1,9 MB.");
                    setXml("");
                    return;
                  }
                  setXml(await file.text());
                }}
              />
            </fieldset>
            <button disabled={action.busy || !xml}>Importar XML</button>
          </form>
        </>
      )}
      {tab === "emitidas" && (
        <>
          {emitidas.error && <p role="alert">{emitidas.error}</p>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Modelo e referência</th>
                  <th>Situação</th>
                  <th>Retorno</th>
                  <th>Documentos e ações</th>
                </tr>
              </thead>
              <tbody>
                {emitidas.data?.itens.map((nota) => (
                  <tr key={nota.id}>
                    <td className="nota-ref">
                      <strong>{modelos[nota.modelo] ?? nota.modelo}</strong>
                      <small>{new Date(nota.createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</small>
                    </td>
                    <td className="nota-status">{status[nota.status] ?? nota.status}</td>
                    <td>{nota.mensagem}</td>
                    <td>
                      <div className="nota-acoes">
                        {(nota.status === "PROCESSANDO" || nota.status === "PENDENTE") && (
                        <button
                          className="secondary"
                          title="Pergunta à SEFAZ se a nota já foi autorizada"
                          disabled={action.locked}
                          onClick={() =>
                            executar(
                              "fiscal/emitidas/" + nota.id + "/consultar",
                              {},
                              "Consulta agendada.",
                            )
                          }
                        >
                          Consultar
                        </button>
                        )}
                        <a
                          href={
                            "/api/gestao/fiscal/emitidas/" + nota.id + "/xml"
                          }
                        >
                          Baixar XML
                        </a>
                        {nota.danfeUrl && (
                          <a
                            href={nota.danfeUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Abrir DANFE
                          </a>
                        )}
                        {nota.status === "AUTORIZADA" && (
                          <>
                            <button
                              className="secondary"
                              disabled={action.locked}
                              onClick={() =>
                                setSelected({ id: nota.id, acao: "cancelar" })
                              }
                            >
                              Cancelar nota
                            </button>
                            {nota.modelo === "NFE" && (
                              <button
                                className="secondary"
                                disabled={action.locked}
                                onClick={() =>
                                  setSelected({ id: nota.id, acao: "corrigir" })
                                }
                              >
                                Carta de correção
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected && (
            <form className="catalog-form" onSubmit={corrigir}>
              <h2>
                {selected.acao === "cancelar"
                  ? "Solicitar cancelamento da nota"
                  : "Registrar carta de correção"}
              </h2>
              <label htmlFor="justificativa-fiscal">
                {selected.acao === "cancelar"
                  ? "Justificativa"
                  : "Texto da correção"}
              </label>
              <textarea
                id="justificativa-fiscal"
                required
                minLength={15}
                maxLength={selected.acao === "cancelar" ? 255 : 1000}
                disabled={action.locked}
                value={justificativa}
                onChange={(event) => setJustificativa(event.target.value)}
              />
              <button disabled={action.busy}>Enviar solicitação</button>
            </form>
          )}
          <form className="catalog-form" onSubmit={emitir}>
            <h2>Emitir nota fiscal</h2>
            <fieldset disabled={action.locked}>
              <label htmlFor="modelo-nota">Modelo</label>
              <select
                id="modelo-nota"
                value={modelo}
                onChange={(event) => {
                  setModelo(event.target.value);
                  setOrigemId("");
                }}
              >
                <option value="NFCE">NFC-e de venda no balcão</option>
                <option value="NFE">NF-e de venda com entrega</option>
                <option value="NFSE">NFS-e de serviço</option>
              </select>
              <label htmlFor="operacao-nota">
                {modelo === "NFSE" ? "Voucher de serviço" : "Venda"}
              </label>
              <select
                id="operacao-nota"
                required
                value={origemId}
                onChange={(event) => setOrigemId(event.target.value)}
              >
                <option value="">Selecione</option>
                {modelo === "NFSE"
                  ? opcoes.data?.vouchers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.servicoNome} · {item.codigo}
                      </option>
                    ))
                  : opcoes.data?.vendas.map((item) => (
                      <option key={item.id} value={item.id}>
                        Venda {item.numero} ·{" "}
                        {item.clienteNome ?? "Consumidor não identificado"}
                      </option>
                    ))}
              </select>
              {modelo === "NFSE" && (
                <>
                  <label htmlFor="lista-servico">
                    Código do serviço (00.00.00, ex.: 06.02.01)
                  </label>
                  <p className="muted">
                    Deixe os três campos em branco para usar os códigos do cadastro do serviço.
                  </p>
                  <input
                    id="lista-servico"
                    placeholder="Do cadastro do serviço"
                    value={codigoListaServico}
                    onChange={(event) =>
                      setCodigoListaServico(event.target.value)
                    }
                  />
                  <label htmlFor="codigo-nbs">
                    Código NBS (ex.: 1.2602.30.00)
                  </label>
                  <input
                    id="codigo-nbs"
                    value={codigoNbs}
                    onChange={(event) => setCodigoNbs(event.target.value)}
                  />
                  <label htmlFor="aliquota-iss">
                    Alíquota ISS / tributos aproximados (%) — no Simples sem
                    retenção vale só como informação
                  </label>
                  <input
                    id="aliquota-iss"
                    inputMode="decimal"
                    value={aliquotaIss}
                    onChange={(event) => setAliquotaIss(event.target.value)}
                  />
                </>
              )}
            </fieldset>
            <button disabled={action.busy}>Solicitar emissão</button>
            {opcoes.error && <p role="alert">{opcoes.error}</p>}
          </form>
          <section className="catalog-form">
            <h2>Exportar XMLs para a contadora</h2>
            <label htmlFor="mes-exportacao">Mês de emissão</label>
            <input
              id="mes-exportacao"
              type="month"
              required
              value={mes}
              onChange={(event) => setMes(event.target.value)}
            />
            <button disabled={downloadBusy} onClick={exportar}>
              {downloadBusy ? "Preparando arquivo…" : "Baixar XMLs do mês"}
            </button>
          </section>
        </>
      )}
      {tab === "integracoes" && (
        <>
          {jobs.error && <p role="alert">{jobs.error}</p>}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Operação</th>
                  <th>Situação</th>
                  <th>Tentativas</th>
                  <th>Retorno</th>
                </tr>
              </thead>
              <tbody>
                {jobs.data?.map((job) => (
                  <tr key={job.id}>
                    <td>{operacoes[job.tipo] ?? job.tipo.replaceAll("_", " ")}</td>
                    <td>{status[job.status] ?? job.status}</td>
                    <td>{job.tentativas}</td>
                    <td>
                      {job.erro}
                      {job.status === "ERRO" && (
                        <button
                          className="secondary"
                          disabled={action.locked}
                          onClick={() =>
                            executar(
                              "fiscal/integracoes/" + job.id + "/repetir",
                              {},
                              "Operação reenviada para a fila.",
                            )
                          }
                        >
                          Reenviar integração
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab !== "integracoes" && (
        <div className="form-actions">
          <button
            className="secondary"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Anterior
          </button>
          <span>
            Página {page} de {lista.data?.pages ?? 1}
          </span>
          <button
            className="secondary"
            disabled={page >= (lista.data?.pages ?? 1)}
            onClick={() => setPage(page + 1)}
          >
            Próxima
          </button>
        </div>
      )}
    </>
  );
}

export function ReceivedInvoice({
  id,
  podeDarEntrada,
}: {
  id: string;
  podeDarEntrada: boolean;
}) {
  const data = useComercialData<
    Recebida & {
      xml: string | null;
      dados: {
        itens?: {
          numero: number;
          descricao: string;
          quantidade: string;
          unidade?: string;
          total: string;
        }[];
        desconto?: string;
        frete?: string;
        despesas?: string;
      };
    }
  >("fiscal/recebidas/" + id);
  if (data.error) return <p role="alert">{data.error}</p>;
  if (!data.data) return <p role="status">Carregando nota…</p>;
  const nota = data.data;
  const itens = nota.dados.itens ?? [];
  const valor = (v?: string) => Number(v ?? 0) || 0;
  const produtos = itens.reduce((soma, item) => soma + valor(item.total), 0);
  const ajustes = [
    ["Desconto", -valor(nota.dados.desconto)],
    ["Frete", valor(nota.dados.frete)],
    ["Outras despesas", valor(nota.dados.despesas)],
  ] as const;
  return (
    <>
      <h1>Nota recebida {nota.numero}</h1>
      <p>{nota.fornecedorNome}</p>
      <p>{nota.chave}</p>
      {itens.length > 0 && ajustes.some(([, v]) => v !== 0) ? (
        <dl className="nota-valores">
          <div>
            <dt>Produtos</dt>
            <dd>{formatPrice(produtos.toFixed(2))}</dd>
          </div>
          {ajustes
            .filter(([, v]) => v !== 0)
            .map(([rotulo, v]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>
                  {v < 0 ? "− " : "+ "}
                  {formatPrice(Math.abs(v).toFixed(2))}
                </dd>
              </div>
            ))}
          <div className="nota-valores-total">
            <dt>Total da nota</dt>
            <dd>{formatPrice(nota.valorTotal)}</dd>
          </div>
        </dl>
      ) : (
        <p>Total {formatPrice(nota.valorTotal)}</p>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Quantidade</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item) => (
              <tr key={item.numero}>
                <td>{item.descricao}</td>
                <td>
                  {Number(item.quantidade).toLocaleString("pt-BR", {
                    maximumFractionDigits: 4,
                  })}
                  {item.unidade ? " " + item.unidade : ""}
                </td>
                <td>{formatPrice(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="form-actions">
        {podeDarEntrada && nota.xml && !nota.compraId && (
          <Link className="button-link" href={"/compras/nova?notaId=" + id}>
            Conferir produtos e dar entrada
          </Link>
        )}
        {nota.compraId && (
          <Link href={"/compras/" + nota.compraId}>Ver compra registrada</Link>
        )}
        <Link href="/fiscal/recebidas">Voltar para notas recebidas</Link>
      </div>
    </>
  );
}
