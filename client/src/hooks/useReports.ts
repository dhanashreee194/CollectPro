import { useQuery } from "@tanstack/react-query";
import { reportService, type CollectionPeriod } from "../services/report.service";

export const reportKeys = {
  all: ["reports"] as const,
  summary: () => [...reportKeys.all, "summary"] as const,
  collections: (period: CollectionPeriod) =>
    [...reportKeys.all, "collections", period] as const,
  memberWise: () => [...reportKeys.all, "member-wise"] as const,
  guest: () => [...reportKeys.all, "guest"] as const,
  categoryWise: () => [...reportKeys.all, "category-wise"] as const,
  outstanding: () => [...reportKeys.all, "outstanding"] as const,
};

export function useReportSummary() {
  return useQuery({
    queryKey: reportKeys.summary(),
    queryFn: () => reportService.getSummary(),
  });
}

export function useCollectionsReport(period: CollectionPeriod = "month") {
  return useQuery({
    queryKey: reportKeys.collections(period),
    queryFn: () => reportService.getCollections(period),
  });
}

export function useMemberWiseReport() {
  return useQuery({
    queryKey: reportKeys.memberWise(),
    queryFn: () => reportService.getMemberWise(),
  });
}

export function useGuestReport() {
  return useQuery({
    queryKey: reportKeys.guest(),
    queryFn: () => reportService.getGuest(),
  });
}

export function useCategoryWiseReport() {
  return useQuery({
    queryKey: reportKeys.categoryWise(),
    queryFn: () => reportService.getCategoryWise(),
  });
}

export function useOutstandingReport() {
  return useQuery({
    queryKey: reportKeys.outstanding(),
    queryFn: () => reportService.getOutstanding(),
  });
}
