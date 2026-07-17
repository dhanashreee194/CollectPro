import { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { AppError } from "./error.middleware";

export const validateParams =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(", ");
      next(new AppError(message, 400));
      return;
    }
    next();
  };

export const validateQuery =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(", ");
      next(new AppError(message, 400));
      return;
    }
    next();
  };
