import { Request, Response, NextFunction } from "express";
import { getDashboardSummary } from "../services/dashboard.service";

export const getSummary = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getDashboardSummary();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
