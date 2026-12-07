-- Frenet: cotação de frete em várias transportadoras. Só acréscimo.
ALTER TABLE "ConfiguracaoEmpresa" ADD COLUMN "frenetAtivo" BOOLEAN NOT NULL DEFAULT false;
