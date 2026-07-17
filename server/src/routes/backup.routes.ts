import { Router } from "express";
import { exportData, restoreData } from "../controllers/backup.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";

const router = Router();
router.use(authenticate, requirePermission("backup:manage"));
router.get("/export", exportData);
router.post("/restore", restoreData);

export default router;
