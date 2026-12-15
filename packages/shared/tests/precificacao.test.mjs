import test from "node:test";
import assert from "node:assert/strict";
import { calcularPrecificacao, produtoSchema } from "../dist/index.js";

test("preço sugerido cobre custos, imposto e margem", () => {
  const r = calcularPrecificacao({ custoCompra: "50,00", custoFrete: "5", custoEmbalagem: "5", impostoPercentual: "10", margemLucroPercentual: "30" });
  assert.equal(r.custoTotal, 60);
  assert.equal(r.precoSugerido, 100);
});
test("arredonda o sugerido para cima no centavo", () => {
  assert.equal(calcularPrecificacao({ custoCompra: "10", margemLucroPercentual: "33" }).precoSugerido, 14.93);
});
test("sem custo ou com imposto + margem >= 100% não sugere", () => {
  assert.equal(calcularPrecificacao({ margemLucroPercentual: "30" }).precoSugerido, null);
  assert.equal(calcularPrecificacao({ custoCompra: "10", impostoPercentual: "50", margemLucroPercentual: "50" }).precoSugerido, null);
});
test("lucro e margem real no preço escolhido", () => {
  const r = calcularPrecificacao({ custoCompra: "60", impostoPercentual: "10", precoVenda: "100,00" });
  assert.equal(r.lucroNoPreco, 30);
  assert.equal(r.margemNoPreco, 30);
  assert.equal(calcularPrecificacao({ custoCompra: "60", precoVenda: "50" }).lucroNoPreco, -10);
});
test("schema aceita e normaliza os novos campos", () => {
  const p = produtoSchema.parse({ nome: "Sérum", descricao: null, sku: "S1", precoVenda: "100", categoriaId: null, ativo: true, tipo: "REVENDA", unidade: "UN", custoFrete: "5,5", impostoPercentual: "6", margemLucroPercentual: "30,5" });
  assert.equal(p.custoFrete, "5.5000"); assert.equal(p.impostoPercentual, "6.00"); assert.equal(p.margemLucroPercentual, "30.50"); assert.equal(p.custoEmbalagem, null);
  assert.equal(produtoSchema.safeParse({ nome: "X", descricao: null, sku: "S1", precoVenda: "1", categoriaId: null, ativo: true, tipo: "REVENDA", unidade: "UN", margemLucroPercentual: "100" }).success, false);
});
