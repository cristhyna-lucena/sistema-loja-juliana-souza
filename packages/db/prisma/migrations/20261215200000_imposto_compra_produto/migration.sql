-- Imposto pago na compra (R$ por unidade, ex.: ICMS-ST + FCP rateado da nota). Só acréscimo.
ALTER TABLE "Produto" ADD COLUMN "custoImpostoCompra" DECIMAL(12,4);
