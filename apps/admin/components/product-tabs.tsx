"use client";
import { useEffect, useState, type ReactNode } from "react";

type Aba = "informacoes" | "fotos" | "fiscal";
const ABAS: [Aba, string][] = [
  ["informacoes", "Informações"],
  ["fotos", "Fotos"],
  ["fiscal", "Fiscal e loja online"],
];

// Abas da tela de produto. As três partes ficam montadas (só escondidas) para não perder o que foi digitado.
export function ProductTabs({ informacoes, fotos, fiscal }: { informacoes: ReactNode; fotos: ReactNode; fiscal: ReactNode }) {
  const [aba, setAba] = useState<Aba>("informacoes");
  useEffect(() => {
    const porHash = () => {
      const hash = window.location.hash;
      if (hash.includes("foto")) setAba("fotos");
      else if (hash.includes("fiscal")) setAba("fiscal");
    };
    porHash();
    window.addEventListener("hashchange", porHash);
    return () => window.removeEventListener("hashchange", porHash);
  }, []);
  const partes: Record<Aba, ReactNode> = { informacoes, fotos, fiscal };
  return (
    <div className="produto-abas-area">
      <div className="config-abas" role="tablist" aria-label="Partes do cadastro do produto">
        {ABAS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} className={"config-aba-botao" + (aba === id ? " is-active" : "")} onClick={() => setAba(id)}>
            {label}
          </button>
        ))}
      </div>
      {ABAS.map(([id]) => (
        <div key={id} className="produto-aba" role="tabpanel" hidden={aba !== id}>
          {partes[id]}
        </div>
      ))}
    </div>
  );
}
