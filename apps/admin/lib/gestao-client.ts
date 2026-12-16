"use client";
import { CatalogError } from "./catalogo-client";
export async function gestaoRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch("/api/gestao/" + path, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", ...init.headers } });
  if (response.status === 401) { window.location.assign("/login"); throw new CatalogError("Sua sessão expirou. Entre novamente.", 401); }
  const result = await response.json();
  if (!response.ok) throw new CatalogError(typeof result.message === "string" ? result.message : "Não foi possível concluir a operação.", response.status, result.code, result.errors);
  return result as T;
}
export type ContatoDTO = { id: string; nome: string; cpfCnpj: string | null; email: string | null; telefone: string | null; ativo: boolean; versao: number };
export type LoteDTO = { id: string; numero: string; validade: string | null; saldo: string; alertaValidade: "VENCIDO" | "A_VENCER" | null };
export type SaldoDTO = { produtoId: string; dataReferencia: string; saldo: string; semLote: string; lotes: LoteDTO[]; custoCompra: string | null; custoMedio: string | null; valorEstoque: string | null; estoqueMinimo: string; reposicao: boolean };
export type MovimentoDTO = { id: string; loteId: string | null; tipo: "ENTRADA" | "SAIDA" | "AJUSTE" | "ESTORNO"; quantidade: string; custoUnitario: string | null; valorMovimento: string | null; motivo: string; createdAt: string; estornoDeId: string | null; vendaId: string | null };
// Quantidade como se fala: 100, 2,5, 1.250 (sem zeros sobrando, que pareciam "cem mil").
export function formatQuantidade(value: string) { const negativo = value.startsWith("-"); const [inteiro, decimal = ""] = value.replace(/^-/, "").split("."); const casas = decimal.replace(/0+$/, ""); return (negativo ? "-" : "") + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (casas ? "," + casas : ""); }
// Custo sempre com duas casas: 15.9000 → R$ 15,90; 21.1725 → R$ 21,17.
export function formatCusto(value: string) { const [inteiro, casas] = valorCampo(value).split(","); return "R$\u00a0" + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + (casas ?? "00"); }
// Valor em reais para campo de edição, sempre com duas casas: "20.9000" → "20,90".
export function valorCampo(value: string) { const n = Number(value); return Number.isFinite(n) ? (Math.round(n * 100) / 100).toFixed(2).replace(".", ",") : value; }
// Quantidade para campo de edição: "5.000" → "5", "2.500" → "2,5" (sem zeros que parecem milhar).
export function quantidadeCampo(value: string) { const v = value.includes(".") ? value.replace(/0+$/, "").replace(/\.$/, "") : value; return v.replace(".", ","); }
