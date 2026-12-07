-- Numeração própria da NF-e e da NFC-e emitidas direto na SEFAZ, reservada de forma atômica (como a DPS).
ALTER TABLE "ConfiguracaoEmpresa" ADD COLUMN "proximoNumeroNfe" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "ConfiguracaoEmpresa" ADD COLUMN "proximoNumeroNfce" INTEGER NOT NULL DEFAULT 1;
