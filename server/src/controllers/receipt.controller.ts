import { Request, Response, NextFunction } from "express";
import { getPaymentReceipt } from "../services/receipt.service";
import { paramId } from "../utils/params";

export const getReceipt = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    res.json(await getPaymentReceipt(paramId(req)));
  } catch (error) {
    next(error);
  }
};
