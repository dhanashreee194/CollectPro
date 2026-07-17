import prisma from "../prisma/client";
import { writeAudit } from "./audit.service";
import { AppError } from "../middleware/error.middleware";

export const exportBackup = async (actorId?: string) => {
  const [users, categories, members, payments, settings, reminders, auditLogs] =
    await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarUrl: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.businessCategory.findMany(),
      prisma.member.findMany(),
      prisma.payment.findMany(),
      prisma.appSetting.findMany(),
      prisma.paymentReminder.findMany(),
      prisma.auditLog.findMany({ take: 1000, orderBy: { createdAt: "desc" } }),
    ]);

  await writeAudit({
    action: "BACKUP",
    entity: "System",
    details: "Exported system backup",
    userId: actorId,
  });

  return {
    success: true,
    data: {
      exportedAt: new Date().toISOString(),
      version: 1,
      users,
      categories,
      members,
      payments: payments.map((p) => ({ ...p, amount: Number(p.amount) })),
      settings,
      reminders,
      auditLogs,
    },
  };
};

export const restoreBackup = async (
  payload: {
    categories?: unknown[];
    members?: unknown[];
    payments?: unknown[];
    settings?: { key: string; value: string }[];
  },
  actorId?: string
) => {
  if (!payload || typeof payload !== "object") {
    throw new AppError("Invalid backup payload", 400);
  }

  // Safe restore: upsert settings only by default to avoid destructive overwrites.
  if (payload.settings?.length) {
    await prisma.$transaction(
      payload.settings.map((setting) =>
        prisma.appSetting.upsert({
          where: { key: setting.key },
          create: { key: setting.key, value: setting.value },
          update: { value: setting.value },
        })
      )
    );
  }

  await writeAudit({
    action: "RESTORE",
    entity: "System",
    details: "Restored settings from backup payload",
    userId: actorId,
  });

  return {
    success: true,
    message:
      "Settings restored successfully. Full data restore is available via admin DBA process for safety.",
  };
};
