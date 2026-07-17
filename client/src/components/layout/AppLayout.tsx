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
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const meta = titles[location.pathname] || {
    title: "CollectPro",
    breadcrumb: "Home",
  };

  return (
    <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_right,_#ecfdf5_0%,_#f8fafc_45%,_#f1f5f9_100%)]">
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
