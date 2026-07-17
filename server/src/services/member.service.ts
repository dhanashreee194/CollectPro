import { MemberStatus, MemberType, Prisma } from "@prisma/client";
import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";

const serializePayment = (payment: {
  amount: Prisma.Decimal;
  [key: string]: unknown;
}) => ({
  ...payment,
  amount: Number(payment.amount),
});

const SORTABLE: Record<string, Prisma.MemberOrderByWithRelationInput> = {
  name: { name: "asc" },
  name_desc: { name: "desc" },
  mobile: { mobile: "asc" },
  mobile_desc: { mobile: "desc" },
  joiningDate: { joiningDate: "asc" },
  joiningDate_desc: { joiningDate: "desc" },
  createdAt: { createdAt: "asc" },
  createdAt_desc: { createdAt: "desc" },
  status: { status: "asc" },
  status_desc: { status: "desc" },
  memberType: { memberType: "asc" },
  memberType_desc: { memberType: "desc" },
};

export const listMembers = async (query: {
  search?: string;
  memberType?: string;
  categoryId?: string;
  status?: string;
  page?: string;
  limit?: string;
  sort?: string;
  includeDeleted?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(
    1,
    Math.min(100, parseInt(query.limit || "10", 10) || 10)
  );
  const skip = (page - 1) * limit;
  const orderBy = SORTABLE[query.sort || "createdAt_desc"] ?? {
    createdAt: "desc" as const,
  };

  const where: Prisma.MemberWhereInput = {
    deletedAt: query.includeDeleted === "true" ? { not: null } : null,
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { mobile: { contains: query.search } },
    ];
  }

  if (query.memberType) {
    where.memberType = query.memberType as MemberType;
  }

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  if (query.status) {
    where.status = query.status as MemberStatus;
  }

  const [members, total] = await Promise.all([
    prisma.member.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        payments: {
          select: { paymentDate: true, amount: true },
          orderBy: { paymentDate: "desc" },
          take: 1,
        },
      },
      orderBy,
      skip,
      take: limit,
    }),
    prisma.member.count({ where }),
  ]);

  return {
    success: true,
    data: members.map(({ payments, ...member }) => ({
      ...member,
      lastPaymentDate: payments[0]?.paymentDate ?? null,
      lastPaymentAmount: payments[0] ? Number(payments[0].amount) : null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMemberById = async (id: string) => {
  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  // Soft-deleted members remain readable for restore/history flows.
  const member = await prisma.member.findFirst({
    where: { id },
    include: {
      category: { select: { id: true, name: true, description: true, isActive: true, createdAt: true, updatedAt: true } },
    },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  const [aggregate, payments, paidThisMonth] = await Promise.all([
    prisma.payment.aggregate({
      where: { memberId: id },
      _sum: { amount: true },
    }),
    prisma.payment.findMany({
      where: { memberId: id },
      orderBy: { paymentDate: "desc" },
      take: 100,
    }),
    prisma.payment.findFirst({
      where: { memberId: id, paymentDate: { gte: monthStart } },
      select: { id: true },
    }),
  ]);

  const lastPayment = payments[0] ?? null;
  const totalPaid = Number(aggregate._sum.amount ?? 0);
  const outstandingAmount =
    member.status === "ACTIVE" && !member.deletedAt && !paidThisMonth
      ? lastPayment
        ? Number(lastPayment.amount)
        : 0
      : 0;

  return {
    success: true,
    data: {
      ...member,
      totalPaid,
      outstandingAmount,
      lastPaymentDate: lastPayment?.paymentDate ?? null,
      lastPaymentAmount: lastPayment ? Number(lastPayment.amount) : null,
      payments: payments.map(serializePayment),
    },
  };
};

export const createMember = async (data: {
  name: string;
  mobile: string;
  memberType: MemberType;
  joiningDate?: Date;
  address?: string;
  notes?: string;
  status?: MemberStatus;
  categoryId: string;
}) => {
  const category = await prisma.businessCategory.findUnique({
    where: { id: data.categoryId },
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const existing = await prisma.member.findUnique({
    where: { mobile: data.mobile },
  });

  if (existing) {
    throw new AppError("Member with this mobile number already exists", 409);
  }

  const member = await prisma.member.create({
    data: {
      name: data.name,
      mobile: data.mobile,
      memberType: data.memberType,
      joiningDate: data.joiningDate,
      address: data.address,
      notes: data.notes,
      status: data.status ?? "ACTIVE",
      categoryId: data.categoryId,
    },
    include: { category: true },
  });

  return {
    success: true,
    data: {
      ...member,
      lastPaymentDate: null,
      lastPaymentAmount: null,
    },
  };
};

export const updateMember = async (
  id: string,
  data: {
    name?: string;
    mobile?: string;
    memberType?: MemberType;
    joiningDate?: Date;
    address?: string | null;
    notes?: string | null;
    status?: MemberStatus;
    categoryId?: string;
  }
) => {
  const member = await prisma.member.findFirst({
    where: { id, deletedAt: null },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  if (data.categoryId) {
    const category = await prisma.businessCategory.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }
  }

  if (data.mobile && data.mobile !== member.mobile) {
    const existing = await prisma.member.findUnique({
      where: { mobile: data.mobile },
    });

    if (existing) {
      throw new AppError("Member with this mobile number already exists", 409);
    }
  }

  const updated = await prisma.member.update({
    where: { id },
    data,
    include: {
      category: true,
      payments: {
        select: { paymentDate: true, amount: true },
        orderBy: { paymentDate: "desc" },
        take: 1,
      },
    },
  });

  const { payments, ...rest } = updated;

  return {
    success: true,
    data: {
      ...rest,
      lastPaymentDate: payments[0]?.paymentDate ?? null,
      lastPaymentAmount: payments[0] ? Number(payments[0].amount) : null,
    },
  };
};

export const deleteMember = async (id: string) => {
  const member = await prisma.member.findFirst({
    where: { id, deletedAt: null },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  // Soft delete preserves payment history and supports restore.
  const updated = await prisma.member.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      status: "INACTIVE",
    },
    include: { category: true },
  });

  return {
    success: true,
    message: "Member soft-deleted successfully",
    data: updated,
    softDeleted: true,
  };
};

export const restoreMember = async (id: string) => {
  const member = await prisma.member.findFirst({
    where: { id, deletedAt: { not: null } },
  });

  if (!member) {
    throw new AppError("Deleted member not found", 404);
  }

  const restored = await prisma.member.update({
    where: { id },
    data: {
      deletedAt: null,
      status: "ACTIVE",
    },
    include: { category: true },
  });

  return {
    success: true,
    message: "Member restored successfully",
    data: restored,
  };
};
