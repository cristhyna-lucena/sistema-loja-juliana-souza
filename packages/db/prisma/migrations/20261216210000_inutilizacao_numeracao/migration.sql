-- Inutilização de numeração de NF-e/NFC-e na SEFAZ. Só acréscimo.
-- CreateTable
CREATE TABLE "InutilizacaoNumeracao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "serie" INTEGER NOT NULL,
    "inicio" INTEGER NOT NULL,
    "fim" INTEGER NOT NULL,
    "justificativa" TEXT NOT NULL,
    "ambiente" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "protocolo" TEXT,
    "xml" TEXT,
    "mensagem" TEXT,
    "usuarioId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "InutilizacaoNumeracao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InutilizacaoNumeracao_empresaId_id_key" ON "InutilizacaoNumeracao"("empresaId", "id");

-- CreateIndex
CREATE INDEX "InutilizacaoNumeracao_empresaId_modelo_serie_idx" ON "InutilizacaoNumeracao"("empresaId", "modelo", "serie");

-- AddForeignKey
ALTER TABLE "InutilizacaoNumeracao" ADD CONSTRAINT "InutilizacaoNumeracao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
