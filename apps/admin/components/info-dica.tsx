"use client";
import { useId, useState } from "react";

/** Botão "i" ao lado de um título: abre e fecha uma explicação curta (funciona no toque do celular). */
export function InfoDica({ titulo, texto }: { titulo: string; texto: string }) {
  const [aberta, setAberta] = useState(false);
  const id = useId();
  return <>
    <button type="button" className="info-dica" aria-expanded={aberta} aria-controls={id} aria-label={"O que é " + titulo + "?"} title={texto} onClick={() => setAberta(v => !v)}>i</button>
    {aberta && <span id={id} className="info-dica-texto" role="note">{texto}</span>}
  </>;
}
