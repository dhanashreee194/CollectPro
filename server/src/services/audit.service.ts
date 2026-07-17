import prisma from "../prisma/client";

export type AuditInput = {
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  userId?: string;
  ipAddress?: string;
};

export async function writeAudit(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        details: input.details,
        userId: input.userId,
        ipAddress: input.ipAddress,
      },
    });
  } catch {
    // Audit must not break primary business flows.
  }
}

export const listAuditLogs = async (query: {
  entity?: string;
  userId?: string;
  page?: string;
  limit?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "20", 10) || 20));
  const skip = (page - 1) * limit;

  const where = {
    ...(query.entity ? { entity: query.entity } : {}),
    ...(query.userId ? { userId: query.userId } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getActivityTimeline = async (limit = 30) => {
  const data = await prisma.auditLog.findMany({
    take: Math.min(100, limit),
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });

  return { success: true, data };
};
