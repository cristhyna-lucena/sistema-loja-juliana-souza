-- Numeração da DPS (NFS-e Nacional) configurável e reservada de forma atômica.
-- Mantém a sequência de quem já emitiu: próximo = notas NFS-e Nacional já gravadas + 1.
ALTER TABLE "ConfiguracaoEmpresa" ADD COLUMN "proximoNumeroDps" INTEGER NOT NULL DEFAULT 1;

UPDATE "ConfiguracaoEmpresa" c
SET "proximoNumeroDps" = n.total + 1
FROM (
  SELECT "empresaId", COUNT(*)::int AS total
  FROM "NotaEmitida"
  WHERE "modelo" = 'NFSE' AND "payload"->>'provedor' = 'NFSE_NACIONAL'
  GROUP BY "empresaId"
) n
WHERE n."empresaId" = c."empresaId";
