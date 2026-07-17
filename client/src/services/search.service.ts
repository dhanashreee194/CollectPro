import api from "../lib/api";
import type { BusinessCategory, MemberType, PaymentMode } from "../types";

export type SearchResponse = {
  success: boolean;
  data: {
    members: {
      id: string;
      name: string;
      mobile: string;
      memberType: MemberType;
      category: { id: string; name: string };
    }[];
    payments: {
      id: string;
      amount: number;
      paymentDate: string;
      paymentMode: PaymentMode;
      referenceNumber: string | null;
      member: { id: string; name: string; mobile: string };
    }[];
    categories: BusinessCategory[];
  };
};

export const searchService = {
  search: async (q: string) => {
    const { data } = await api.get<SearchResponse>("/search", {
      params: { q },
    });
    return data.data;
  },
};
