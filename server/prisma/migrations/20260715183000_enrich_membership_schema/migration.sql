-- CreateEnum
CREATE TYPE "public"."MemberStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "public"."PaymentMode" AS ENUM ('CASH', 'UPI', 'CARD', 'CHEQUE');

-- AlterTable User
ALTER TABLE "public"."User" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable BusinessCategory
ALTER TABLE "public"."BusinessCategory" ADD COLUMN "description" TEXT;
ALTER TABLE "public"."BusinessCategory" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "public"."BusinessCategory" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable Member
ALTER TABLE "public"."Member" ADD COLUMN "joiningDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "public"."Member" ADD COLUMN "address" TEXT;
ALTER TABLE "public"."Member" ADD COLUMN "notes" TEXT;
ALTER TABLE "public"."Member" ADD COLUMN "status" "public"."MemberStatus" NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "public"."Member" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable Payment
ALTER TABLE "public"."Payment" ADD COLUMN "paymentMode" "public"."PaymentMode" NOT NULL DEFAULT 'CASH';
ALTER TABLE "public"."Payment" ADD COLUMN "referenceNumber" TEXT;
ALTER TABLE "public"."Payment" ADD COLUMN "notes" TEXT;
ALTER TABLE "public"."Payment" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Migrate remarks -> notes
UPDATE "public"."Payment" SET "notes" = "remarks" WHERE "remarks" IS NOT NULL;
ALTER TABLE "public"."Payment" DROP COLUMN "remarks";

-- Update Payment FK to cascade on delete
ALTER TABLE "public"."Payment" DROP CONSTRAINT "Payment_memberId_fkey";
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "public"."Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Indexes
CREATE INDEX "Member_name_idx" ON "public"."Member"("name");
CREATE INDEX "Member_memberType_idx" ON "public"."Member"("memberType");
CREATE INDEX "Member_status_idx" ON "public"."Member"("status");
CREATE INDEX "Member_categoryId_idx" ON "public"."Member"("categoryId");
CREATE INDEX "Payment_memberId_idx" ON "public"."Payment"("memberId");
CREATE INDEX "Payment_paymentDate_idx" ON "public"."Payment"("paymentDate");
CREATE INDEX "Payment_paymentMode_idx" ON "public"."Payment"("paymentMode");
