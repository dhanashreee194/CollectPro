import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";
import { hasPermission, type Permission } from "../utils/permissions";

/** Require all listed permissions for the authenticated user. */
export const requirePermission =
  (...permissions: Permission[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    const allowed = permissions.every((permission) =>
      hasPermission(req.user!.role, permission)
    );

    if (!allowed) {
      next(new AppError("You do not have permission for this action", 403));
      return;
    }

    next();
  };
