import { ReminderStatus } from "@prisma/client";
import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";
import { writeAudit } from "./audit.service";

export const listReminders = async (query: {
  status?: string;
  page?: string;
  limit?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;
  const where = {
    member: { deletedAt: null },
    ...(query.status ? { status: query.status as ReminderStatus } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.paymentReminder.findMany({
      where,
      include: {
        member: {
          select: { id: true, name: true, mobile: true, memberType: true },
        },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { dueDate: "asc" },
      skip,
      take: limit,
    }),
    prisma.paymentReminder.count({ where }),
  ]);

  return {
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const createReminder = async (
  data: {
    memberId: string;
    dueDate: Date;
    message: string;
    channel?: string;
  },
  actorId?: string
) => {
  const member = await prisma.member.findFirst({
    where: { id: data.memberId, deletedAt: null },
  });
  if (!member) throw new AppError("Member not found", 404);

  const reminder = await prisma.paymentReminder.create({
    data: {
      memberId: data.memberId,
      dueDate: data.dueDate,
      message: data.message,
      channel: data.channel || "WHATSAPP",
      createdById: actorId,
    },
    include: {
      member: { select: { id: true, name: true, mobile: true } },
    },
  });

  await writeAudit({
    action: "CREATE",
    entity: "PaymentReminder",
    entityId: reminder.id,
    details: `Reminder for ${member.name}`,
    userId: actorId,
  });

  return { success: true, data: reminder };
};

export const updateReminderStatus = async (
  id: string,
  status: ReminderStatus,
  actorId?: string
) => {
  const reminder = await prisma.paymentReminder.findUnique({ where: { id } });
  if (!reminder) throw new AppError("Reminder not found", 404);

  const updated = await prisma.paymentReminder.update({
    where: { id },
    data: { status },
    include: {
      member: { select: { id: true, name: true, mobile: true } },
    },
  });

  await writeAudit({
    action: "UPDATE",
    entity: "PaymentReminder",
    entityId: id,
    details: `Status -> ${status}`,
    userId: actorId,
  });

  return { success: true, data: updated };
};

export const generateDueReminders = async (actorId?: string) => {
  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  const outstanding = await prisma.member.findMany({
    where: {
      deletedAt: null,
      status: "ACTIVE",
      payments: { none: { paymentDate: { gte: monthStart } } },
      // Avoid duplicate PENDING reminders for the same billing period.
      reminders: {
        none: {
          status: "PENDING",
          createdAt: { gte: monthStart },
        },
      },
    },
    select: { id: true, name: true, mobile: true },
  });

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 3);

  const created = outstanding.length
    ? await prisma.$transaction(
        outstanding.map((member) =>
          prisma.paymentReminder.create({
            data: {
              memberId: member.id,
              dueDate,
              message: `Dear ${member.name}, your membership payment for this month is pending. Please pay at the earliest.`,
              channel: "WHATSAPP",
              createdById: actorId,
            },
          })
        )
      )
    : [];

  await writeAudit({
    action: "GENERATE",
    entity: "PaymentReminder",
    details: `Generated ${created.length} reminders`,
    userId: actorId,
  });

  return {
    success: true,
    message: `Generated ${created.length} reminders`,
    data: { count: created.length },
    count: created.length,
  };
};
