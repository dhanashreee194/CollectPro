import { Router } from "express";
import {
  getCategoryWise,
  getCharts,
  getCollectionsReport,
  getGuest,
  getMemberWise,
  getOutstanding,
  getSummary,
} from "../controllers/report.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requirePermission } from "../middleware/authorize.middleware";

const router = Router();

router.use(authenticate, requirePermission("reports:read"));

router.get("/summary", getSummary);
router.get("/collections", getCollectionsReport);
router.get("/member-wise", getMemberWise);
router.get("/guest", getGuest);
router.get("/category-wise", getCategoryWise);
router.get("/outstanding", getOutstanding);
router.get("/charts", getCharts);

export default router;
