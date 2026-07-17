import { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { AppError } from "./error.middleware";

export const validate =
  (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join(", ");
      next(new AppError(message, 400));
      return;
    }

    req.body = result.data;
    next();
  };
