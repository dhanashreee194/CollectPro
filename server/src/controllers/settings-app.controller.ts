import { Request, Response, NextFunction } from "express";
import { getSettings, updateSettings } from "../services/settings.service";

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await getSettings());
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await updateSettings(req.body, req.user?.id));
  } catch (error) {
    next(error);
  }
};
