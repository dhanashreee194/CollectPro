import { Router } from "express";
import { z } from "zod";
import { login, me } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

const router = Router();

router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);
router.get("/profile", authenticate, me);

export default router;
