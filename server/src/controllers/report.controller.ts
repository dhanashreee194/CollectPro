import { Request, Response, NextFunction } from "express";
import {
  getCategoryWiseReport,
  getChartData,
  getCollections,
  getGuestReport,
  getMemberWiseReport,
  getOutstandingReport,
  getReportSummary,
} from "../services/report.service";
import type { ReportFilters } from "../utils/report-filters";

function queryFilters(req: Request): ReportFilters {
  return {
    period: typeof req.query.period === "string" ? req.query.period : undefined,
    from: typeof req.query.from === "string" ? req.query.from : undefined,
    to: typeof req.query.to === "string" ? req.query.to : undefined,
    categoryId:
      typeof req.query.categoryId === "string" ? req.query.categoryId : undefined,
    memberType:
      typeof req.query.memberType === "string" ? req.query.memberType : undefined,
    paymentMode:
      typeof req.query.paymentMode === "string"
        ? req.query.paymentMode
        : undefined,
  };
}

export const getSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getReportSummary(queryFilters(req));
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
    const data = await getCollections(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getMemberWise = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getMemberWiseReport(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getGuest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getGuestReport(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getCategoryWise = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getCategoryWiseReport(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getOutstanding = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getOutstandingReport(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getCharts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await getChartData(queryFilters(req));
    res.json(data);
  } catch (error) {
    next(error);
  }
};
