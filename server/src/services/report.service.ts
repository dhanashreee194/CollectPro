import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfYear(date: Date) {
  return new Date(date.getFullYear(), 0, 1);
}

function getPeriodRange(period: "today" | "month" | "year") {
  const now = new Date();
  let start: Date;

  switch (period) {
    case "today":
      start = startOfDay(now);
      break;
    case "month":
      start = startOfMonth(now);
      break;
    case "year":
      start = startOfYear(now);
      break;
    default:
      throw new AppError("Invalid period. Use today, month, or year", 400);
  }

  return { start, end: now };
}

export const getReportSummary = async () => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const monthStart = startOfMonth(now);

  const [
    totalMembers,
    totalGuests,
    todayAgg,
    monthAgg,
    activeMembers,
    membersWithNoPaymentsEver,
    membersWithNoPaymentThisMonth,
  ] = await Promise.all([
    prisma.member.count({ where: { memberType: "MEMBER" } }),
    prisma.member.count({ where: { memberType: "GUEST" } }),
    prisma.payment.aggregate({
      where: { paymentDate: { gte: todayStart } },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { paymentDate: { gte: monthStart } },
      _sum: { amount: true },
    }),
    prisma.member.findMany({
      where: { status: "ACTIVE" },
      select: { id: true },
    }),
    prisma.member.findMany({
      where: {
        status: "ACTIVE",
        payments: { none: {} },
      },
      select: { id: true },
    }),
    prisma.member.findMany({
      where: {
        status: "ACTIVE",
        payments: {
          none: { paymentDate: { gte: monthStart } },
        },
      },
      select: { id: true },
    }),
  ]);

  const outstandingIds = new Set([
    ...membersWithNoPaymentsEver.map((m) => m.id),
    ...membersWithNoPaymentThisMonth.map((m) => m.id),
  ]);

  return {
    success: true,
    data: {
      totalMembers,
      totalGuests,
      todayCollection: Number(todayAgg._sum.amount ?? 0),
      monthlyCollection: Number(monthAgg._sum.amount ?? 0),
      outstandingMembers: outstandingIds.size,
      outstandingAmount: 0,
      activeMembers: activeMembers.length,
    },
  };
};

export const getCollections = async (period: string) => {
  if (!["today", "month", "year"].includes(period)) {
    throw new AppError("Invalid period. Use today, month, or year", 400);
  }

  const { start, end } = getPeriodRange(period as "today" | "month" | "year");

  const [aggregate, byMode, payments] = await Promise.all([
    prisma.payment.aggregate({
      where: { paymentDate: { gte: start, lte: end } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.groupBy({
      by: ["paymentMode"],
      where: { paymentDate: { gte: start, lte: end } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.findMany({
      where: { paymentDate: { gte: start, lte: end } },
      include: {
        member: {
          select: { id: true, name: true, mobile: true, memberType: true },
        },
      },
      orderBy: { paymentDate: "desc" },
    }),
  ]);

  return {
    success: true,
    data: {
      period,
      totalAmount: Number(aggregate._sum.amount ?? 0),
      totalCount: aggregate._count,
      byPaymentMode: byMode.map((item) => ({
        paymentMode: item.paymentMode,
        amount: Number(item._sum.amount ?? 0),
        count: item._count,
      })),
      payments: payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        paymentDate: p.paymentDate,
        paymentMode: p.paymentMode,
        member: p.member,
      })),
    },
  };
};

export const getMemberWiseReport = async () => {
  const members = await prisma.member.findMany({
    where: { memberType: "MEMBER" },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const data = members.map((member) => {
    const totalPaid = member.payments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );

    return {
      id: member.id,
      name: member.name,
      mobile: member.mobile,
      status: member.status,
      category: member.category,
      paymentCount: member.payments.length,
      totalPaid,
      lastPaymentDate:
        member.payments.length > 0
          ? member.payments.reduce((latest, p) =>
              p.paymentDate > latest ? p.paymentDate : latest,
              member.payments[0].paymentDate
            )
          : null,
    };
  });

  return {
    success: true,
    data,
  };
};

export const getGuestReport = async () => {
  const guests = await prisma.member.findMany({
    where: { memberType: "GUEST" },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true, paymentMode: true },
        orderBy: { paymentDate: "desc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const data = guests.map((guest) => ({
    id: guest.id,
    name: guest.name,
    mobile: guest.mobile,
    status: guest.status,
    category: guest.category,
    joiningDate: guest.joiningDate,
    paymentCount: guest.payments.length,
    totalPaid: guest.payments.reduce((sum, p) => sum + Number(p.amount), 0),
    payments: guest.payments.map((p) => ({
      amount: Number(p.amount),
      paymentDate: p.paymentDate,
      paymentMode: p.paymentMode,
    })),
  }));

  return {
    success: true,
    data,
  };
};

export const getCategoryWiseReport = async () => {
  const categories = await prisma.businessCategory.findMany({
    include: {
      members: {
        include: {
          payments: { select: { amount: true } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const data = categories.map((category) => {
    let totalCollection = 0;
    let paymentCount = 0;

    for (const member of category.members) {
      for (const payment of member.payments) {
        totalCollection += Number(payment.amount);
        paymentCount += 1;
      }
    }

    return {
      id: category.id,
      name: category.name,
      isActive: category.isActive,
      memberCount: category.members.length,
      paymentCount,
      totalCollection,
    };
  });

  return {
    success: true,
    data,
  };
};

export const getOutstandingReport = async () => {
  const monthStart = startOfMonth(new Date());

  const members = await prisma.member.findMany({
    where: {
      status: "ACTIVE",
      payments: {
        none: { paymentDate: { gte: monthStart } },
      },
    },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true },
        orderBy: { paymentDate: "desc" },
        take: 1,
      },
      _count: { select: { payments: true } },
    },
    orderBy: { name: "asc" },
  });

  const data = members.map((member) => ({
    id: member.id,
    name: member.name,
    mobile: member.mobile,
    memberType: member.memberType,
    category: member.category,
    totalPaymentsEver: member._count.payments,
    lastPayment: member.payments[0]
      ? {
          amount: Number(member.payments[0].amount),
          paymentDate: member.payments[0].paymentDate,
        }
      : null,
  }));

  return {
    success: true,
    data,
    count: data.length,
  };
};
