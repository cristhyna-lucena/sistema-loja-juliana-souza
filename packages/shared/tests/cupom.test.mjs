import test from "node:test";
import assert from "node:assert/strict";
import { cupomSchema, checkoutSchema } from "../dist/index.js";

test("cupom aceita desconto, brinde ou os dois e recusa cupom vazio", () => {
  const ok = cupomSchema.parse({ codigo: " natal10 ", tipoDesconto: "PERCENTUAL", valorDesconto: "10" });
  assert.equal(ok.codigo, "NATAL10");
  assert.equal(ok.valorDesconto, "10.00");
  assert.equal(ok.usosPorCliente, 1);
  assert.ok(cupomSchema.safeParse({ codigo: "BRINDE", brindeProdutoId: "cmxp9a1fz00002yks6xpw6lwn" }).success);
  assert.ok(cupomSchema.safeParse({ codigo: "AMBOS", tipoDesconto: "VALOR", valorDesconto: "20,00", brindeServicoId: "cmxp9a1fz00002yks6xpw6lwn" }).success);
  assert.equal(cupomSchema.safeParse({ codigo: "VAZIO" }).success, false);
  assert.equal(cupomSchema.safeParse({ codigo: "MUITO", tipoDesconto: "PERCENTUAL", valorDesconto: "150" }).success, false);
  assert.equal(cupomSchema.safeParse({ codigo: "DOIS", brindeProdutoId: "cmxp9a1fz00002yks6xpw6lwn", brindeServicoId: "cmxp9a1fz00002yks6xpw6lwn" }).success, false);
  assert.equal(cupomSchema.safeParse({ codigo: "com espaco", tipoDesconto: "VALOR", valorDesconto: "5" }).success, false);
  assert.equal(cupomSchema.safeParse({ codigo: "DATAS", tipoDesconto: "VALOR", valorDesconto: "5", validoDe: "2026-12-20", validoAte: "2026-12-10" }).success, false);
});
test("checkout aceita o código do cupom em maiúsculas", () => {
  const shape = checkoutSchema._def?.schema?.shape ?? checkoutSchema.shape;
  assert.equal(shape.cupom.parse("natal10"), "NATAL10");
});
