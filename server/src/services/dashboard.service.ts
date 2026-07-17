import prisma from "../prisma/client";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export const getDashboardSummary = async () => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const monthStart = startOfMonth(now);

  const [
    totalMembers,
    totalGuests,
    activeMembers,
    outstandingMembersList,
    todayAgg,
    monthAgg,
    recentPayments,
    recentMembers,
  ] = await Promise.all([
    prisma.member.count({ where: { memberType: "MEMBER", deletedAt: null } }),
    prisma.member.count({ where: { memberType: "GUEST", deletedAt: null } }),
    prisma.member.count({ where: { status: "ACTIVE", deletedAt: null } }),
    prisma.member.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        payments: {
          none: { paymentDate: { gte: monthStart } },
        },
      },
      select: {
        id: true,
        payments: {
          select: { amount: true },
          orderBy: { paymentDate: "desc" },
          take: 1,
        },
      },
    }),
    prisma.payment.aggregate({
      where: { paymentDate: { gte: todayStart } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: { paymentDate: { gte: monthStart } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.findMany({
      take: 5,
      orderBy: { paymentDate: "desc" },
      include: {
        member: {
          select: { id: true, name: true, memberType: true },
        },
      },
    }),
    prisma.member.findMany({
      where: { deletedAt: null },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
      },
    }),
  ]);

  const outstandingAmount = outstandingMembersList.reduce((sum, member) => {
    const last = member.payments[0];
    return sum + (last ? Number(last.amount) : 0);
  }, 0);

  return {
    success: true,
    summary: {
      totalMembers,
      totalGuests,
      activeMembers,
      outstandingMembers: outstandingMembersList.length,
      outstandingAmount,
      todayCollection: Number(todayAgg._sum.amount ?? 0),
      todayPaymentCount: todayAgg._count,
      monthlyCollection: Number(monthAgg._sum.amount ?? 0),
      monthlyPaymentCount: monthAgg._count,
    },
    recentPayments: recentPayments.map((payment) => ({
      id: payment.id,
      amount: Number(payment.amount),
      paymentDate: payment.paymentDate,
      paymentMode: payment.paymentMode,
      member: payment.member,
    })),
    recentMembers: recentMembers.map((member) => ({
      id: member.id,
      name: member.name,
      mobile: member.mobile,
      memberType: member.memberType,
      joiningDate: member.joiningDate,
      status: member.status,
      category: member.category,
      createdAt: member.createdAt,
    })),
  };
};
