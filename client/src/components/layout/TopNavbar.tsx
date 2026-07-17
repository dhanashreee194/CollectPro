import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Menu, Moon, Sun } from "lucide-react";
import { useAuth } from "../../features/auth/AuthContext";
import { useTheme } from "../../features/theme/theme-context";
import { useDashboardSummary } from "../../hooks/useDashboard";
import { formatCurrency } from "../../lib/utils";
import GlobalSearch from "./GlobalSearch";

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
  const { resolved, theme, setTheme } = useTheme();
  const { data } = useDashboardSummary();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const alerts = useMemo(() => {
    const summary = data?.summary;
    const items: { title: string; detail: string; to: string }[] = [];
    if ((summary?.outstandingMembers ?? 0) > 0) {
      items.push({
        title: "Outstanding payments",
        detail: `${summary?.outstandingMembers} pending · ${formatCurrency(summary?.outstandingAmount ?? 0)}`,
        to: "/reports",
      });
    }
    items.push({
      title: "Today's collection",
      detail: `${formatCurrency(summary?.todayCollection ?? 0)} · ${summary?.todayPaymentCount ?? 0} payments`,
      to: "/payments",
    });
    if ((data?.recentMembers.length ?? 0) > 0) {
      items.push({
        title: "Recently added members",
        detail: data!.recentMembers
          .slice(0, 2)
          .map((m) => m.name)
          .join(", "),
        to: "/members",
      });
    }
    if ((data?.recentPayments.length ?? 0) > 0) {
      items.push({
        title: "Recent payments",
        detail: data!.recentPayments
          .slice(0, 2)
          .map((p) => `${p.member?.name ?? "—"} ${formatCurrency(p.amount)}`)
          .join(" · "),
        to: "/payments",
      });
    }
    return items;
  }, [data]);

  const cycleTheme = () => {
    const order = ["light", "dark", "system"] as const;
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-400">
              {breadcrumb || "CollectPro"}
            </p>
            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {title}
            </h1>
          </div>
        </div>

        <GlobalSearch />

        <div className="relative flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={cycleTheme}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
            title={`Theme: ${theme}`}
          >
            {resolved === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setAlertsOpen((v) => !v)}
            className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Notifications"
            aria-expanded={alertsOpen}
          >
            <Bell className="h-4 w-4" />
            {(data?.summary.outstandingMembers ?? 0) > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-950" />
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Alerts
              </p>
              <div className="space-y-1">
                {alerts.map((alert) => (
                  <Link
                    key={alert.title}
                    to={alert.to}
                    onClick={() => setAlertsOpen(false)}
                    className="block rounded-xl px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                      {alert.title}
                    </p>
                    <p className="text-xs text-slate-500">{alert.detail}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Link
            to="/profile"
            className="hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3 py-1.5 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 sm:flex"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 text-sm font-semibold text-emerald-700">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
            )}
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {user?.name}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role?.toLowerCase()}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
