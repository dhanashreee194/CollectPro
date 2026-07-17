import api from "../lib/api";
import type { AuthUser } from "../lib/auth-storage";

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
  token: string;
  user: AuthUser;
};

export type MeResponse = {
  success: boolean;
  user: AuthUser;
};

export type UpdateProfilePayload = {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export const authService = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
  },

  me: async () => {
    const { data } = await api.get<MeResponse>("/auth/me");
    return data;
  },

  updateProfile: async (payload: UpdateProfilePayload) => {
    const { data } = await api.put<MeResponse>("/auth/profile", payload);
    return data;
  },

  changePassword: async (payload: ChangePasswordPayload) => {
    const { data } = await api.put<{ success: boolean; message: string }>(
      "/auth/password",
      payload
    );
    return data;
  },
};
