import { Router } from "express";
import { z } from "zod";
import {
  create,
  getAll,
  getById,
  remove,
  update,
} from "../controllers/member.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

const createMemberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: z.string().min(1, "Mobile is required"),
  memberType: z.enum(["MEMBER", "GUEST"]),
  joiningDate: z.coerce.date().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: z.string().min(1, "Category is required"),
});

const updateMemberSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  mobile: z.string().min(1, "Mobile is required").optional(),
  memberType: z.enum(["MEMBER", "GUEST"]).optional(),
  joiningDate: z.coerce.date().optional(),
  address: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: z.string().min(1, "Category is required").optional(),
});

const router = Router();

router.use(authenticate);

router.get("/", getAll);
router.get("/:id", getById);
router.post("/", validate(createMemberSchema), create);
router.put("/:id", validate(updateMemberSchema), update);
router.delete("/:id", remove);

export default router;
