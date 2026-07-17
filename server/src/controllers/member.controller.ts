import { Request, Response, NextFunction } from "express";
import {
  createMember,
  deleteMember,
  getMemberById,
  listMembers,
  updateMember,
} from "../services/member.service";
import { paramId } from "../utils/params";

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await listMembers(req.query as Record<string, string>);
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
    const data = await getMemberById(paramId(req));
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
    const data = await createMember(req.body);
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
    const data = await updateMember(paramId(req), req.body);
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
    const data = await deleteMember(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
