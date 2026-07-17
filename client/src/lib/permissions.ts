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

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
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

export function can(role: string | undefined, permission: Permission) {
  if (!role) return false;
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}
