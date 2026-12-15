-- Cupom do site (desconto e/ou brinde) e o registro do cupom no pedido online. Só acréscimo.
-- CreateTable
CREATE TABLE "Cupom" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT,
    "tipoDesconto" TEXT,
    "valorDesconto" DECIMAL(12,2),
    "brindeProdutoId" TEXT,
    "brindeServicoId" TEXT,
    "pedidoMinimo" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "validoDe" DATE,
    "validoAte" DATE,
    "limiteUsos" INTEGER,
    "usosPorCliente" INTEGER NOT NULL DEFAULT 1,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "versao" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cupom_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Cupom_empresaId_codigo_key" ON "Cupom"("empresaId", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Cupom_empresaId_id_key" ON "Cupom"("empresaId", "id");

-- AddForeignKey
ALTER TABLE "Cupom" ADD CONSTRAINT "Cupom_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "PedidoOnline" ADD COLUMN     "cupomId" TEXT,
ADD COLUMN     "cupomCodigo" TEXT,
ADD COLUMN     "desconto" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "brinde" JSONB;

-- AddForeignKey
ALTER TABLE "PedidoOnline" ADD CONSTRAINT "PedidoOnline_empresaId_cupomId_fkey" FOREIGN KEY ("empresaId", "cupomId") REFERENCES "Cupom"("empresaId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- O total do pedido passa a descontar o cupom (pedidos antigos têm desconto 0, a regra continua valendo para eles).
ALTER TABLE "PedidoOnline" DROP CONSTRAINT "PedidoOnline_total_check";
ALTER TABLE "PedidoOnline" ADD CONSTRAINT "PedidoOnline_total_check" CHECK (subtotal > 0 AND frete >= 0 AND desconto >= 0 AND desconto < subtotal AND total = subtotal - desconto + frete);
