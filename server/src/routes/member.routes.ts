import { Router } from "express";
import { z } from "zod";
import {
  create,
  getAll,
  getById,
  remove,
  restore,
  update,
} from "../controllers/member.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";
import { validate } from "../middleware/validate.middleware";
import { validateParams } from "../middleware/validate-params.middleware";

const idParamsSchema = z.object({
  id: z.string().min(1, "Member id is required"),
});

const mobileSchema = z
  .string()
  .min(10, "Mobile must be at least 10 digits")
  .max(15, "Mobile must be at most 15 characters")
  .regex(/^[0-9+\-\s]+$/, "Mobile contains invalid characters");

const createMemberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: mobileSchema,
  memberType: z.enum(["MEMBER", "GUEST"]),
  joiningDate: z.coerce.date().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: z.string().min(1, "Category is required"),
});

const updateMemberSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  mobile: mobileSchema.optional(),
  memberType: z.enum(["MEMBER", "GUEST"]).optional(),
  joiningDate: z.coerce.date().optional(),
  address: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: z.string().min(1, "Category is required").optional(),
});

const router = Router();

router.use(authenticate);

router.get("/", getAll);
router.get("/:id", validateParams(idParamsSchema), getById);
router.post(
  "/",
  requirePermission("members:write"),
  validate(createMemberSchema),
  create
);
router.put(
  "/:id",
  requirePermission("members:write"),
  validateParams(idParamsSchema),
  validate(updateMemberSchema),
  update
);
router.delete(
  "/:id",
  requirePermission("members:delete"),
  validateParams(idParamsSchema),
  remove
);
router.post(
  "/:id/restore",
  requirePermission("members:restore"),
  validateParams(idParamsSchema),
  restore
);

export default router;
