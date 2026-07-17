import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { can, type Permission } from "../../lib/permissions";

type PermissionRouteProps = {
  permission: Permission;
  /** Fallback path when the user lacks permission. */
  redirectTo?: string;
};

/** Gate nested routes behind a role permission (sidebar alone is not enough). */
export default function PermissionRoute({
  permission,
  redirectTo = "/dashboard",
}: PermissionRouteProps) {
  const { user } = useAuth();

  if (!can(user?.role, permission)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
