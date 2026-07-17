import { Request, Response, NextFunction } from "express";
import {
  createCategory,
  deleteCategory,
  getCategoryById,
  listCategories,
  updateCategory,
} from "../services/category.service";
import { paramId } from "../utils/params";

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const activeOnly = req.query.active === "true";
    const data = await listCategories(activeOnly);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getCategoryById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await createCategory(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await updateCategory(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await deleteCategory(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
