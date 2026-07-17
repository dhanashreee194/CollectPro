import { Request, Response, NextFunction } from "express";
import {
  createMember,
  deleteMember,
  getMemberById,
  listMembers,
  restoreMember,
  updateMember,
} from "../services/member.service";
import { paramId } from "../utils/params";
import { writeAudit } from "../services/audit.service";
import { AppError } from "../middleware/error.middleware";
import { hasPermission } from "../utils/permissions";

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = req.query as Record<string, string>;
    if (
      query.includeDeleted === "true" &&
      !hasPermission(req.user!.role, "members:restore")
    ) {
      throw new AppError("You do not have permission to view deleted members", 403);
    }
    const data = await listMembers(query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getMemberById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await createMember(req.body);
    await writeAudit({
      action: "CREATE",
      entity: "Member",
      entityId: data.data.id,
      details: `Created member ${data.data.name}`,
      userId: req.user?.id,
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await updateMember(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await deleteMember(paramId(req));
    await writeAudit({
      action: "SOFT_DELETE",
      entity: "Member",
      entityId: paramId(req),
      details: data.message,
      userId: req.user?.id,
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const restore = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await restoreMember(paramId(req));
    await writeAudit({
      action: "RESTORE",
      entity: "Member",
      entityId: paramId(req),
      details: data.message,
      userId: req.user?.id,
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};
