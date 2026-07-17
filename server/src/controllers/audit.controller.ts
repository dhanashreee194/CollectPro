import { Request, Response, NextFunction } from "express";
import { getActivityTimeline, listAuditLogs } from "../services/audit.service";

export const getLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await listAuditLogs(req.query as Record<string, string>));
  } catch (error) {
    next(error);
  }
};

export const getTimeline = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const limit = Number(req.query.limit || 30);
    res.json(await getActivityTimeline(limit));
  } catch (error) {
    next(error);
  }
};
