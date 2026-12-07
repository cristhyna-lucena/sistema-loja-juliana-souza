-- Pagamento combinado com a loja e entregas sem Correios. Mudança só de acréscimo.
ALTER TABLE "ConfiguracaoEmpresa" ADD COLUMN "retiradaAtiva" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "entregaCombinarAtiva" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "pagamentoManualAtivo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "pagamentoManualFormas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "instrucoesPagamento" TEXT;
ALTER TABLE "PedidoOnline" ADD COLUMN "formaPagamento" TEXT;
