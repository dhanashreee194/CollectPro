import { Request, Response, NextFunction } from "express";
import {
  createReminder,
  generateDueReminders,
  listReminders,
  updateReminderStatus,
} from "../services/reminder.service";
import { paramId } from "../utils/params";

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await listReminders(req.query as Record<string, string>));
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await createReminder(req.body, req.user?.id));
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    res.json(
      await updateReminderStatus(paramId(req), req.body.status, req.user?.id)
    );
  } catch (error) {
    next(error);
  }
};

export const generate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await generateDueReminders(req.user?.id);
    res.status(data.count > 0 ? 201 : 200).json(data);
  } catch (error) {
    next(error);
  }
};
