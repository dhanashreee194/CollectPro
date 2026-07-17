import { MemberType, PaymentMode, Prisma } from "@prisma/client";
import { AppError } from "../middleware/error.middleware";

export type ReportPeriod =
  | "today"
  | "yesterday"
  | "week"
  | "last30"
  | "month"
  | "year"
  | "custom";

export type ReportFilters = {
  period?: string;
  from?: string;
  to?: string;
  categoryId?: string;
  memberType?: string;
  paymentMode?: string;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function endOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999
  );
}

export function resolveDateRange(filters: ReportFilters): {
  start: Date;
  end: Date;
  period: ReportPeriod;
} {
  const now = new Date();
  const todayStart = startOfDay(now);
  const period = (filters.period || "month") as ReportPeriod;

  if (filters.from || filters.to || period === "custom") {
    if (!filters.from || !filters.to) {
      throw new AppError("Custom range requires from and to dates", 400);
    }
    const start = startOfDay(new Date(filters.from));
    const end = endOfDay(new Date(filters.to));
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new AppError("Invalid custom date range", 400);
    }
    if (start > end) {
      throw new AppError("from date must be before to date", 400);
    }
    return { start, end, period: "custom" };
  }

  switch (period) {
    case "today":
      return { start: todayStart, end: endOfDay(now), period };
    case "yesterday": {
      const y = new Date(todayStart);
      y.setDate(y.getDate() - 1);
      return { start: y, end: endOfDay(y), period };
    }
    case "week": {
      const start = new Date(todayStart);
      start.setDate(start.getDate() - 6);
      return { start, end: endOfDay(now), period };
    }
    case "last30": {
      const start = new Date(todayStart);
      start.setDate(start.getDate() - 29);
      return { start, end: endOfDay(now), period };
    }
    case "month":
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: endOfDay(now),
        period,
      };
    case "year":
      return {
        start: new Date(now.getFullYear(), 0, 1),
        end: endOfDay(now),
        period,
      };
    default:
      throw new AppError(
        "Invalid period. Use today, yesterday, week, last30, month, year, or custom",
        400
      );
  }
}

export function buildPaymentWhere(
  filters: ReportFilters,
  range: { start: Date; end: Date }
): Prisma.PaymentWhereInput {
  const where: Prisma.PaymentWhereInput = {
    paymentDate: { gte: range.start, lte: range.end },
  };

  if (filters.paymentMode) {
    where.paymentMode = filters.paymentMode as PaymentMode;
  }

  const memberWhere: Prisma.MemberWhereInput = {};
  if (filters.categoryId) memberWhere.categoryId = filters.categoryId;
  if (filters.memberType) {
    memberWhere.memberType = filters.memberType as MemberType;
  }

  if (Object.keys(memberWhere).length > 0) {
    where.member = memberWhere;
  }

  return where;
}
