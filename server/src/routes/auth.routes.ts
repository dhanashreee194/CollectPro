import { Router } from "express";
import { z } from "zod";
import {
  login,
  me,
  updateMe,
  updatePassword,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

const updateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Valid email is required").optional(),
  avatarUrl: z.string().nullable().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters"),
});

const router = Router();

router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);
router.get("/profile", authenticate, me);
router.put("/profile", authenticate, validate(updateProfileSchema), updateMe);
router.put(
  "/password",
  authenticate,
  validate(changePasswordSchema),
  updatePassword
);

export default router;
