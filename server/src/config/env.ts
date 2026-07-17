import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";

function required(name: string, fallback?: string) {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const jwtSecret = required(
  "JWT_SECRET",
  isProd ? undefined : "collectpro_dev_secret_change_me"
);

if (isProd && jwtSecret === "collectpro_dev_secret_change_me") {
  throw new Error("JWT_SECRET must be set to a strong value in production");
}

export const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT || 5001),
  databaseUrl: required(
    "DATABASE_URL",
    isProd ? undefined : "postgresql://localhost:5432/collectpro"
  ),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  logLevel: process.env.LOG_LEVEL || "info",
};
