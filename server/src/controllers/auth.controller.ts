import { Request, Response, NextFunction } from "express";
import { getCurrentUser, loginUser } from "../services/auth.service";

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
