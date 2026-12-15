-- Precificação do produto: frete, embalagem, imposto (%) e margem de lucro (%). Só acréscimo.
ALTER TABLE "Produto" ADD COLUMN "custoFrete" DECIMAL(12,4);
ALTER TABLE "Produto" ADD COLUMN "custoEmbalagem" DECIMAL(12,4);
ALTER TABLE "Produto" ADD COLUMN "impostoPercentual" DECIMAL(5,2);
ALTER TABLE "Produto" ADD COLUMN "margemLucroPercentual" DECIMAL(5,2);
