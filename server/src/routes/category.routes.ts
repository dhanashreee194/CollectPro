import { Router } from "express";
import { z } from "zod";
import {
  create,
  getAll,
  getById,
  remove,
  update,
} from "../controllers/category.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";
import { validate } from "../middleware/validate.middleware";

const createCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

const updateCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

const router = Router();

router.use(authenticate);

router.get("/", getAll);
router.get("/:id", getById);
router.post(
  "/",
  requirePermission("categories:manage"),
  validate(createCategorySchema),
  create
);
router.put(
  "/:id",
  requirePermission("categories:manage"),
  validate(updateCategorySchema),
  update
);
router.delete("/:id", requirePermission("categories:manage"), remove);

export default router;
