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

export const authService = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
  },

  me: async () => {
    const { data } = await api.get<MeResponse>("/auth/me");
    return data;
  },
};
