import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";

import { env } from "./config/env";
import { logger } from "./utils/logger";
import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import memberRoutes from "./routes/member.routes";
import paymentRoutes from "./routes/payment.routes";
import reportRoutes from "./routes/report.routes";
import searchRoutes from "./routes/search.routes";
import userRoutes from "./routes/user.routes";
import auditRoutes from "./routes/audit.routes";
import settingsAppRoutes from "./routes/settings-app.routes";
import backupRoutes from "./routes/backup.routes";
import reminderRoutes from "./routes/reminder.routes";
import receiptRoutes from "./routes/receipt.routes";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware";

const app = express();
const uploadRoot = path.resolve(process.cwd(), env.uploadDir);
if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

app.use(
  cors({
    origin: env.corsOrigin === "*" ? true : env.corsOrigin,
  })
);
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(uploadRoot));

app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      app: "CollectPro API",
      status: "Running",
      env: env.nodeEnv,
    },
  });
});

// Serve the Vite client build when CLIENT_DIST is set, or in production if dist exists.
const clientDistPath = process.env.CLIENT_DIST
  ? path.resolve(process.cwd(), process.env.CLIENT_DIST)
  : path.resolve(process.cwd(), "../client/dist");
const serveClient =
  fs.existsSync(path.join(clientDistPath, "index.html")) &&
  (Boolean(process.env.CLIENT_DIST) || env.isProd);

if (!serveClient) {
  app.get("/", (_req, res) => {
    res.json({
      success: true,
      data: {
        app: "CollectPro API",
        status: "Running",
        env: env.nodeEnv,
      },
    });
  });
}

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/settings", settingsAppRoutes);
app.use("/api/backup", backupRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/receipts", receiptRoutes);

// Optional: serve the Vite production build in production when dist exists.
if (serveClient) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
