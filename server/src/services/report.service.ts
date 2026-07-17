import { Prisma } from "@prisma/client";
import prisma from "../prisma/client";
import {
  buildPaymentWhere,
  resolveDateRange,
  type ReportFilters,
} from "../utils/report-filters";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999
  );
}

async function sumPayments(where: Prisma.PaymentWhereInput) {
  const agg = await prisma.payment.aggregate({
    where,
    _sum: { amount: true },
    _count: true,
  });
  return {
    amount: Number(agg._sum.amount ?? 0),
    count: agg._count,
  };
}

export const getReportSummary = async (filters: ReportFilters = {}) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);
  const monthStart = startOfMonth(now);
  const yearStart = new Date(now.getFullYear(), 0, 1);

  const memberFilter: Prisma.MemberWhereInput = {};
  if (filters.categoryId) memberFilter.categoryId = filters.categoryId;
  if (filters.memberType) {
    memberFilter.memberType = filters.memberType as "MEMBER" | "GUEST";
  }

  const basePayment = (rangeStart: Date, rangeEnd: Date) =>
    buildPaymentWhere(filters, { start: rangeStart, end: rangeEnd });

  const [
    totalMembers,
    totalGuests,
    today,
    yesterday,
    week,
    month,
    year,
    outstandingMembersList,
    activeMembers,
  ] = await Promise.all([
    prisma.member.count({
      where: { memberType: "MEMBER", deletedAt: null, ...memberFilter },
    }),
    prisma.member.count({
      where: { memberType: "GUEST", deletedAt: null, ...memberFilter },
    }),
    sumPayments(basePayment(todayStart, endOfDay(now))),
    sumPayments(basePayment(yesterdayStart, endOfDay(yesterdayStart))),
    sumPayments(basePayment(weekStart, endOfDay(now))),
    sumPayments(basePayment(monthStart, endOfDay(now))),
    sumPayments(basePayment(yearStart, endOfDay(now))),
    prisma.member.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        ...memberFilter,
        payments: {
          none: { paymentDate: { gte: monthStart } },
        },
      },
      select: {
        id: true,
        memberType: true,
        payments: {
          select: { amount: true },
          orderBy: { paymentDate: "desc" },
          take: 1,
        },
      },
    }),
    prisma.member.count({
      where: { status: "ACTIVE", deletedAt: null, ...memberFilter },
    }),
  ]);

  const outstandingAmount = outstandingMembersList.reduce((sum, m) => {
    const last = m.payments[0];
    return sum + (last ? Number(last.amount) : 0);
  }, 0);

  return {
    success: true,
    data: {
      totalMembers,
      totalGuests,
      todayCollection: today.amount,
      todayCount: today.count,
      yesterdayCollection: yesterday.amount,
      yesterdayCount: yesterday.count,
      weeklyCollection: week.amount,
      weeklyCount: week.count,
      monthlyCollection: month.amount,
      monthlyCount: month.count,
      yearlyCollection: year.amount,
      yearlyCount: year.count,
      outstandingMembers: outstandingMembersList.length,
      outstandingMembersOnly: outstandingMembersList.filter(
        (m) => m.memberType === "MEMBER"
      ).length,
      outstandingGuests: outstandingMembersList.filter(
        (m) => m.memberType === "GUEST"
      ).length,
      outstandingAmount,
      activeMembers,
    },
  };
};

