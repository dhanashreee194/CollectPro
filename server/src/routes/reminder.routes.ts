import { Router } from "express";
import { z } from "zod";
import {
  create,
  generate,
  getAll,
  updateStatus,
} from "../controllers/reminder.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";
import { validate } from "../middleware/validate.middleware";
import { validateParams } from "../middleware/validate-params.middleware";

const createSchema = z.object({
  memberId: z.string().min(1),
  dueDate: z.coerce.date(),
  message: z.string().min(1),
  channel: z.string().optional(),
});

const statusSchema = z.object({
  status: z.enum(["PENDING", "SENT", "CANCELLED"]),
});

const router = Router();
router.use(authenticate, requirePermission("reminders:manage"));
router.get("/", getAll);
router.post("/", validate(createSchema), create);
router.post("/generate", generate);
router.put(
  "/:id/status",
  validateParams(z.object({ id: z.string().min(1) })),
  validate(statusSchema),
  updateStatus
);

export default router;
