-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'BDT',
ADD COLUMN     "paymentProvider" TEXT,
ADD COLUMN     "sslTranId" TEXT,
ADD COLUMN     "sslValId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Order_sslTranId_key" ON "Order"("sslTranId");