export const getCollections = async (filters: ReportFilters) => {
  const range = resolveDateRange(filters);
  const where = buildPaymentWhere(filters, range);

  const [aggregate, byMode, payments] = await Promise.all([
    prisma.payment.aggregate({
      where,
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.groupBy({
      by: ["paymentMode"],
      where,
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.findMany({
      where,
      include: {
        member: {
          select: {
            id: true,
            name: true,
            mobile: true,
            memberType: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { paymentDate: "desc" },
      take: 500,
    }),
  ]);

  return {
    success: true,
    data: {
      period: range.period,
      from: range.start,
      to: range.end,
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
        referenceNumber: p.referenceNumber,
        member: p.member,
      })),
    },
  };
};

export const getMemberWiseReport = async (filters: ReportFilters = {}) => {
  const range = resolveDateRange({
    period: filters.period || "year",
    from: filters.from,
    to: filters.to,
  });

  const members = await prisma.member.findMany({
    where: {
      memberType: "MEMBER",
      deletedAt: null,
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        where: {
          paymentDate: { gte: range.start, lte: range.end },
          ...(filters.paymentMode
            ? { paymentMode: filters.paymentMode as never }
            : {}),
        },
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
          ? member.payments.reduce(
              (latest, p) =>
                p.paymentDate > latest ? p.paymentDate : latest,
              member.payments[0].paymentDate
            )
          : null,
    };
  });

  return { success: true, data };
};

export const getGuestReport = async (filters: ReportFilters = {}) => {
  const range = resolveDateRange({
    period: filters.period || "year",
    from: filters.from,
    to: filters.to,
  });

  const guests = await prisma.member.findMany({
    where: {
      memberType: "GUEST",
      deletedAt: null,
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        where: {
          paymentDate: { gte: range.start, lte: range.end },
          ...(filters.paymentMode
            ? { paymentMode: filters.paymentMode as never }
            : {}),
        },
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

  return { success: true, data };
};

export const getCategoryWiseReport = async (filters: ReportFilters = {}) => {
  const range = resolveDateRange({
    period: filters.period || "year",
    from: filters.from,
    to: filters.to,
  });

  const categories = await prisma.businessCategory.findMany({
    where: filters.categoryId ? { id: filters.categoryId } : undefined,
    include: {
      members: {
        where: {
          deletedAt: null,
          ...(filters.memberType
            ? { memberType: filters.memberType as "MEMBER" | "GUEST" }
            : {}),
        },
        include: {
          payments: {
            where: {
              paymentDate: { gte: range.start, lte: range.end },
              ...(filters.paymentMode
                ? { paymentMode: filters.paymentMode as never }
                : {}),
            },
            select: { amount: true },
          },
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

  return { success: true, data };
};

export const getOutstandingReport = async (filters: ReportFilters = {}) => {
  const monthStart = startOfMonth(new Date());

  const members = await prisma.member.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      ...(filters.memberType
        ? { memberType: filters.memberType as "MEMBER" | "GUEST" }
        : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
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
    outstandingAmount: member.payments[0]
      ? Number(member.payments[0].amount)
      : 0,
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

export const getChartData = async (filters: ReportFilters = {}) => {
  const range = resolveDateRange({
    period: filters.period || "year",
    from: filters.from,
    to: filters.to,
  });
  const where = buildPaymentWhere(filters, range);

  const [payments, membersByType, categories] = await Promise.all([
    prisma.payment.findMany({
      where,
      select: {
        amount: true,
        paymentDate: true,
        paymentMode: true,
        member: {
          select: {
            memberType: true,
            categoryId: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { paymentDate: "asc" },
    }),
    prisma.member.groupBy({
      by: ["memberType"],
      where: { deletedAt: null },
      _count: true,
    }),
    prisma.businessCategory.findMany({
      select: { id: true, name: true },
    }),
  ]);

  const monthMap = new Map<string, number>();
  const modeMap = new Map<string, number>();
  const categoryMap = new Map<string, number>();
  let memberPaid = 0;
  let guestPaid = 0;

  for (const payment of payments) {
    const amount = Number(payment.amount);
    const key = `${payment.paymentDate.getFullYear()}-${String(
      payment.paymentDate.getMonth() + 1
    ).padStart(2, "0")}`;
    monthMap.set(key, (monthMap.get(key) ?? 0) + amount);
    modeMap.set(
      payment.paymentMode,
      (modeMap.get(payment.paymentMode) ?? 0) + amount
    );
    const catName = payment.member.category.name;
    categoryMap.set(catName, (categoryMap.get(catName) ?? 0) + amount);
    if (payment.member.memberType === "MEMBER") memberPaid += amount;
    else guestPaid += amount;
  }

  const monthlyTrend = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({ month, amount }));

  return {
    success: true,
    data: {
      monthlyTrend,
      memberVsGuest: [
        { name: "Members", value: memberPaid },
        { name: "Guests", value: guestPaid },
      ],
      memberTypeCounts: membersByType.map((m) => ({
        name: m.memberType === "MEMBER" ? "Members" : "Guests",
        value: m._count,
      })),
      paymentModeDistribution: Array.from(modeMap.entries()).map(
        ([name, value]) => ({ name, value })
      ),
      categoryDistribution: Array.from(categoryMap.entries()).map(
        ([name, value]) => ({ name, value })
      ),
      categoriesAvailable: categories,
    },
  };
};
