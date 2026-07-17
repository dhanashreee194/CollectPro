import api from "../lib/api";
import type {
  ApiResponse,
  CreateMemberInput,
  Member,
  MemberDetail,
  MemberListParams,
  MessageResponse,
  PaginatedResponse,
  UpdateMemberInput,
} from "../types";

function toQuery(params: MemberListParams) {
  const query: Record<string, string> = {};
  if (params.search) query.search = params.search;
  if (params.memberType) query.memberType = params.memberType;
  if (params.categoryId) query.categoryId = params.categoryId;
  if (params.status) query.status = params.status;
  if (params.page) query.page = String(params.page);
  if (params.limit) query.limit = String(params.limit);
  if (params.sort) query.sort = params.sort;
  if (params.includeDeleted) query.includeDeleted = "true";
  return query;
}

export const memberService = {
  list: async (params: MemberListParams = {}) => {
    const { data } = await api.get<PaginatedResponse<Member>>("/members", {
      params: toQuery(params),
    });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<MemberDetail>>(`/members/${id}`);
    return data.data;
  },

  create: async (payload: CreateMemberInput) => {
    const { data } = await api.post<ApiResponse<Member>>("/members", payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateMemberInput) => {
    const { data } = await api.put<ApiResponse<Member>>(`/members/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete<MessageResponse>(`/members/${id}`);
    return data;
  },

  restore: async (id: string) => {
    const { data } = await api.post<MessageResponse>(`/members/${id}/restore`);
    return data;
  },
};
