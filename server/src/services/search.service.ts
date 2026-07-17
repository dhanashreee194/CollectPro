import prisma from "../prisma/client";

export const globalSearch = async (q: string) => {
  const term = q.trim();
  if (!term) {
    return {
      success: true,
      data: { members: [], payments: [], categories: [] },
    };
  }

  const [members, payments, categories] = await Promise.all([
    prisma.member.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { mobile: { contains: term } },
          { category: { name: { contains: term, mode: "insensitive" } } },
        ],
      },
      take: 8,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.payment.findMany({
      where: {
        OR: [
          { referenceNumber: { contains: term, mode: "insensitive" } },
          { member: { name: { contains: term, mode: "insensitive" } } },
          { member: { mobile: { contains: term } } },
        ],
      },
      take: 8,
      include: {
        member: { select: { id: true, name: true, mobile: true } },
      },
      orderBy: { paymentDate: "desc" },
    }),
    prisma.businessCategory.findMany({
      where: { name: { contains: term, mode: "insensitive" } },
      take: 5,
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    success: true,
    data: {
      members: members.map((m) => ({
        id: m.id,
        name: m.name,
        mobile: m.mobile,
        memberType: m.memberType,
        category: m.category,
      })),
      payments: payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        paymentDate: p.paymentDate,
        paymentMode: p.paymentMode,
        referenceNumber: p.referenceNumber,
        member: p.member,
      })),
      categories,
    },
  };
};
