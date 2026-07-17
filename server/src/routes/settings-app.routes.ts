import { Router } from "express";
import { getAll, update } from "../controllers/settings-app.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";

const router = Router();
router.use(authenticate);
router.get("/", getAll);
router.put("/", requirePermission("settings:manage"), update);

export default router;
