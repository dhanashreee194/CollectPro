import type { UserRole } from "@prisma/client";

export type Permission =
  | "users:manage"
  | "settings:manage"
  | "backup:manage"
  | "audit:read"
  | "members:write"
  | "members:delete"
  | "members:restore"
  | "payments:write"
  | "reports:read"
  | "reminders:manage"
  | "categories:manage";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    "users:manage",
    "settings:manage",
    "backup:manage",
    "audit:read",
    "members:write",
    "members:delete",
    "members:restore",
    "payments:write",
    "reports:read",
    "reminders:manage",
    "categories:manage",
  ],
  STAFF: [
    "members:write",
    "payments:write",
    "reports:read",
    "reminders:manage",
  ],
};

export function hasPermission(role: string, permission: Permission) {
  const perms = ROLE_PERMISSIONS[role as UserRole] || [];
  return perms.includes(permission);
}

export function permissionsForRole(role: string): Permission[] {
  return ROLE_PERMISSIONS[role as UserRole] || [];
}
