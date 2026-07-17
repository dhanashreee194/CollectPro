import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  UserRound,
  IndianRupee,
  CalendarDays,
  AlertCircle,
  Plus,
  ArrowUpRight,
  FileBarChart2,
} from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatCard } from "../../components/ui/Feedback";
import { ReportCharts } from "../../components/charts/ReportCharts";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { QueryErrorState } from "../../components/ui/Feedback";
import { useAuth } from "../auth/AuthContext";
import { useDashboardSummary } from "../../hooks/useDashboard";
import { useReportCharts, useReportSummary } from "../../hooks/useReports";
import { enterpriseService } from "../../services/enterprise.service";
import { formatCurrency, formatDate } from "../../lib/utils";
import type {
  DashboardRecentMember,
  DashboardRecentPayment,
} from "../../services/dashboard.service";
import type { PaymentMode } from "../../types";

const DEFAULT_WIDGETS = [
  "stats",
  "charts",
  "recentMembers",
  "recentPayments",
  "alerts",
];

function parseWidgets(raw?: string): string[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) && parsed.length
      ? parsed.map(String)
      : DEFAULT_WIDGETS;
  } catch {
    return DEFAULT_WIDGETS;
  }
}

function modeVariant(mode: string) {
  const map: Record<PaymentMode, "success" | "info" | "warning" | "neutral"> = {
    CASH: "success",
    UPI: "info",
    CARD: "warning",
    CHEQUE: "neutral",
  };
  return map[mode as PaymentMode] ?? "neutral";
}

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useDashboardSummary();
  const { data: reportSummary } = useReportSummary({ period: "year" });
  const { data: charts } = useReportCharts({ period: "year" });
  const { data: settings } = useQuery({
    queryKey: ["app-settings"],
    queryFn: enterpriseService.getSettings,
    staleTime: 60_000,
  });
  const widgets = parseWidgets(settings?.dashboardWidgets);
  const show = (key: string) => widgets.includes(key);

  const summary = data?.summary;
  const recentMembers = data?.recentMembers ?? [];
  const recentPayments = data?.recentPayments ?? [];
  const todayLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const memberColumns: Column<DashboardRecentMember>[] = [
    {
      key: "name",
      header: "Name",
      render: (r) => <span className="font-medium text-slate-800">{r.name}</span>,
    },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    {
      key: "category",
      header: "Category",
      render: (r) => r.category.name,
    },
    {
      key: "memberType",
      header: "Type",
      render: (r) => (
        <Badge variant={r.memberType === "MEMBER" ? "info" : "warning"}>
          {r.memberType === "MEMBER" ? "Member" : "Guest"}
        </Badge>
      ),
    },
    {
      key: "joiningDate",
      header: "Joined",
      render: (r) => formatDate(r.joiningDate),
    },
  ];

  const paymentColumns: Column<DashboardRecentPayment>[] = [
    {
      key: "member",
      header: "Member",
      render: (r) => (
        <span className="font-medium text-slate-800">
          {r.member?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (r) => (
        <span className="font-semibold text-emerald-700">
          {formatCurrency(r.amount)}
        </span>
      ),
    },
    {
      key: "paymentDate",
      header: "Date",
      render: (r) => formatDate(r.paymentDate),
    },
    {
      key: "paymentMode",
      header: "Mode",
      render: (r) => (
        <Badge variant={modeVariant(r.paymentMode)}>{r.paymentMode}</Badge>
      ),
    },
  ];

  if (isLoading) {
    return <PageSkeleton />;
  }

  if (isError) {
    return (
      <QueryErrorState
        title="Dashboard unavailable"
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-600">
            {greetingForHour(new Date().getHours())}, {user?.name?.split(" ")[0] || "there"}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Collection overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/members?action=create">
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4" />
              Add Member
            </Button>
          </Link>
          <Link to="/payments?action=create">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Payment
            </Button>
          </Link>
        </div>
      </div>

      {show("stats") && (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-700/20 lg:col-span-2">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-16 right-16 h-44 w-44 rounded-full bg-emerald-400/20" />
              <div className="relative grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-emerald-100">
                    Today&apos;s collection
                  </p>
                  <p className="mt-2 text-4xl font-bold tracking-tight">
                    {formatCurrency(summary?.todayCollection ?? 0)}
                  </p>
                  <p className="mt-2 text-sm text-emerald-100">
                    {summary?.todayPaymentCount ?? 0} payments recorded today
                  </p>
                </div>
                <div className="sm:border-l sm:border-white/15 sm:pl-6">
                  <p className="text-sm font-medium text-emerald-100">
                    This month
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight">
                    {formatCurrency(summary?.monthlyCollection ?? 0)}
                  </p>
                  <p className="mt-2 text-sm text-emerald-100">
                    {summary?.monthlyPaymentCount ?? 0} payments this month
                  </p>
                </div>
              </div>
            </div>

            {show("alerts") && (
              <div className="rounded-3xl border border-rose-100 bg-gradient-to-br from-white to-rose-50 p-6 shadow-sm dark:border-rose-900/40 dark:from-slate-900 dark:to-rose-950/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-rose-600">
                      Outstanding Amount
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {formatCurrency(summary?.outstandingAmount ?? 0)}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {summary?.outstandingMembers ?? 0} active members with no
                      payment this month
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                </div>
                <Link
                  to="/reports"
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:text-rose-800"
                >
                  Review outstanding
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Members"
              value={summary?.totalMembers ?? 0}
              hint={`${summary?.activeMembers ?? 0} active`}
              icon={<Users className="h-5 w-5" />}
              tone="emerald"
            />
            <StatCard
              title="Total Guests"
              value={summary?.totalGuests ?? 0}
              hint="Guest records"
              icon={<UserRound className="h-5 w-5" />}
              tone="sky"
            />
            <StatCard
              title="Monthly Payments"
              value={summary?.monthlyPaymentCount ?? 0}
              hint={formatCurrency(summary?.monthlyCollection ?? 0)}
              icon={<CalendarDays className="h-5 w-5" />}
              tone="amber"
            />
          </div>
        </>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {show("recentMembers") && (
          <Card
            className="lg:col-span-2"
            title="Recent Members"
            action={
              <Link
                to="/members"
                className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
              >
                View all
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <DataTable
              columns={memberColumns}
              data={recentMembers}
              rowKey={(r) => r.id}
              emptyTitle="No members yet"
              emptyDescription="Add your first member to get started."
            />
          </Card>
        )}

        <Card title="Quick Actions">
          <div className="space-y-3">
            <Link to="/members?action=create" className="block">
              <Button variant="outline" className="w-full justify-between">
                Add Member
                <Users className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/payments?action=create" className="block">
              <Button variant="outline" className="w-full justify-between">
                Add Payment
                <IndianRupee className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/reports" className="block">
              <Button variant="outline" className="w-full justify-between">
                View Reports
                <FileBarChart2 className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {show("recentPayments") && (
        <Card
          title="Recent Payments"
          action={
            <Link
              to="/payments"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <DataTable
            columns={paymentColumns}
            data={recentPayments}
            rowKey={(r) => r.id}
            emptyTitle="No payments yet"
            emptyDescription="Record a payment to see it here."
          />
        </Card>
      )}

      {show("charts") && (
        <ReportCharts
          monthlyTrend={charts?.monthlyTrend ?? []}
          memberVsGuest={charts?.memberVsGuest ?? []}
          paymentModeDistribution={charts?.paymentModeDistribution ?? []}
          categoryDistribution={charts?.categoryDistribution ?? []}
          outstandingAmount={
            summary?.outstandingAmount ?? reportSummary?.outstandingAmount ?? 0
          }
          outstandingCount={
            summary?.outstandingMembers ?? reportSummary?.outstandingMembers ?? 0
          }
        />
      )}
    </div>
  );
}
