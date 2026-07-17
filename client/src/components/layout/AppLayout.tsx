import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";

const titles: Record<string, { title: string; breadcrumb: string }> = {
  "/dashboard": { title: "Dashboard", breadcrumb: "Home / Dashboard" },
  "/members": { title: "Members", breadcrumb: "Home / Members" },
  "/payments": { title: "Payments", breadcrumb: "Home / Payments" },
  "/reports": { title: "Reports", breadcrumb: "Home / Reports" },
  "/settings": { title: "Settings", breadcrumb: "Home / Settings" },
  "/profile": { title: "Profile", breadcrumb: "Home / Profile" },
  "/users": { title: "Users", breadcrumb: "Home / Users" },
  "/audit": { title: "Audit Logs", breadcrumb: "Home / Audit" },
  "/reminders": { title: "Reminders", breadcrumb: "Home / Reminders" },
};

function resolveMeta(pathname: string) {
  if (pathname.startsWith("/members/") && pathname !== "/members") {
    return { title: "Member Profile", breadcrumb: "Home / Members / Profile" };
  }
  return (
    titles[pathname] || {
      title: "CollectPro",
      breadcrumb: "Home",
    }
  );
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const meta = resolveMeta(location.pathname);

  return (
    <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_right,_#ecfdf5_0%,_#f8fafc_45%,_#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_top,_#111827_0%,_#0b1220_55%)]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
