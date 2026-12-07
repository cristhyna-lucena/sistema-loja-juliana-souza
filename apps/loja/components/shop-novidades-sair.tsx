"use client";
import Link from "next/link";
import { useState } from "react";
import { ShopFrame, shopRequest } from "./shop-common";

// Descadastro das novidades por e-mail. Pede um clique para confirmar (leitores de e-mail abrem links sozinhos).
export function ShopNovidadesSair() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  async function confirmar() {
    setBusy(true);
    setError("");
    try {
      const token = window.location.hash.slice(1);
      const result = await shopRequest<{ message: string }>("novidades/sair", { token });
      setMessage(result.message);
      history.replaceState(null, "", window.location.pathname);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível concluir. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <ShopFrame>
      <div className="shop-account-form">
        <h1>Cancelar novidades por e-mail</h1>
        {message ? (
          <p role="status">{message}</p>
        ) : (
          <>
            <p>Clique no botão abaixo para parar de receber novidades e promoções da Juliana Souza por e-mail.</p>
            <button type="button" disabled={busy} onClick={() => void confirmar()}>{busy ? "Cancelando…" : "Confirmar cancelamento"}</button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <p><Link href="/">Voltar para a loja</Link></p>
      </div>
    </ShopFrame>
  );
}
