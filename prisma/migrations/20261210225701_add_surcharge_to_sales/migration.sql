-- CreateEnum
CREATE TYPE "SurchargeType" AS ENUM ('PER_PRODUCT', 'PERCENT', 'FIXED');

-- AlterTable
ALTER TABLE "sale" ADD COLUMN     "surchargeType" "SurchargeType",
ADD COLUMN     "surchargeValue" DOUBLE PRECISION;
