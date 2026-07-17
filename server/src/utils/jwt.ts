import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type JwtPayload = {
  userId: string;
};

export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): JwtPayload => {
  const payload = jwt.verify(token, env.jwtSecret);
  if (typeof payload === "string" || !payload || typeof payload !== "object") {
    throw new Error("Invalid token payload");
  }
  const userId = (payload as JwtPayload).userId;
  if (!userId || typeof userId !== "string") {
    throw new Error("Invalid token payload");
  }
  return { userId };
};
