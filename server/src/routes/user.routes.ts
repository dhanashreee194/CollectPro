import { Router } from "express";
import { z } from "zod";
import { create, getAll, remove, update } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";
import { validate } from "../middleware/validate.middleware";
import { validateParams } from "../middleware/validate-params.middleware";

const idSchema = z.object({ id: z.string().min(1) });

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["ADMIN", "STAFF"]).optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  role: z.enum(["ADMIN", "STAFF"]).optional(),
  isActive: z.boolean().optional(),
  avatarUrl: z.string().nullable().optional(),
});

const router = Router();
router.use(authenticate, requirePermission("users:manage"));
router.get("/", getAll);
router.post("/", validate(createSchema), create);
router.put("/:id", validateParams(idSchema), validate(updateSchema), update);
router.delete("/:id", validateParams(idSchema), remove);

export default router;
