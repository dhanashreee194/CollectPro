import api from "../lib/api";
import type {
  ApiResponse,
  BusinessCategory,
  CreateCategoryInput,
  MessageResponse,
  UpdateCategoryInput,
} from "../types";

export const categoryService = {
  list: async (activeOnly = false) => {
    const { data } = await api.get<ApiResponse<BusinessCategory[]>>("/categories", {
      params: activeOnly ? { active: "true" } : undefined,
    });
    return data.data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<BusinessCategory>>(`/categories/${id}`);
    return data.data;
  },

  create: async (payload: CreateCategoryInput) => {
    const { data } = await api.post<ApiResponse<BusinessCategory>>("/categories", payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateCategoryInput) => {
    const { data } = await api.put<ApiResponse<BusinessCategory>>(
      `/categories/${id}`,
      payload
    );
    return data.data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete<MessageResponse>(`/categories/${id}`);
    return data;
  },
};
