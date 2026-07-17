import { Router } from "express";
import {
  getCategoryWise,
  getCollectionsReport,
  getGuest,
  getMemberWise,
  getOutstanding,
  getSummary,
} from "../controllers/report.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/summary", getSummary);
router.get("/collections", getCollectionsReport);
router.get("/member-wise", getMemberWise);
router.get("/guest", getGuest);
router.get("/category-wise", getCategoryWise);
router.get("/outstanding", getOutstanding);

export default router;
