import api from "../lib/api";
import type { PaginatedResponse } from "../types";
import type { ReceiptData } from "../lib/receipt";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: string | null;
  createdAt: string;
  user?: { id: string; name: string; role: string } | null;
};

export type Reminder = {
  id: string;
  dueDate: string;
  message: string;
  channel: string;
  status: "PENDING" | "SENT" | "CANCELLED";
  member: { id: string; name: string; mobile: string };
};

export const enterpriseService = {
  listUsers: async (params: Record<string, string | number | undefined> = {}) => {
    const { data } = await api.get<PaginatedResponse<AppUser>>("/users", { params });
    return data;
  },
  createUser: async (payload: {
    name: string;
    email: string;
    password: string;
    role?: "ADMIN" | "STAFF";
  }) => {
    const { data } = await api.post("/users", payload);
    return data;
  },
  updateUser: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await api.put(`/users/${id}`, payload);
    return data;
  },
  deleteUser: async (id: string) => {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
  getAuditLogs: async (params: Record<string, string | number | undefined> = {}) => {
    const { data } = await api.get<PaginatedResponse<AuditLog>>("/audit", { params });
    return data;
  },
  getTimeline: async () => {
    const { data } = await api.get<{ success: boolean; data: AuditLog[] }>(
      "/audit/timeline"
    );
    return data.data;
  },
  getSettings: async () => {
    const { data } = await api.get<{ success: boolean; data: Record<string, string> }>(
      "/settings"
    );
    return data.data;
  },
  updateSettings: async (payload: Record<string, string>) => {
    const { data } = await api.put("/settings", payload);
    return data;
  },
  exportBackup: async () => {
    const { data } = await api.get("/backup/export");
    return data;
  },
  restoreBackup: async (payload: unknown) => {
    const { data } = await api.post("/backup/restore", payload);
    return data;
  },
  listReminders: async (params: Record<string, string | number | undefined> = {}) => {
    const { data } = await api.get<PaginatedResponse<Reminder>>("/reminders", {
      params,
    });
    return data;
  },
  generateReminders: async () => {
    const { data } = await api.post("/reminders/generate");
    return data;
  },
  updateReminderStatus: async (
    id: string,
    status: "PENDING" | "SENT" | "CANCELLED"
  ) => {
    const { data } = await api.put(`/reminders/${id}/status`, { status });
    return data;
  },
  getReceipt: async (paymentId: string) => {
    const { data } = await api.get<{ success: boolean; data: ReceiptData }>(
      `/receipts/${paymentId}`
    );
    return data.data;
  },
  restoreMember: async (id: string) => {
    const { data } = await api.post(`/members/${id}/restore`);
    return data;
  },
};
