-- AlterTable: Agregar updatedAt a User (con valor por defecto)
ALTER TABLE "User" ADD COLUMN "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;

-- Actualizar registros existentes
UPDATE "User" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;

-- Hacer la columna NOT NULL
ALTER TABLE "User" ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "User" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable: Agregar updatedAt a Wallet
ALTER TABLE "Wallet" ADD COLUMN "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
UPDATE "Wallet" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;
ALTER TABLE "Wallet" ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "Wallet" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- Agregar columnas faltantes a Wallet
ALTER TABLE "Wallet" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "Wallet" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;

-- Crear tabla CryptoPrice si no existe
CREATE TABLE IF NOT EXISTS "CryptoPrice" (
    "id" SERIAL NOT NULL,
    "symbol" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CryptoPrice_pkey" PRIMARY KEY ("id")
);

-- Crear índice único para CryptoPrice
CREATE UNIQUE INDEX IF NOT EXISTS "CryptoPrice_symbol_key" ON "CryptoPrice"("symbol");