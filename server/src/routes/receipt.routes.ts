import { Router } from "express";
import { z } from "zod";
import { getReceipt } from "../controllers/receipt.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validateParams } from "../middleware/validate-params.middleware";

const router = Router();
router.use(authenticate);
router.get("/:id", validateParams(z.object({ id: z.string().min(1) })), getReceipt);

export default router;
