import { useQuery } from "@tanstack/react-query";
import {
  reportService,
  type ReportFilterParams,
} from "../services/report.service";

export const reportKeys = {
  all: ["reports"] as const,
  summary: (filters: ReportFilterParams) =>
    [...reportKeys.all, "summary", filters] as const,
  collections: (filters: ReportFilterParams) =>
    [...reportKeys.all, "collections", filters] as const,
  memberWise: (filters: ReportFilterParams) =>
    [...reportKeys.all, "member-wise", filters] as const,
  guest: (filters: ReportFilterParams) =>
    [...reportKeys.all, "guest", filters] as const,
  categoryWise: (filters: ReportFilterParams) =>
    [...reportKeys.all, "category-wise", filters] as const,
  outstanding: (filters: ReportFilterParams) =>
    [...reportKeys.all, "outstanding", filters] as const,
  charts: (filters: ReportFilterParams) =>
    [...reportKeys.all, "charts", filters] as const,
};

export function useReportSummary(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.summary(filters),
    queryFn: () => reportService.getSummary(filters),
  });
}

export function useCollectionsReport(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.collections(filters),
    queryFn: () => reportService.getCollections(filters),
  });
}

export function useMemberWiseReport(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.memberWise(filters),
    queryFn: () => reportService.getMemberWise(filters),
  });
}

export function useGuestReport(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.guest(filters),
    queryFn: () => reportService.getGuest(filters),
  });
}

export function useCategoryWiseReport(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.categoryWise(filters),
    queryFn: () => reportService.getCategoryWise(filters),
  });
}

export function useOutstandingReport(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.outstanding(filters),
    queryFn: () => reportService.getOutstanding(filters),
  });
}

export function useReportCharts(filters: ReportFilterParams = {}) {
  return useQuery({
    queryKey: reportKeys.charts(filters),
    queryFn: () => reportService.getCharts(filters),
  });
}
