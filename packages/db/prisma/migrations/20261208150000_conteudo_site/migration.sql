-- Conteúdo do site editável no painel (textos e imagens das partes fixas). Só acréscimo.
CREATE TABLE "ConteudoSite" (
    "empresaId" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "versao" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "ConteudoSite_pkey" PRIMARY KEY ("empresaId")
);
CREATE TABLE "ImagemSite" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "largura" INTEGER NOT NULL,
    "altura" INTEGER NOT NULL,
    "bytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ImagemSite_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ImagemSite_chave_key" ON "ImagemSite"("chave");
CREATE INDEX "ImagemSite_empresaId_createdAt_idx" ON "ImagemSite"("empresaId", "createdAt");
ALTER TABLE "ConteudoSite" ADD CONSTRAINT "ConteudoSite_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ImagemSite" ADD CONSTRAINT "ImagemSite_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
