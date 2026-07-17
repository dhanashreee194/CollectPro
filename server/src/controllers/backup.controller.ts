import { Request, Response, NextFunction } from "express";
import { exportBackup, restoreBackup } from "../services/backup.service";

export const exportData = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    res.json(await exportBackup(req.user?.id));
  } catch (error) {
    next(error);
  }
};

export const restoreData = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    res.json(await restoreBackup(req.body, req.user?.id));
  } catch (error) {
    next(error);
  }
};
