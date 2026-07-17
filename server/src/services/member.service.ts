import { MemberStatus, MemberType, Prisma } from "@prisma/client";
import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";

const serializePayment = (payment: { amount: Prisma.Decimal; [key: string]: unknown }) => ({
  ...payment,
  amount: Number(payment.amount),
});

export const listMembers = async (query: {
  search?: string;
  memberType?: string;
  categoryId?: string;
  status?: string;
  page?: string;
  limit?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;

  const where: Prisma.MemberWhereInput = {};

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
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.member.count({ where }),
  ]);

  return {
    success: true,
    data: members,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMemberById = async (id: string) => {
  const member = await prisma.member.findUnique({
    where: { id },
    include: {
      category: true,
      payments: {
        orderBy: { paymentDate: "desc" },
        take: 10,
      },
    },
  });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  return {
    success: true,
    data: {
      ...member,
      payments: member.payments.map(serializePayment),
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
    data: member,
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
  const member = await prisma.member.findUnique({ where: { id } });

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
    include: { category: true },
  });

  return {
    success: true,
    data: updated,
  };
};

export const deleteMember = async (id: string) => {
  const member = await prisma.member.findUnique({ where: { id } });

  if (!member) {
    throw new AppError("Member not found", 404);
  }

  await prisma.member.delete({ where: { id } });

  return {
    success: true,
    message: "Member deleted successfully",
  };
};
