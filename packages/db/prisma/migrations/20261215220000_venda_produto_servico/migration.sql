-- Venda com produto e serviço: serviço vendido ligado à venda e desconto por item. Só acréscimo.
-- AlterTable
ALTER TABLE "VendaItem" ADD COLUMN     "desconto" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Voucher" ADD COLUMN     "vendaId" TEXT;

-- CreateIndex
CREATE INDEX "Voucher_empresaId_vendaId_idx" ON "Voucher"("empresaId", "vendaId");

-- AddForeignKey
ALTER TABLE "Voucher" ADD CONSTRAINT "Voucher_empresaId_vendaId_fkey" FOREIGN KEY ("empresaId", "vendaId") REFERENCES "Venda"("empresaId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

