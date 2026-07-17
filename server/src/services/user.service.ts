import bcrypt from "bcrypt";
import { UserRole } from "@prisma/client";
import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";
import { writeAudit } from "./audit.service";

export const listUsers = async (query: {
  search?: string;
  role?: string;
  page?: string;
  limit?: string;
}) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;

  const where = {
    ...(query.role ? { role: query.role as UserRole } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            { email: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    success: true,
    data: users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const createUser = async (
  data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
  },
  actorId?: string
) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError("Email already in use", 409);

  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashed,
      role: data.role ?? "STAFF",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      isActive: true,
      createdAt: true,
    },
  });

  await writeAudit({
    action: "CREATE",
    entity: "User",
    entityId: user.id,
    details: `Created user ${user.email}`,
    userId: actorId,
  });

  return { success: true, data: user };
};

export const updateUser = async (
  id: string,
  data: {
    name?: string;
    email?: string;
    role?: UserRole;
    isActive?: boolean;
    avatarUrl?: string | null;
    password?: string;
  },
  actorId?: string
) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError("User not found", 404);

  if (data.email && data.email !== user.email) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError("Email already in use", 409);
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      isActive: data.isActive,
      avatarUrl: data.avatarUrl,
      ...(data.password
        ? { password: await bcrypt.hash(data.password, 10) }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  await writeAudit({
    action: "UPDATE",
    entity: "User",
    entityId: id,
    details: `Updated user ${updated.email}`,
    userId: actorId,
  });

  return { success: true, data: updated };
};

export const deleteUser = async (id: string, actorId?: string) => {
  if (id === actorId) throw new AppError("You cannot delete your own account", 400);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError("User not found", 404);

  await prisma.user.update({
    where: { id },
    data: { isActive: false },
  });

  await writeAudit({
    action: "DEACTIVATE",
    entity: "User",
    entityId: id,
    details: `Deactivated user ${user.email}`,
    userId: actorId,
  });

  return { success: true, message: "User deactivated successfully" };
};
