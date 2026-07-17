import { PaymentMode, Prisma } from "@prisma/client";
import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";

const memberSelect = {
  id: true,
  name: true,
  mobile: true,
  category: true,
} as const;

const serializePayment = <T extends { amount: Prisma.Decimal }>(payment: T) => ({
  ...payment,
  amount: Number(payment.amount),
});

export const listPayments = async (query: {
  search?: string;
  memberId?: string;
  paymentMode?: string;
  from?: string;
  to?: string;
  page?: string;
  limit?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;

  const where: Prisma.PaymentWhereInput = {};

  if (query.memberId) {
    where.memberId = query.memberId;
  }

  if (query.paymentMode) {
    where.paymentMode = query.paymentMode as PaymentMode;
  }

  if (query.from || query.to) {
    where.paymentDate = {};
    if (query.from) {
      where.paymentDate.gte = new Date(query.from);
    }
    if (query.to) {
      const toDate = new Date(query.to);
      toDate.setHours(23, 59, 59, 999);
      where.paymentDate.lte = toDate;
    }
  }

  if (query.search) {
    where.member = {
      OR: [
        { name: { contains: query.search, mode: "insensitive" } },
        { mobile: { contains: query.search } },
      ],
    };
  }

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: { member: { select: memberSelect } },
      orderBy: { paymentDate: "desc" },
      skip,
      take: limit,
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    success: true,
    data: payments.map(serializePayment),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getPaymentById = async (id: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { member: { select: memberSelect } },
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  return {
    success: true,
    data: serializePayment(payment),
  };
};

export const listPaymentsByMember = async (
  memberId: string,
  query: { page?: string; limit?: string } = {}
) => {
  const member = await prisma.member.findFirst({
    where: { id: memberId, deletedAt: null },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  return listPayments({
    memberId,
    page: query.page,
    limit: query.limit || "50",
  });
};

export const createPayment = async (data: {
  memberId: string;
  amount: number;
  paymentDate?: Date;
  paymentMode: PaymentMode;
  referenceNumber?: string;
  notes?: string;
}) => {
  const member = await prisma.member.findFirst({
    where: { id: data.memberId, deletedAt: null },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  const payment = await prisma.$transaction(async (tx) => {
    const created = await tx.payment.create({
      data: {
        memberId: data.memberId,
        amount: data.amount,
        paymentDate: data.paymentDate,
        paymentMode: data.paymentMode,
        referenceNumber: data.referenceNumber,
        notes: data.notes,
      },
      include: { member: { select: memberSelect } },
    });

    const receiptNumber = `RCP-${created.createdAt.getFullYear()}${String(
      created.createdAt.getMonth() + 1
    ).padStart(2, "0")}-${created.id.slice(-6).toUpperCase()}`;

    return tx.payment.update({
      where: { id: created.id },
      data: { receiptNumber },
      include: { member: { select: memberSelect } },
    });
  });

  return {
    success: true,
    data: serializePayment(payment),
  };
};

export const updatePayment = async (
  id: string,
  data: {
    memberId?: string;
    amount?: number;
    paymentDate?: Date;
    paymentMode?: PaymentMode;
    referenceNumber?: string | null;
    notes?: string | null;
  }
) => {
  const payment = await prisma.payment.findUnique({ where: { id } });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  if (data.memberId) {
    const member = await prisma.member.findFirst({
      where: { id: data.memberId, deletedAt: null },
    });

    if (!member) {
      throw new AppError("Member not found", 404);
    }
  }

  const updated = await prisma.payment.update({
    where: { id },
    data,
    include: { member: { select: memberSelect } },
  });

  return {
    success: true,
    data: serializePayment(updated),
  };
};

export const deletePayment = async (id: string) => {
  const payment = await prisma.payment.findUnique({ where: { id } });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  await prisma.payment.delete({ where: { id } });

  return {
    success: true,
    message: "Payment deleted successfully",
  };
};
