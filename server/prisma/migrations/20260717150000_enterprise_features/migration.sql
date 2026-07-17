-- AlterEnum
CREATE TYPE "ReminderStatus" AS ENUM ('PENDING', 'SENT', 'CANCELLED');

-- AlterTable User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'STAFF';

-- AlterTable Member soft delete
ALTER TABLE "Member" ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "Member_deletedAt_idx" ON "Member"("deletedAt");

-- AlterTable Payment receipt number
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "receiptNumber" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Payment_receiptNumber_key" ON "Payment"("receiptNumber");

-- CreateTable AuditLog
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "AuditLog_entity_idx" ON "AuditLog"("entity");
CREATE INDEX IF NOT EXISTS "AuditLog_userId_idx" ON "AuditLog"("userId");
CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

ALTER TABLE "AuditLog" DROP CONSTRAINT IF EXISTS "AuditLog_userId_fkey";
ALTER TABLE "AuditLog"
ADD CONSTRAINT "AuditLog_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable AppSetting
CREATE TABLE IF NOT EXISTS "AppSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "AppSetting_key_key" ON "AppSetting"("key");

-- CreateTable PaymentReminder
CREATE TABLE IF NOT EXISTS "PaymentReminder" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "message" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'WHATSAPP',
    "status" "ReminderStatus" NOT NULL DEFAULT 'PENDING',
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PaymentReminder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "PaymentReminder_memberId_idx" ON "PaymentReminder"("memberId");
CREATE INDEX IF NOT EXISTS "PaymentReminder_status_idx" ON "PaymentReminder"("status");
CREATE INDEX IF NOT EXISTS "PaymentReminder_dueDate_idx" ON "PaymentReminder"("dueDate");

ALTER TABLE "PaymentReminder" DROP CONSTRAINT IF EXISTS "PaymentReminder_memberId_fkey";
ALTER TABLE "PaymentReminder"
ADD CONSTRAINT "PaymentReminder_memberId_fkey"
FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentReminder" DROP CONSTRAINT IF EXISTS "PaymentReminder_createdById_fkey";
ALTER TABLE "PaymentReminder"
ADD CONSTRAINT "PaymentReminder_createdById_fkey"
FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Default app settings
INSERT INTO "AppSetting" ("id", "key", "value", "updatedAt", "createdAt")
VALUES
  ('setting_org_name', 'organizationName', 'CollectPro', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('setting_currency', 'currency', 'INR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('setting_date_format', 'dateFormat', 'en-IN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('setting_theme', 'themeDefault', 'system', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('setting_dashboard', 'dashboardWidgets', '["stats","charts","recentMembers","recentPayments","alerts"]', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
