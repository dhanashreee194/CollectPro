import { Request, Response, NextFunction } from "express";
import {
  getCategoryWiseReport,
  getCollections,
  getGuestReport,
  getMemberWiseReport,
  getOutstandingReport,
  getReportSummary,
} from "../services/report.service";

export const getSummary = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getReportSummary();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getCollectionsReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const period = (req.query.period as string) || "month";
    const data = await getCollections(period);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getMemberWise = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getMemberWiseReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getGuest = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getGuestReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getCategoryWise = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getCategoryWiseReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getOutstanding = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getOutstandingReport();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
