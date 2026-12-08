"use client";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

export function PasswordRecovery({
  redefinir = false,
}: {
  redefinir?: boolean;
}) {
  const [email, setEmail] = useState(""),
    [senha, setSenha] = useState(""),
    [confirmacao, setConfirmacao] = useState("");
  const [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [concluido, setConcluido] = useState(false);
  // Evita mandar duas vezes (clique duplo): a 2ª chamada falharia com "link inválido".
  const enviando = useRef(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (enviando.current) return;
    setError("");
    setMessage("");
    if (redefinir && senha !== confirmacao) {
      setError("As senhas devem ser iguais.");
      return;
    }
    enviando.current = true;
    setBusy(true);
    try {
      const body = redefinir
        ? { token: window.location.hash.slice(1), senha }
        : { email };
      const response = await fetch(
        "/api/auth/" + (redefinir ? "redefinir" : "recuperar"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setMessage(result.message);
      if (redefinir) {
        setSenha("");
        setConfirmacao("");
        history.replaceState(null, "", window.location.pathname);
        setConcluido(true);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir. Tente novamente.",
      );
    } finally {
      enviando.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
    <header className="login-header"><img src="/brand/juliana-souza.webp" alt="Juliana Souza — Amor em cada detalhe" width={1100} height={261}/><span>ÁREA ADMINISTRATIVA</span></header>
    <main className="recuperacao-shell">
    <div className="login-card recuperacao-card">
      <p className="eyebrow">ACESSO AO PAINEL</p>
      <h1>{redefinir ? "Definir nova senha" : "Recuperar senha"}</h1>
      <p className="muted login-intro">{redefinir ? "Digite a nova senha duas vezes. Ela precisa ter pelo menos 12 caracteres." : "Informe o e-mail do seu usuário. Enviaremos um link para criar uma nova senha, válido por 20 minutos."}</p>
      {concluido ? (
        <div className="login-form">
          <p role="status">{message}</p>
          <Link className="recuperacao-entrar" href="/login">Entrar com a nova senha</Link>
        </div>
      ) : (
      <form className="login-form" onSubmit={submit}>
        {redefinir ? (
          <>
            <label htmlFor="nova-senha">Nova senha</label>
            <input
              id="nova-senha"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
            />
            <label htmlFor="confirmar-senha">Confirme a nova senha</label>
            <input
              id="confirmar-senha"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
              value={confirmacao}
              onChange={(event) => setConfirmacao(event.target.value)}
            />
          </>
        ) : (
          <>
            <label htmlFor="email-recuperacao">E-mail cadastrado</label>
            <input
              id="email-recuperacao"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button type="submit" disabled={busy}>
          {busy
            ? "Enviando…"
            : redefinir
              ? "Salvar nova senha"
              : "Enviar instruções"}
        </button>
      </form>
      )}
      <Link className="recuperacao-voltar" href="/login">← Voltar para o login</Link>
    </div>
    </main>
    </div>
  );
}
