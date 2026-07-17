import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "../../features/auth/AuthContext";
import LoginPage from "../../features/auth/LoginPage";
import DashboardPage from "../../features/dashboard/DashboardPage";
import AppLayout from "../../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";
import { PageSkeleton } from "../../components/ui/Skeleton";
import NotFoundPage from "../../features/errors/NotFoundPage";

const MembersPage = lazy(() => import("../../features/members/MembersPage"));
const MemberProfilePage = lazy(
  () => import("../../features/members/MemberProfilePage")
);
const PaymentsPage = lazy(() => import("../../features/payments/PaymentsPage"));
const ReportsPage = lazy(() => import("../../features/reports/ReportsPage"));
const SettingsPage = lazy(() => import("../../features/settings/SettingsPage"));
const UsersPage = lazy(() => import("../../features/users/UsersPage"));
const AuditPage = lazy(() => import("../../features/audit/AuditPage"));
const RemindersPage = lazy(
  () => import("../../features/reminders/RemindersPage")
);
const ProfilePage = lazy(() => import("../../features/profile/ProfilePage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>;
}

export default function AppRouter() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route
                  path="/members"
                  element={
                    <LazyPage>
                      <MembersPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="/members/:id"
                  element={
                    <LazyPage>
                      <MemberProfilePage />
                    </LazyPage>
                  }
                />
                <Route
                  path="/payments"
                  element={
                    <LazyPage>
                      <PaymentsPage />
                    </LazyPage>
                  }
                />
                <Route element={<PermissionRoute permission="reports:read" />}>
                  <Route
                    path="/reports"
                    element={
                      <LazyPage>
                        <ReportsPage />
                      </LazyPage>
                    }
                  />
                </Route>
                <Route
                  path="/settings"
                  element={
                    <LazyPage>
                      <SettingsPage />
                    </LazyPage>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <LazyPage>
                      <ProfilePage />
                    </LazyPage>
                  }
                />
                <Route element={<PermissionRoute permission="users:manage" />}>
                  <Route
                    path="/users"
                    element={
                      <LazyPage>
                        <UsersPage />
                      </LazyPage>
                    }
                  />
                </Route>
                <Route element={<PermissionRoute permission="audit:read" />}>
                  <Route
                    path="/audit"
                    element={
                      <LazyPage>
                        <AuditPage />
                      </LazyPage>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permission="reminders:manage" />}
                >
                  <Route
                    path="/reminders"
                    element={
                      <LazyPage>
                        <RemindersPage />
                      </LazyPage>
                    }
                  />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
