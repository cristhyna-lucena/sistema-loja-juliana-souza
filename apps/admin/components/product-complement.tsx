"use client";
import { useEffect, useState, type FormEvent } from "react";
import { type ComplementoProdutoInput } from "@sistema/shared";
import { gestaoRequest } from "../lib/gestao-client";
import { useComercialAction } from "../lib/comercial-client";
import { CommercialFeedback } from "./comercial-common";

type Complemento = Omit<ComplementoProdutoInput, "chaveOperacao">;
const defaults: Complemento = {
  versao: 1,
  ncm: null,
  cest: null,
  ean: null,
  cfopVenda: null,
  origem: 0,
  csosn: null,
  cst: null,
  aliquotaIcms: null,
  aliquotaIbs: null,
  aliquotaCbs: null,
  cstIbsCbs: null,
  classificacaoIbsCbs: null,
  aliquotaIbsMunicipal: null,
  cfopInterestadual: null,
  cstPis: null,
  cstCofins: null,
  aliquotaPis: null,
  aliquotaCofins: null,
  pesoGramas: null,
  alturaCm: null,
  larguraCm: null,
  comprimentoCm: null,
  publicadoLoja: false,
  slug: "",
};

export function ProductComplement({ produtoId }: { produtoId: string }) {
  const [data, setData] = useState<Complemento | null>(null),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const action = useComercialAction();
  async function carregar() {
    try {
      const row = await gestaoRequest<Complemento>(
        "administracao/produtos/" + produtoId,
      );
      setData(
        Object.fromEntries(
          Object.keys(defaults).map((key) => [
            key,
            row[key as keyof Complemento] ?? defaults[key as keyof Complemento],
          ]),
        ) as Complemento,
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Erro ao carregar dados fiscais.",
      );
    }
  }
  useEffect(() => {
    void carregar();
  }, [produtoId]);
  async function salvar(event: FormEvent) {
    event.preventDefault();
    if (
      data &&
      (await action.run("administracao/produtos/" + produtoId, data))
    ) {
      setSuccess("Dados fiscais e de publicação salvos.");
      await carregar();
    }
  }
  if (!data)
    return (
      <p role={error ? "alert" : "status"}>
        {error || "Carregando dados complementares…"}
      </p>
    );
  type CampoTexto = "ncm" | "cfopVenda" | "cfopInterestadual" | "csosn" | "ean" | "cest" | "cstPis" | "aliquotaPis" | "cstCofins" | "aliquotaCofins" | "cst" | "aliquotaIcms" | "cstIbsCbs" | "classificacaoIbsCbs" | "aliquotaIbs" | "aliquotaIbsMunicipal" | "aliquotaCbs";
  function campo(field: CampoTexto, label: string) {
    if (!data) return null;
    return (
      <div key={field}>
        <label htmlFor={"fiscal-" + field}>{label}</label>
        <input
          id={"fiscal-" + field}
          maxLength={14}
          value={data[field] ?? ""}
          onChange={(event) => setData({ ...data, [field]: event.target.value || null })}
        />
      </div>
    );
  }
  return (
    <section>
      <form className="catalog-form" onSubmit={salvar}>
        <h2>Dados fiscais e loja online</h2>
        <fieldset disabled={action.locked}>
          <p className="muted">Os campos essenciais saem na NFC-e e na NF-e. Peça os códigos à contadora.</p>
          <div className="form-grid produto-grid-4">
            {(
              [
                ["ncm", "NCM (8 dígitos)"],
                ["cfopVenda", "CFOP de venda (MT)"],
                ["cfopInterestadual", "CFOP interestadual"],
                ["csosn", "CSOSN"],
                ["ean", "Código de barras"],
                ["cest", "CEST (7 dígitos)"],
              ] as const
            ).map(([field, label]) => campo(field, label))}
            <div>
              <label htmlFor="origem-produto">
                Origem fiscal (0 a 8)
              </label>
              <input
                id="origem-produto"
                type="number"
                required
                min={0}
                max={8}
                value={data.origem}
                onChange={(event) =>
                  setData({ ...data, origem: Number(event.target.value) })
                }
              />
            </div>
          </div>
          <details className="produto-avancado">
            <summary>Mostrar campos avançados (PIS, Cofins, ICMS e reforma tributária)</summary>
            <div className="form-grid produto-grid-4">
              {(
                [
                  ["cstPis", "CST PIS"],
                  ["aliquotaPis", "Alíquota PIS (%)"],
                  ["cstCofins", "CST Cofins"],
                  ["aliquotaCofins", "Alíquota Cofins (%)"],
                  ["cst", "CST"],
                  ["aliquotaIcms", "Alíquota ICMS (%)"],
                  ["cstIbsCbs", "CST IBS/CBS"],
                  ["classificacaoIbsCbs", "Classificação tributária IBS/CBS"],
                  ["aliquotaIbs", "Alíquota IBS (%)"],
                  ["aliquotaIbsMunicipal", "Alíquota IBS municipal (%)"],
                  ["aliquotaCbs", "Alíquota CBS (%)"],
                ] as const
              ).map(([field, label]) => campo(field, label))}
            </div>
          </details>
          <h3>Dados de entrega e publicação</h3>
          <div className="form-grid produto-grid-4">
            {(
              [
                ["pesoGramas", "Peso em gramas"],
                ["alturaCm", "Altura em cm"],
                ["larguraCm", "Largura em cm"],
                ["comprimentoCm", "Comprimento em cm"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label htmlFor={"entrega-" + field}>{label}</label>
                <input
                  id={"entrega-" + field}
                  type="number"
                  min={1}
                  max={field === "pesoGramas" ? 30000 : 100}
                  value={data[field] ?? ""}
                  onChange={(event) =>
                    setData({
                      ...data,
                      [field]: event.target.value
                        ? Number(event.target.value)
                        : null,
                    })
                  }
                />
              </div>
            ))}
          </div>
          <label htmlFor="slug-produto">Endereço do produto na loja</label>
          <input
            id="slug-produto"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={160}
            value={data.slug}
            onChange={(event) => setData({ ...data, slug: event.target.value })}
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={data.publicadoLoja}
              onChange={(event) =>
                setData({ ...data, publicadoLoja: event.target.checked })
              }
            />
            Publicar produto na loja
          </label>
        </fieldset>
        <CommercialFeedback error={action.error} uncertain={action.uncertain} />
        {success && <p role="status">{success}</p>}
        <button disabled={action.busy}>
          {action.uncertain
            ? "Reenviar dados"
            : "Salvar dados fiscais e publicação"}
        </button>
      </form>
    </section>
  );
}
