import test from "node:test";
import assert from "node:assert/strict";
import { precoSchema, ajusteSaldoSchema } from "../dist/index.js";

test("valor aceita ponto de milhar e mantém os formatos antigos", () => {
  assert.equal(precoSchema.parse("7.000,00"), "7000.00");
  assert.equal(precoSchema.parse("7.000"), "7000.00");
  assert.equal(precoSchema.parse("1.234.567,8"), "1234567.80");
  assert.equal(precoSchema.parse("7000,5"), "7000.50");
  assert.equal(precoSchema.parse("10.5"), "10.50");
  assert.equal(precoSchema.parse("1.50"), "1.50");
  assert.equal(precoSchema.parse("0"), "0.00");
  for (const ruim of ["7,000.00", "7.00.00", "-1", "1,234", "abc", "7.0000"]) assert.equal(precoSchema.safeParse(ruim).success, false, ruim);
});
test("ajuste de saldo aceita 7.000,00", () => {
  const r = ajusteSaldoSchema.parse({ chaveOperacao: crypto.randomUUID(), contaId: "c1", tipo: "ENTRADA", valor: "7.000,00", data: "2026-12-15", motivo: "Saldo inicial" });
  assert.equal(r.valor, "7000.00");
});
