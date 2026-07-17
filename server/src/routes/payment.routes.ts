import { Router } from "express";
import { z } from "zod";
import {
  create,
  getAll,
  getById,
  getByMember,
  remove,
  update,
} from "../controllers/payment.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";
import { validate } from "../middleware/validate.middleware";
import { validateParams } from "../middleware/validate-params.middleware";

const idParamsSchema = z.object({
  id: z.string().min(1, "Payment id is required"),
});

const memberIdParamsSchema = z.object({
  memberId: z.string().min(1, "Member id is required"),
});

const createPaymentSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  amount: z.number().positive("Amount must be positive"),
  paymentDate: z.coerce.date().optional(),
  paymentMode: z.enum(["CASH", "UPI", "CARD", "CHEQUE"]),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

const updatePaymentSchema = z.object({
  memberId: z.string().min(1, "Member is required").optional(),
  amount: z.number().positive("Amount must be positive").optional(),
  paymentDate: z.coerce.date().optional(),
  paymentMode: z.enum(["CASH", "UPI", "CARD", "CHEQUE"]).optional(),
  referenceNumber: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const router = Router();

router.use(authenticate);

router.get("/", getAll);
router.get(
  "/member/:memberId",
  validateParams(memberIdParamsSchema),
  getByMember
);
router.get("/:id", validateParams(idParamsSchema), getById);
router.post(
  "/",
  requirePermission("payments:write"),
  validate(createPaymentSchema),
  create
);
router.put(
  "/:id",
  requirePermission("payments:write"),
  validateParams(idParamsSchema),
  validate(updatePaymentSchema),
  update
);
router.delete(
  "/:id",
  requirePermission("payments:write"),
  validateParams(idParamsSchema),
  remove
);

export default router;
