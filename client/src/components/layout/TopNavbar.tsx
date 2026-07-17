import { Bell, Menu } from "lucide-react";
import { useAuth } from "../../features/auth/AuthContext";

type TopNavbarProps = {
  title: string;
  breadcrumb?: string;
  onMenuClick: () => void;
};

export default function TopNavbar({
  title,
  breadcrumb,
  onMenuClick,
}: TopNavbarProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-400">
              {breadcrumb || "CollectPro"}
            </p>
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>
          <div className="hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3 py-1.5 sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 text-sm font-semibold text-emerald-700">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role?.toLowerCase()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
