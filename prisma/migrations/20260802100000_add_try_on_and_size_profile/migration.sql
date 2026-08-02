-- CreateTable
CREATE TABLE "TryOnLook" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "size" TEXT,
    "color" TEXT,
    "personImageUrl" TEXT NOT NULL,
    "garmentImageUrl" TEXT NOT NULL,
    "resultImageUrl" TEXT NOT NULL,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TryOnLook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SizeProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "heightCm" INTEGER,
    "weightKg" INTEGER,
    "chestCm" INTEGER,
    "waistCm" INTEGER,
    "preferredFit" TEXT NOT NULL DEFAULT 'regular',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SizeProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TryOnLook_userId_idx" ON "TryOnLook"("userId");

-- CreateIndex
CREATE INDEX "TryOnLook_productId_idx" ON "TryOnLook"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "SizeProfile_userId_key" ON "SizeProfile"("userId");

-- AddForeignKey
ALTER TABLE "TryOnLook" ADD CONSTRAINT "TryOnLook_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TryOnLook" ADD CONSTRAINT "TryOnLook_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SizeProfile" ADD CONSTRAINT "SizeProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
