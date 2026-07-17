import { Request, Response, NextFunction } from "express";
import { globalSearch } from "../services/search.service";

export const search = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const data = await globalSearch(q);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
