"use client";
import { useEffect, useRef, useState } from "react";
import { useComercialAction } from "../lib/comercial-client";
import { gestaoRequest } from "../lib/gestao-client";
import { CommercialFeedback } from "./comercial-common";

type Modelo = "NFCE" | "NFE" | "NFSE";
type Nota = { id: string; modelo: string; status: string; mensagem: string | null; danfeUrl: string | null; vendaId?: string | null; voucherId?: string | null };
const nomes: Record<Modelo, string> = { NFCE: "NFC-e", NFE: "NF-e", NFSE: "NFS-e" };
const situacao: Record<string, string> = {
  PENDENTE: "Enviando…",
  PROCESSANDO: "Em processamento…",
  AUTORIZADA: "Autorizada",
  REJEITADA: "Rejeitada",
  ERRO: "Erro na emissão",
  CANCELADA: "Cancelada",
};

/** Emite a nota fiscal direto da venda (NFC-e/NF-e) ou do voucher (NFS-e) e acompanha até sair o DANFE. */
export function EmitirNotaRapida({ modelo, vendaId, voucherId, voucherIds, automatico = false }: { modelo: Modelo; vendaId?: string; voucherId?: string; voucherIds?: string[]; automatico?: boolean }) {
  const action = useComercialAction();
  const [nota, setNota] = useState<Nota | null>(null);
  const disparou = useRef(false);

  async function emitir() {
    const criada = await action.run<{ id: string; status: string; modelo: string }>("fiscal/emitidas", {
      modelo,
      ...(modelo === "NFSE" ? { voucherId } : { vendaId }),
    });
    if (criada) setNota({ id: criada.id, modelo: criada.modelo, status: criada.status, mensagem: null, danfeUrl: null });
  }

  // Ao abrir, procura nota já emitida para esta venda/estas sessões; só oferece (ou dispara) a emissão se não houver.
  useEffect(() => {
    if (disparou.current) return;
    disparou.current = true;
    const sessoes = voucherIds ?? (voucherId ? [voucherId] : []);
    gestaoRequest<{ itens: Nota[] }>("fiscal/emitidas?page=1&pageSize=100")
      .then((pagina) => pagina.itens.find((item) => item.modelo === modelo && !["CANCELADA", "ERRO", "REJEITADA"].includes(item.status) && (modelo === "NFSE" ? sessoes.includes(item.voucherId ?? "") : item.vendaId === vendaId)) ?? null)
      .catch(() => null)
      .then((existente) => {
        if (existente) setNota(existente);
        else if (automatico) void emitir();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [automatico]);

  // Acompanha a nota até ela sair da fila (a SEFAZ ou o emissor nacional respondem em segundos).
  useEffect(() => {
    if (!nota || !["PENDENTE", "PROCESSANDO"].includes(nota.status)) return;
    let tentativas = 0;
    const timer = setInterval(async () => {
      tentativas += 1;
      try {
        const pagina = await gestaoRequest<{ itens: Nota[] }>("fiscal/emitidas?page=1");
        const atual = pagina.itens.find((item) => item.id === nota.id);
        if (atual) setNota(atual);
      } catch {
        /* tenta de novo no próximo ciclo */
      }
      if (tentativas >= 40) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [nota]);

  const pdf = nota ? nota.danfeUrl ?? "/api/gestao/fiscal/emitidas/" + nota.id + (nota.modelo === "NFSE" ? "/danfse" : "/danfe") : null;
  return (
    <div className="emitir-nota-rapida notice">
      <CommercialFeedback error={action.error} uncertain={action.uncertain} />
      {!nota && (
        <button type="button" disabled={action.locked} onClick={() => void emitir()}>
          {action.busy ? "Emitindo " + nomes[modelo] + "…" : "Emitir nota fiscal (" + nomes[modelo] + ")"}
        </button>
      )}
      {nota && (
        <p role="status">
          <strong>{nomes[modelo]}:</strong> {situacao[nota.status] ?? nota.status}
          {nota.mensagem ? " · " + nota.mensagem : ""}
          {nota.status === "AUTORIZADA" && pdf && (
            <>
              {" "}
              <a href={pdf} target="_blank" rel="noreferrer">Abrir / imprimir DANFE</a>
            </>
          )}
          {["REJEITADA", "ERRO"].includes(nota.status) && <> · Veja o motivo e tente de novo em Fiscal → Notas emitidas.</>}
        </p>
      )}
    </div>
  );
}
