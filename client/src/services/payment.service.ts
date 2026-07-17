import api from "../lib/api";
import type {
  ApiResponse,
  CreatePaymentInput,
  MessageResponse,
  PaginatedResponse,
  Payment,
  PaymentListParams,
  UpdatePaymentInput,
} from "../types";

function toQuery(params: PaymentListParams) {
  const query: Record<string, string> = {};
  if (params.search) query.search = params.search;
  if (params.memberId) query.memberId = params.memberId;
  if (params.paymentMode) query.paymentMode = params.paymentMode;
  if (params.from) query.from = params.from;
  if (params.to) query.to = params.to;
  if (params.page) query.page = String(params.page);
  if (params.limit) query.limit = String(params.limit);
  return query;
}

export const paymentService = {
  list: async (params: PaymentListParams = {}) => {
    const { data } = await api.get<PaginatedResponse<Payment>>("/payments", {
      params: toQuery(params),
    });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Payment>>(`/payments/${id}`);
    return data.data;
  },

  listByMember: async (memberId: string, page = 1, limit = 50) => {
    const { data } = await api.get<PaginatedResponse<Payment>>(
      `/payments/member/${memberId}`,
      { params: { page, limit } }
    );
    return data;
  },

  create: async (payload: CreatePaymentInput) => {
    const { data } = await api.post<ApiResponse<Payment>>("/payments", payload);
    return data.data;
  },

  update: async (id: string, payload: UpdatePaymentInput) => {
    const { data } = await api.put<ApiResponse<Payment>>(`/payments/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete<MessageResponse>(`/payments/${id}`);
    return data;
  },
};
