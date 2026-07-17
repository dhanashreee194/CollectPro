import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";
import { writeAudit } from "./audit.service";

const DEFAULTS: Record<string, string> = {
  organizationName: "CollectPro",
  currency: "INR",
  dateFormat: "en-IN",
  themeDefault: "system",
  dashboardWidgets:
    '["stats","charts","recentMembers","recentPayments","alerts"]',
  whatsappReceiptTemplate:
    "CollectPro Receipt\nReceipt: {{receiptNumber}}\nMember: {{memberName}}\nAmount: {{amount}}\nDate: {{paymentDate}}\nMode: {{paymentMode}}\nThank you!",
  emailReceiptTemplate:
    "Dear {{memberName}},\n\nThank you for your payment of {{amount}} on {{paymentDate}}.\nReceipt No: {{receiptNumber}}\nPayment Mode: {{paymentMode}}\n\nRegards,\nCollectPro",
};

export const getSettings = async () => {
  const rows = await prisma.appSetting.findMany();
  const map: Record<string, string> = { ...DEFAULTS };
  for (const row of rows) map[row.key] = row.value;
  return { success: true, data: map };
};

export const updateSettings = async (
  payload: Record<string, string>,
  actorId?: string
) => {
  const entries = Object.entries(payload);
  if (!entries.length) throw new AppError("No settings provided", 400);

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.appSetting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      })
    )
  );

  await writeAudit({
    action: "UPDATE",
    entity: "AppSetting",
    details: `Updated settings: ${entries.map(([k]) => k).join(", ")}`,
    userId: actorId,
  });

  return getSettings();
};
