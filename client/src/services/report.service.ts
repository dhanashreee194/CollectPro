import api from "../lib/api";
import type {
  ApiResponse,
  CategoryWiseReportRow,
  CollectionReport,
  DashboardSummary,
  GuestReportRow,
  MemberWiseReportRow,
  OutstandingReportRow,
} from "../types";

export type CollectionPeriod = "today" | "month" | "year";

export const reportService = {
  getSummary: async () => {
    const { data } = await api.get<ApiResponse<DashboardSummary>>("/reports/summary");
    return data.data;
  },

  getCollections: async (period: CollectionPeriod = "month") => {
    const { data } = await api.get<ApiResponse<CollectionReport>>("/reports/collections", {
      params: { period },
    });
    return data.data;
  },

  getMemberWise: async () => {
    const { data } = await api.get<ApiResponse<MemberWiseReportRow[]>>(
      "/reports/member-wise"
    );
    return data.data;
  },

  getGuest: async () => {
    const { data } = await api.get<ApiResponse<GuestReportRow[]>>("/reports/guest");
    return data.data;
  },

  getCategoryWise: async () => {
    const { data } = await api.get<ApiResponse<CategoryWiseReportRow[]>>(
      "/reports/category-wise"
    );
    return data.data;
  },

  getOutstanding: async () => {
    const { data } = await api.get<
      ApiResponse<OutstandingReportRow[]> & { count: number }
    >("/reports/outstanding");
    return { data: data.data, count: data.count };
  },
};
