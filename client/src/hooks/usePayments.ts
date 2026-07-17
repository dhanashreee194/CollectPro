import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { paymentService } from "../services/payment.service";
import { dashboardKeys } from "./useDashboard";
import { memberKeys } from "./useMembers";
import type {
  CreatePaymentInput,
  PaymentListParams,
  UpdatePaymentInput,
} from "../types";

export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (params: PaymentListParams) => [...paymentKeys.lists(), params] as const,
  details: () => [...paymentKeys.all, "detail"] as const,
  detail: (id: string) => [...paymentKeys.details(), id] as const,
};

export function usePayments(params: PaymentListParams = {}) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => paymentService.list(params),
  });
}

function invalidatePaymentRelated(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
  void queryClient.invalidateQueries({ queryKey: memberKeys.all });
  void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentInput) => paymentService.create(payload),
    onSuccess: () => invalidatePaymentRelated(queryClient),
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePaymentInput }) =>
      paymentService.update(id, payload),
    onSuccess: (_data, variables) => {
      invalidatePaymentRelated(queryClient);
      void queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(variables.id),
      });
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => paymentService.remove(id),
    onSuccess: () => invalidatePaymentRelated(queryClient),
  });
}
