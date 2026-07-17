import { Request, Response, NextFunction } from "express";
import {
  createPayment,
  deletePayment,
  getPaymentById,
  listPayments,
  listPaymentsByMember,
  updatePayment,
} from "../services/payment.service";
import { paramId } from "../utils/params";

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await listPayments(req.query as Record<string, string>);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getByMember = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await listPaymentsByMember(
      paramId(req, "memberId"),
      req.query as Record<string, string>
    );
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getPaymentById(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await createPayment(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await updatePayment(paramId(req), req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await deletePayment(paramId(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
