import { Request, Response, NextFunction } from "express";
import {
  changePassword,
  getCurrentUser,
  loginUser,
  updateProfile,
} from "../services/auth.service";

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await loginUser(req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await getCurrentUser(req.user!.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await updateProfile(req.user!.id, req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await changePassword(req.user!.id, req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
