"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/server.ts
var import_config = require("dotenv/config");

// src/app.ts
var import_express7 = __toESM(require("express"));
var import_cors = __toESM(require("cors"));

// src/routes/auth.routes.ts
var import_express = require("express");
var import_zod = require("zod");

// src/services/auth.service.ts
var import_bcrypt = __toESM(require("bcrypt"));

// src/prisma/client.ts
var import_client = require("@prisma/client");
var prisma = new import_client.PrismaClient();
var client_default = prisma;

// src/utils/jwt.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"));
var JWT_SECRET = process.env.JWT_SECRET || "collectpro-dev-secret";
var JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
var generateToken = (userId) => {
  return import_jsonwebtoken.default.sign({ userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  });
};
var verifyToken = (token) => {
  return import_jsonwebtoken.default.verify(token, JWT_SECRET);
};

// src/middleware/error.middleware.ts
var AppError = class extends Error {
  statusCode;
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
};
var errorHandler = (err, _req, res, _next) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : "Internal server error";
  if (statusCode === 500) {
    console.error(err);
  }
  res.status(statusCode).json({
    success: false,
    message
  });
};
var notFoundHandler = (_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
};

// src/services/auth.service.ts
var loginUser = async ({
  email,
  password
}) => {
  const user = await client_default.user.findUnique({
    where: { email }
  });
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }
  const valid = await import_bcrypt.default.compare(password, user.password);
  if (!valid) {
    throw new AppError("Invalid credentials", 401);
  }
  const token = generateToken(user.id);
  return {
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};
var getCurrentUser = async (userId) => {
  const user = await client_default.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return {
    success: true,
    user
  };
};

// src/controllers/auth.controller.ts
var login = async (req, res, next) => {
  try {
    const data = await loginUser(req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var me = async (req, res, next) => {
  try {
    const data = await getCurrentUser(req.user.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/middleware/auth.middleware.ts
var authenticate = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }
    const token = header.slice(7);
    const payload = verifyToken(token);
    const user = await client_default.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true }
    });
    if (!user) {
      throw new AppError("User not found", 401);
    }
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(new AppError("Invalid or expired token", 401));
  }
};

// src/middleware/validate.middleware.ts
var validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues.map((i) => i.message).join(", ");
    next(new AppError(message, 400));
    return;
  }
  req.body = result.data;
  next();
};

// src/routes/auth.routes.ts
var loginSchema = import_zod.z.object({
  email: import_zod.z.string().email("Valid email is required"),
  password: import_zod.z.string().min(1, "Password is required")
});
var router = (0, import_express.Router)();
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);
router.get("/profile", authenticate, me);
var auth_routes_default = router;

// src/routes/category.routes.ts
var import_express2 = require("express");
var import_zod2 = require("zod");

// src/services/category.service.ts
var listCategories = async (activeOnly) => {
  const categories = await client_default.businessCategory.findMany({
    where: activeOnly ? { isActive: true } : void 0,
    orderBy: { name: "asc" }
  });
  return {
    success: true,
    data: categories
  };
};
var getCategoryById = async (id) => {
  const category = await client_default.businessCategory.findUnique({
    where: { id }
  });
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  return {
    success: true,
    data: category
  };
};
var createCategory = async (data) => {
  const existing = await client_default.businessCategory.findUnique({
    where: { name: data.name }
  });
  if (existing) {
    throw new AppError("Category with this name already exists", 409);
  }
  const category = await client_default.businessCategory.create({
    data: {
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true
    }
  });
  return {
    success: true,
    data: category
  };
};
var updateCategory = async (id, data) => {
  const category = await client_default.businessCategory.findUnique({
    where: { id }
  });
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  if (data.name && data.name !== category.name) {
    const existing = await client_default.businessCategory.findUnique({
      where: { name: data.name }
    });
    if (existing) {
      throw new AppError("Category with this name already exists", 409);
    }
  }
  const updated = await client_default.businessCategory.update({
    where: { id },
    data
  });
  return {
    success: true,
    data: updated
  };
};
var deleteCategory = async (id) => {
  const category = await client_default.businessCategory.findUnique({
    where: { id },
    include: { _count: { select: { members: true } } }
  });
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  if (category._count.members > 0) {
    throw new AppError(
      "Cannot delete category with existing members",
      400
    );
  }
  await client_default.businessCategory.delete({ where: { id } });
  return {
    success: true,
    message: "Category deleted successfully"
  };
};

