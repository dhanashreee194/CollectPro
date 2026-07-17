import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { memberService } from "../services/member.service";
import { dashboardKeys } from "./useDashboard";
import type { CreateMemberInput, MemberListParams, UpdateMemberInput } from "../types";

export const memberKeys = {
  all: ["members"] as const,
  lists: () => [...memberKeys.all, "list"] as const,
  list: (params: MemberListParams) => [...memberKeys.lists(), params] as const,
  details: () => [...memberKeys.all, "detail"] as const,
  detail: (id: string) => [...memberKeys.details(), id] as const,
};

export function useMembers(params: MemberListParams = {}) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: () => memberService.list(params),
  });
}

export function useMember(id: string | null) {
  return useQuery({
    queryKey: memberKeys.detail(id ?? ""),
    queryFn: () => memberService.getById(id!),
    enabled: Boolean(id),
  });
}

function invalidateMemberRelated(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: memberKeys.all });
  void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberInput) => memberService.create(payload),
    onSuccess: () => invalidateMemberRelated(queryClient),
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateMemberInput }) =>
      memberService.update(id, payload),
    onSuccess: (_data, variables) => {
      invalidateMemberRelated(queryClient);
      void queryClient.invalidateQueries({ queryKey: memberKeys.detail(variables.id) });
    },
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => memberService.remove(id),
    onSuccess: () => invalidateMemberRelated(queryClient),
  });
}

export function useRestoreMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => memberService.restore(id),
    onSuccess: (_data, id) => {
      invalidateMemberRelated(queryClient);
      void queryClient.invalidateQueries({ queryKey: memberKeys.detail(id) });
    },
  });
}
