import fs from "fs";
import path from "path";
import { env } from "../config/env";

const logsDir = path.resolve(process.cwd(), "logs");

function ensureLogsDir() {
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
}

function write(file: string, line: string) {
  try {
    ensureLogsDir();
    fs.appendFileSync(path.join(logsDir, file), `${line}\n`, "utf8");
  } catch {
    // Avoid crashing request path if disk write fails.
  }
}

function stamp(level: string, message: string, meta?: unknown) {
  const payload = meta === undefined ? "" : ` ${JSON.stringify(meta)}`;
  return `${new Date().toISOString()} [${level}] ${message}${payload}`;
}

export const logger = {
  info(message: string, meta?: unknown) {
    const line = stamp("INFO", message, meta);
    if (env.logLevel !== "error") console.log(line);
    write("app.log", line);
  },
  warn(message: string, meta?: unknown) {
    const line = stamp("WARN", message, meta);
    console.warn(line);
    write("app.log", line);
  },
  error(message: string, meta?: unknown) {
    const line = stamp("ERROR", message, meta);
    console.error(line);
    write("error.log", line);
    write("app.log", line);
  },
};