// src/utils/params.ts
function paramId(req, name = "id") {
  const value = req.params[name];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

// src/controllers/category.controller.ts
var getAll = async (req, res, next) => {
  try {
    const activeOnly = req.query.active === "true";
    const data = await listCategories(activeOnly);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getById = async (req, res, next) => {
  try {
    const data = await getCategoryById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var create = async (req, res, next) => {
  try {
    const data = await createCategory(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};
var update = async (req, res, next) => {
  try {
    const data = await updateCategory(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var remove = async (req, res, next) => {
  try {
    const data = await deleteCategory(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/routes/category.routes.ts
var createCategorySchema = import_zod2.z.object({
  name: import_zod2.z.string().min(1, "Name is required"),
  description: import_zod2.z.string().optional(),
  isActive: import_zod2.z.boolean().optional()
});
var updateCategorySchema = import_zod2.z.object({
  name: import_zod2.z.string().min(1, "Name is required").optional(),
  description: import_zod2.z.string().optional().nullable(),
  isActive: import_zod2.z.boolean().optional()
});
var router2 = (0, import_express2.Router)();
router2.use(authenticate);
router2.get("/", getAll);
router2.get("/:id", getById);
router2.post("/", validate(createCategorySchema), create);
router2.put("/:id", validate(updateCategorySchema), update);
router2.delete("/:id", remove);
var category_routes_default = router2;

// src/routes/dashboard.routes.ts
var import_express3 = require("express");

// src/services/dashboard.service.ts
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
var getDashboardSummary = async () => {
  const now = /* @__PURE__ */ new Date();
  const todayStart = startOfDay(now);
  const monthStart = startOfMonth(now);
  const [
    totalMembers,
    totalGuests,
    activeMembers,
    outstandingMembers,
    todayAgg,
    monthAgg,
    recentPayments,
    recentMembers
  ] = await Promise.all([
    client_default.member.count({ where: { memberType: "MEMBER" } }),
    client_default.member.count({ where: { memberType: "GUEST" } }),
    client_default.member.count({ where: { status: "ACTIVE" } }),
    client_default.member.count({
      where: {
        status: "ACTIVE",
        payments: {
          none: { paymentDate: { gte: monthStart } }
        }
      }
    }),
    client_default.payment.aggregate({
      where: { paymentDate: { gte: todayStart } },
      _sum: { amount: true },
      _count: true
    }),
    client_default.payment.aggregate({
      where: { paymentDate: { gte: monthStart } },
      _sum: { amount: true },
      _count: true
    }),
    client_default.payment.findMany({
      take: 5,
      orderBy: { paymentDate: "desc" },
      include: {
        member: {
          select: { id: true, name: true, memberType: true }
        }
      }
    }),
    client_default.member.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        category: true
      }
    })
  ]);
  return {
    success: true,
    summary: {
      totalMembers,
      totalGuests,
      activeMembers,
      outstandingMembers,
      todayCollection: Number(todayAgg._sum.amount ?? 0),
      todayPaymentCount: todayAgg._count,
      monthlyCollection: Number(monthAgg._sum.amount ?? 0),
      monthlyPaymentCount: monthAgg._count
    },
    recentPayments: recentPayments.map((payment) => ({
      id: payment.id,
      amount: Number(payment.amount),
      paymentDate: payment.paymentDate,
      paymentMode: payment.paymentMode,
      member: payment.member
    })),
    recentMembers: recentMembers.map((member) => ({
      id: member.id,
      name: member.name,
      mobile: member.mobile,
      memberType: member.memberType,
      joiningDate: member.joiningDate,
      status: member.status,
      category: member.category
    }))
  };
};

// src/controllers/dashboard.controller.ts
var getSummary = async (_req, res, next) => {
  try {
    const data = await getDashboardSummary();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/routes/dashboard.routes.ts
var router3 = (0, import_express3.Router)();
router3.use(authenticate);
router3.get("/summary", getSummary);
var dashboard_routes_default = router3;

// src/routes/member.routes.ts
var import_express4 = require("express");
var import_zod3 = require("zod");

// src/services/member.service.ts
var serializePayment = (payment) => ({
  ...payment,
  amount: Number(payment.amount)
});
var listMembers = async (query) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;
  const where = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { mobile: { contains: query.search } }
    ];
  }
  if (query.memberType) {
    where.memberType = query.memberType;
  }
  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }
  if (query.status) {
    where.status = query.status;
  }
  const [members, total] = await Promise.all([
    client_default.member.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit
    }),
    client_default.member.count({ where })
  ]);
  return {
    success: true,
    data: members,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
var getMemberById = async (id) => {
  const member = await client_default.member.findUnique({
    where: { id },
    include: {
      category: true,
      payments: {
        orderBy: { paymentDate: "desc" },
        take: 10
      }
    }
  });
  if (!member) {
    throw new AppError("Member not found", 404);
  }
  return {
    success: true,
    data: {
      ...member,
      payments: member.payments.map(serializePayment)
    }
  };
};
var createMember = async (data) => {
  const category = await client_default.businessCategory.findUnique({
    where: { id: data.categoryId }
  });
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  const existing = await client_default.member.findUnique({
    where: { mobile: data.mobile }
  });
  if (existing) {
    throw new AppError("Member with this mobile number already exists", 409);
  }
  const member = await client_default.member.create({
    data: {
      name: data.name,
      mobile: data.mobile,
      memberType: data.memberType,
      joiningDate: data.joiningDate,
      address: data.address,
      notes: data.notes,
      status: data.status ?? "ACTIVE",
      categoryId: data.categoryId
    },
    include: { category: true }
  });
  return {
    success: true,
    data: member
  };
};
var updateMember = async (id, data) => {
  const member = await client_default.member.findUnique({ where: { id } });
  if (!member) {
    throw new AppError("Member not found", 404);
  }
  if (data.categoryId) {
    const category = await client_default.businessCategory.findUnique({
      where: { id: data.categoryId }
    });
    if (!category) {
      throw new AppError("Category not found", 404);
    }
  }
  if (data.mobile && data.mobile !== member.mobile) {
    const existing = await client_default.member.findUnique({
      where: { mobile: data.mobile }
    });
    if (existing) {
      throw new AppError("Member with this mobile number already exists", 409);
    }
  }
  const updated = await client_default.member.update({
    where: { id },
    data,
    include: { category: true }
  });
  return {
    success: true,
    data: updated
  };
};
var deleteMember = async (id) => {
  const member = await client_default.member.findUnique({ where: { id } });
  if (!member) {
    throw new AppError("Member not found", 404);
  }
  await client_default.member.delete({ where: { id } });
  return {
    success: true,
    message: "Member deleted successfully"
  };
};

// src/controllers/member.controller.ts
var getAll2 = async (req, res, next) => {
  try {
    const data = await listMembers(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getById2 = async (req, res, next) => {
  try {
    const data = await getMemberById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var create2 = async (req, res, next) => {
  try {
    const data = await createMember(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};
var update2 = async (req, res, next) => {
  try {
    const data = await updateMember(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var remove2 = async (req, res, next) => {
  try {
    const data = await deleteMember(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/routes/member.routes.ts
var createMemberSchema = import_zod3.z.object({
  name: import_zod3.z.string().min(1, "Name is required"),
  mobile: import_zod3.z.string().min(1, "Mobile is required"),
  memberType: import_zod3.z.enum(["MEMBER", "GUEST"]),
  joiningDate: import_zod3.z.coerce.date().optional(),
  address: import_zod3.z.string().optional(),
  notes: import_zod3.z.string().optional(),
  status: import_zod3.z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: import_zod3.z.string().min(1, "Category is required")
});
var updateMemberSchema = import_zod3.z.object({
  name: import_zod3.z.string().min(1, "Name is required").optional(),
  mobile: import_zod3.z.string().min(1, "Mobile is required").optional(),
  memberType: import_zod3.z.enum(["MEMBER", "GUEST"]).optional(),
  joiningDate: import_zod3.z.coerce.date().optional(),
  address: import_zod3.z.string().optional().nullable(),
  notes: import_zod3.z.string().optional().nullable(),
  status: import_zod3.z.enum(["ACTIVE", "INACTIVE"]).optional(),
  categoryId: import_zod3.z.string().min(1, "Category is required").optional()
});
var router4 = (0, import_express4.Router)();
router4.use(authenticate);
router4.get("/", getAll2);
router4.get("/:id", getById2);
router4.post("/", validate(createMemberSchema), create2);
router4.put("/:id", validate(updateMemberSchema), update2);
router4.delete("/:id", remove2);
var member_routes_default = router4;

// src/routes/payment.routes.ts
var import_express5 = require("express");
var import_zod4 = require("zod");

// src/services/payment.service.ts
var memberSelect = {
  id: true,
  name: true,
  mobile: true,
  category: true
};
var serializePayment2 = (payment) => ({
  ...payment,
  amount: Number(payment.amount)
});
var listPayments = async (query) => {
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit || "10", 10) || 10));
  const skip = (page - 1) * limit;
  const where = {};
  if (query.memberId) {
    where.memberId = query.memberId;
  }
  if (query.paymentMode) {
    where.paymentMode = query.paymentMode;
  }
  if (query.from || query.to) {
    where.paymentDate = {};
    if (query.from) {
      where.paymentDate.gte = new Date(query.from);
    }
    if (query.to) {
      const toDate = new Date(query.to);
      toDate.setHours(23, 59, 59, 999);
      where.paymentDate.lte = toDate;
    }
  }
  if (query.search) {
    where.member = {
      OR: [
        { name: { contains: query.search, mode: "insensitive" } },
        { mobile: { contains: query.search } }
      ]
    };
  }
  const [payments, total] = await Promise.all([
    client_default.payment.findMany({
      where,
      include: { member: { select: memberSelect } },
      orderBy: { paymentDate: "desc" },
      skip,
      take: limit
    }),
    client_default.payment.count({ where })
  ]);
  return {
    success: true,
    data: payments.map(serializePayment2),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
var getPaymentById = async (id) => {
  const payment = await client_default.payment.findUnique({
    where: { id },
    include: { member: { select: memberSelect } }
  });
  if (!payment) {
    throw new AppError("Payment not found", 404);
  }
  return {
    success: true,
    data: serializePayment2(payment)
  };
};
var createPayment = async (data) => {
  const member = await client_default.member.findUnique({
    where: { id: data.memberId }
  });
  if (!member) {
    throw new AppError("Member not found", 404);
  }
  const payment = await client_default.payment.create({
    data: {
      memberId: data.memberId,
      amount: data.amount,
      paymentDate: data.paymentDate,
      paymentMode: data.paymentMode,
      referenceNumber: data.referenceNumber,
      notes: data.notes
    },
    include: { member: { select: memberSelect } }
  });
  return {
    success: true,
    data: serializePayment2(payment)
  };
};
var updatePayment = async (id, data) => {
  const payment = await client_default.payment.findUnique({ where: { id } });
  if (!payment) {
    throw new AppError("Payment not found", 404);
  }
  if (data.memberId) {
    const member = await client_default.member.findUnique({
      where: { id: data.memberId }
    });
    if (!member) {
      throw new AppError("Member not found", 404);
    }
  }
  const updated = await client_default.payment.update({
    where: { id },
    data,
    include: { member: { select: memberSelect } }
  });
  return {
    success: true,
    data: serializePayment2(updated)
  };
};
var deletePayment = async (id) => {
  const payment = await client_default.payment.findUnique({ where: { id } });
  if (!payment) {
    throw new AppError("Payment not found", 404);
  }
  await client_default.payment.delete({ where: { id } });
  return {
    success: true,
    message: "Payment deleted successfully"
  };
};

// src/controllers/payment.controller.ts
var getAll3 = async (req, res, next) => {
  try {
    const data = await listPayments(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getById3 = async (req, res, next) => {
  try {
    const data = await getPaymentById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var create3 = async (req, res, next) => {
  try {
    const data = await createPayment(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};
var update3 = async (req, res, next) => {
  try {
    const data = await updatePayment(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var remove3 = async (req, res, next) => {
  try {
    const data = await deletePayment(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/routes/payment.routes.ts
var createPaymentSchema = import_zod4.z.object({
  memberId: import_zod4.z.string().min(1, "Member is required"),
  amount: import_zod4.z.number().positive("Amount must be positive"),
  paymentDate: import_zod4.z.coerce.date().optional(),
  paymentMode: import_zod4.z.enum(["CASH", "UPI", "CARD", "CHEQUE"]),
  referenceNumber: import_zod4.z.string().optional(),
  notes: import_zod4.z.string().optional()
});
var updatePaymentSchema = import_zod4.z.object({
  memberId: import_zod4.z.string().min(1, "Member is required").optional(),
  amount: import_zod4.z.number().positive("Amount must be positive").optional(),
  paymentDate: import_zod4.z.coerce.date().optional(),
  paymentMode: import_zod4.z.enum(["CASH", "UPI", "CARD", "CHEQUE"]).optional(),
  referenceNumber: import_zod4.z.string().optional().nullable(),
  notes: import_zod4.z.string().optional().nullable()
});
var router5 = (0, import_express5.Router)();
router5.use(authenticate);
router5.get("/", getAll3);
router5.get("/:id", getById3);
router5.post("/", validate(createPaymentSchema), create3);
router5.put("/:id", validate(updatePaymentSchema), update3);
router5.delete("/:id", remove3);
var payment_routes_default = router5;

// src/routes/report.routes.ts
var import_express6 = require("express");

// src/services/report.service.ts
function startOfDay2(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function startOfMonth2(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
function startOfYear(date) {
  return new Date(date.getFullYear(), 0, 1);
}
function getPeriodRange(period) {
  const now = /* @__PURE__ */ new Date();
  let start;
  switch (period) {
    case "today":
      start = startOfDay2(now);
      break;
    case "month":
      start = startOfMonth2(now);
      break;
    case "year":
      start = startOfYear(now);
      break;
    default:
      throw new AppError("Invalid period. Use today, month, or year", 400);
  }
  return { start, end: now };
}
var getReportSummary = async () => {
  const now = /* @__PURE__ */ new Date();
  const todayStart = startOfDay2(now);
  const monthStart = startOfMonth2(now);
  const [
    totalMembers,
    totalGuests,
    todayAgg,
    monthAgg,
    activeMembers,
    membersWithNoPaymentsEver,
    membersWithNoPaymentThisMonth
  ] = await Promise.all([
    client_default.member.count({ where: { memberType: "MEMBER" } }),
    client_default.member.count({ where: { memberType: "GUEST" } }),
    client_default.payment.aggregate({
      where: { paymentDate: { gte: todayStart } },
      _sum: { amount: true }
    }),
    client_default.payment.aggregate({
      where: { paymentDate: { gte: monthStart } },
      _sum: { amount: true }
    }),
    client_default.member.findMany({
      where: { status: "ACTIVE" },
      select: { id: true }
    }),
    client_default.member.findMany({
      where: {
        status: "ACTIVE",
        payments: { none: {} }
      },
      select: { id: true }
    }),
    client_default.member.findMany({
      where: {
        status: "ACTIVE",
        payments: {
          none: { paymentDate: { gte: monthStart } }
        }
      },
      select: { id: true }
    })
  ]);
  const outstandingIds = /* @__PURE__ */ new Set([
    ...membersWithNoPaymentsEver.map((m) => m.id),
    ...membersWithNoPaymentThisMonth.map((m) => m.id)
  ]);
  return {
    success: true,
    data: {
      totalMembers,
      totalGuests,
      todayCollection: Number(todayAgg._sum.amount ?? 0),
      monthlyCollection: Number(monthAgg._sum.amount ?? 0),
      outstandingMembers: outstandingIds.size,
      outstandingAmount: 0,
      activeMembers: activeMembers.length
    }
  };
};
var getCollections = async (period) => {
  if (!["today", "month", "year"].includes(period)) {
    throw new AppError("Invalid period. Use today, month, or year", 400);
  }
  const { start, end } = getPeriodRange(period);
  const [aggregate, byMode, payments] = await Promise.all([
    client_default.payment.aggregate({
      where: { paymentDate: { gte: start, lte: end } },
      _sum: { amount: true },
      _count: true
    }),
    client_default.payment.groupBy({
      by: ["paymentMode"],
      where: { paymentDate: { gte: start, lte: end } },
      _sum: { amount: true },
      _count: true
    }),
    client_default.payment.findMany({
      where: { paymentDate: { gte: start, lte: end } },
      include: {
        member: {
          select: { id: true, name: true, mobile: true, memberType: true }
        }
      },
      orderBy: { paymentDate: "desc" }
    })
  ]);
  return {
    success: true,
    data: {
      period,
      totalAmount: Number(aggregate._sum.amount ?? 0),
      totalCount: aggregate._count,
      byPaymentMode: byMode.map((item) => ({
        paymentMode: item.paymentMode,
        amount: Number(item._sum.amount ?? 0),
        count: item._count
      })),
      payments: payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        paymentDate: p.paymentDate,
        paymentMode: p.paymentMode,
        member: p.member
      }))
    }
  };
};
var getMemberWiseReport = async () => {
  const members = await client_default.member.findMany({
    where: { memberType: "MEMBER" },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true }
      }
    },
    orderBy: { name: "asc" }
  });
  const data = members.map((member) => {
    const totalPaid = member.payments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );
    return {
      id: member.id,
      name: member.name,
      mobile: member.mobile,
      status: member.status,
      category: member.category,
      paymentCount: member.payments.length,
      totalPaid,
      lastPaymentDate: member.payments.length > 0 ? member.payments.reduce(
        (latest, p) => p.paymentDate > latest ? p.paymentDate : latest,
        member.payments[0].paymentDate
      ) : null
    };
  });
  return {
    success: true,
    data
  };
};
var getGuestReport = async () => {
  const guests = await client_default.member.findMany({
    where: { memberType: "GUEST" },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true, paymentMode: true },
        orderBy: { paymentDate: "desc" }
      }
    },
    orderBy: { name: "asc" }
  });
  const data = guests.map((guest) => ({
    id: guest.id,
    name: guest.name,
    mobile: guest.mobile,
    status: guest.status,
    category: guest.category,
    joiningDate: guest.joiningDate,
    paymentCount: guest.payments.length,
    totalPaid: guest.payments.reduce((sum, p) => sum + Number(p.amount), 0),
    payments: guest.payments.map((p) => ({
      amount: Number(p.amount),
      paymentDate: p.paymentDate,
      paymentMode: p.paymentMode
    }))
  }));
  return {
    success: true,
    data
  };
};
var getCategoryWiseReport = async () => {
  const categories = await client_default.businessCategory.findMany({
    include: {
      members: {
        include: {
          payments: { select: { amount: true } }
        }
      }
    },
    orderBy: { name: "asc" }
  });
  const data = categories.map((category) => {
    let totalCollection = 0;
    let paymentCount = 0;
    for (const member of category.members) {
      for (const payment of member.payments) {
        totalCollection += Number(payment.amount);
        paymentCount += 1;
      }
    }
    return {
      id: category.id,
      name: category.name,
      isActive: category.isActive,
      memberCount: category.members.length,
      paymentCount,
      totalCollection
    };
  });
  return {
    success: true,
    data
  };
};
var getOutstandingReport = async () => {
  const monthStart = startOfMonth2(/* @__PURE__ */ new Date());
  const members = await client_default.member.findMany({
    where: {
      status: "ACTIVE",
      payments: {
        none: { paymentDate: { gte: monthStart } }
      }
    },
    include: {
      category: { select: { id: true, name: true } },
      payments: {
        select: { amount: true, paymentDate: true },
        orderBy: { paymentDate: "desc" },
        take: 1
      },
      _count: { select: { payments: true } }
    },
    orderBy: { name: "asc" }
  });
  const data = members.map((member) => ({
    id: member.id,
    name: member.name,
    mobile: member.mobile,
    memberType: member.memberType,
    category: member.category,
    totalPaymentsEver: member._count.payments,
    lastPayment: member.payments[0] ? {
      amount: Number(member.payments[0].amount),
      paymentDate: member.payments[0].paymentDate
    } : null
  }));
  return {
    success: true,
    data,
    count: data.length
  };
};

// src/controllers/report.controller.ts
var getSummary2 = async (_req, res, next) => {
  try {
    const data = await getReportSummary();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getCollectionsReport = async (req, res, next) => {
  try {
    const period = req.query.period || "month";
    const data = await getCollections(period);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getMemberWise = async (_req, res, next) => {
  try {
    const data = await getMemberWiseReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getGuest = async (_req, res, next) => {
  try {
    const data = await getGuestReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getCategoryWise = async (_req, res, next) => {
  try {
    const data = await getCategoryWiseReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
var getOutstanding = async (_req, res, next) => {
  try {
    const data = await getOutstandingReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// src/routes/report.routes.ts
var router6 = (0, import_express6.Router)();
router6.use(authenticate);
router6.get("/summary", getSummary2);
router6.get("/collections", getCollectionsReport);
router6.get("/member-wise", getMemberWise);
router6.get("/guest", getGuest);
router6.get("/category-wise", getCategoryWise);
router6.get("/outstanding", getOutstanding);
var report_routes_default = router6;

// src/app.ts
var app = (0, import_express7.default)();
app.use((0, import_cors.default)());
app.use(import_express7.default.json());
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
app.get("/", (_req, res) => {
  res.json({
    app: "CollectPro API",
    status: "Running"
  });
});
app.use("/api/auth", auth_routes_default);
app.use("/api/categories", category_routes_default);
app.use("/api/members", member_routes_default);
app.use("/api/payments", payment_routes_default);
app.use("/api/reports", report_routes_default);
app.use("/api/dashboard", dashboard_routes_default);
app.use(notFoundHandler);
app.use(errorHandler);
var app_default = app;

// src/server.ts
var PORT = Number(process.env.PORT) || 5e3;
console.log("Starting server...");
app_default.listen(PORT, () => {
  console.log(`\u{1F680} Server running on http://localhost:${PORT}`);
});
