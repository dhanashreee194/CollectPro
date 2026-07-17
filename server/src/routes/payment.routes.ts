import { Router } from "express";
import { z } from "zod";
import {
  create,
  getAll,
  getById,
  remove,
  update,
} from "../controllers/payment.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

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
router.get("/:id", getById);
router.post("/", validate(createPaymentSchema), create);
router.put("/:id", validate(updatePaymentSchema), update);
router.delete("/:id", remove);

export default router;
