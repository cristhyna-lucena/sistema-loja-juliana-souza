-- Cadastros de interesse em novidades (site). Mudança só de acréscimo.
CREATE TABLE "InteresseNovidade" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "consentimentoEm" TIMESTAMPTZ(3) NOT NULL,
    "textoConsentimento" TEXT NOT NULL,
    "tokenDescadastro" TEXT NOT NULL,
    "descadastradoEm" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "InteresseNovidade_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InteresseNovidade_tokenDescadastro_key" ON "InteresseNovidade"("tokenDescadastro");
CREATE UNIQUE INDEX "InteresseNovidade_empresaId_email_key" ON "InteresseNovidade"("empresaId", "email");
CREATE INDEX "InteresseNovidade_empresaId_createdAt_idx" ON "InteresseNovidade"("empresaId", "createdAt");
ALTER TABLE "InteresseNovidade" ADD CONSTRAINT "InteresseNovidade_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
