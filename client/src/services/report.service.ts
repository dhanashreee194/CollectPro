import api from "../lib/api";
import type {
  ApiResponse,
  CategoryWiseReportRow,
  CollectionReport,
  GuestReportRow,
  MemberWiseReportRow,
  OutstandingReportRow,
} from "../types";

export type CollectionPeriod =
  | "today"
  | "yesterday"
  | "week"
  | "last30"
  | "month"
  | "year"
  | "custom";

export type ReportFilterParams = {
  period?: CollectionPeriod;
  from?: string;
  to?: string;
  categoryId?: string;
  memberType?: "" | "MEMBER" | "GUEST";
  paymentMode?: "" | "CASH" | "UPI" | "CARD" | "CHEQUE";
};

export type ReportSummaryData = {
  totalMembers: number;
  totalGuests: number;
  todayCollection: number;
  todayCount: number;
  yesterdayCollection: number;
  yesterdayCount: number;
  weeklyCollection: number;
  weeklyCount: number;
  monthlyCollection: number;
  monthlyCount: number;
  yearlyCollection: number;
  yearlyCount: number;
  outstandingMembers: number;
  outstandingMembersOnly: number;
  outstandingGuests: number;
  outstandingAmount: number;
  activeMembers: number;
};

export type ChartData = {
  monthlyTrend: { month: string; amount: number }[];
  memberVsGuest: { name: string; value: number }[];
  memberTypeCounts: { name: string; value: number }[];
  paymentModeDistribution: { name: string; value: number }[];
  categoryDistribution: { name: string; value: number }[];
};

function toParams(filters: ReportFilterParams = {}) {
  const params: Record<string, string> = {};
  if (filters.period) params.period = filters.period;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  if (filters.categoryId) params.categoryId = filters.categoryId;
  if (filters.memberType) params.memberType = filters.memberType;
  if (filters.paymentMode) params.paymentMode = filters.paymentMode;
  return params;
}

export const reportService = {
  getSummary: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<ReportSummaryData>>(
      "/reports/summary",
      { params: toParams(filters) }
    );
    return data.data;
  },

  getCollections: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<CollectionReport>>(
      "/reports/collections",
      { params: toParams(filters) }
    );
    return data.data;
  },

  getMemberWise: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<MemberWiseReportRow[]>>(
      "/reports/member-wise",
      { params: toParams(filters) }
    );
    return data.data;
  },

  getGuest: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<GuestReportRow[]>>(
      "/reports/guest",
      { params: toParams(filters) }
    );
    return data.data;
  },

  getCategoryWise: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<CategoryWiseReportRow[]>>(
      "/reports/category-wise",
      { params: toParams(filters) }
    );
    return data.data;
  },

  getOutstanding: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<
      ApiResponse<OutstandingReportRow[]> & { count: number }
    >("/reports/outstanding", { params: toParams(filters) });
    return { data: data.data, count: data.count };
  },

  getCharts: async (filters: ReportFilterParams = {}) => {
    const { data } = await api.get<ApiResponse<ChartData>>("/reports/charts", {
      params: toParams(filters),
    });
    return data.data;
  },
};
