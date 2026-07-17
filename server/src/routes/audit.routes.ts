import { Router } from "express";
import { getLogs, getTimeline } from "../controllers/audit.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";

const router = Router();
router.use(authenticate, requirePermission("audit:read"));
router.get("/", getLogs);
router.get("/timeline", getTimeline);

export default router;
