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
router.post("/", validate(createCategorySchema), create);
router.put("/:id", validate(updateCategorySchema), update);
router.delete("/:id", remove);

export default router;
