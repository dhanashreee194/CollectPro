import { Request, Response } from "express";
import { loginUser } from "../services/auth.service";

export const login = async (req: Request, res: Response) => {
  try {
    const data = await loginUser(req.body);

    res.json(data);
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};
