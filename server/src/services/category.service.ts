import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";

export const listCategories = async (activeOnly?: boolean) => {
  const categories = await prisma.businessCategory.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    orderBy: { name: "asc" },
  });

  return {
    success: true,
    data: categories,
  };
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.businessCategory.findUnique({
    where: { id },
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return {
    success: true,
    data: category,
  };
};

export const createCategory = async (data: {
  name: string;
  description?: string;
  isActive?: boolean;
}) => {
  const existing = await prisma.businessCategory.findUnique({
    where: { name: data.name },
  });

  if (existing) {
    throw new AppError("Category with this name already exists", 409);
  }

  const category = await prisma.businessCategory.create({
    data: {
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true,
    },
  });

  return {
    success: true,
    data: category,
  };
};

export const updateCategory = async (
  id: string,
  data: {
    name?: string;
    description?: string | null;
    isActive?: boolean;
  }
) => {
  const category = await prisma.businessCategory.findUnique({
    where: { id },
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (data.name && data.name !== category.name) {
    const existing = await prisma.businessCategory.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new AppError("Category with this name already exists", 409);
    }
  }

  const updated = await prisma.businessCategory.update({
    where: { id },
    data,
  });

  return {
    success: true,
    data: updated,
  };
};

export const deleteCategory = async (id: string) => {
  const category = await prisma.businessCategory.findUnique({
    where: { id },
    include: {
      _count: { select: { members: { where: { deletedAt: null } } } },
    },
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (category._count.members > 0) {
    throw new AppError(
      "Cannot delete category with existing members",
      400
    );
  }

  await prisma.businessCategory.delete({ where: { id } });

  return {
    success: true,
    message: "Category deleted successfully",
  };
};
