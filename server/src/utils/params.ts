import type { Request } from "express";

/** Express 5 types `req.params` values as `string | string[]`. */
export function paramId(req: Request, name = "id"): string {
  const value = req.params[name];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}
