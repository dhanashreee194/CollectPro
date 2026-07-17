import { Request, Response, NextFunction } from "express";
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
} from "../services/user.service";
import { paramId } from "../utils/params";

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await listUsers(req.query as Record<string, string>));
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await createUser(req.body, req.user?.id));
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await updateUser(paramId(req), req.body, req.user?.id));
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await deleteUser(paramId(req), req.user?.id));
  } catch (error) {
    next(error);
  }
};
