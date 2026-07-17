import api from "../lib/api";
import type { BusinessCategory, MemberType, MemberStatus, PaymentMode } from "../types";

export type DashboardSummary = {
  totalMembers: number;
  totalGuests: number;
  activeMembers: number;
  outstandingMembers: number;
  outstandingAmount: number;
  todayCollection: number;
  todayPaymentCount: number;
  monthlyCollection: number;
  monthlyPaymentCount: number;
};

export type DashboardRecentPayment = {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMode: PaymentMode | string;
  member: {
    id: string;
    name: string;
    memberType: MemberType | string;
  };
};

export type DashboardRecentMember = {
  id: string;
  name: string;
  mobile: string;
  memberType: MemberType;
  joiningDate: string;
  status: MemberStatus;
  category: BusinessCategory;
};

export type DashboardSummaryResponse = {
  success: boolean;
  summary: DashboardSummary;
  recentPayments: DashboardRecentPayment[];
  recentMembers: DashboardRecentMember[];
};

export const dashboardService = {
  getSummary: async () => {
    const { data } = await api.get<DashboardSummaryResponse>("/dashboard/summary");
    return data;
  },
};
