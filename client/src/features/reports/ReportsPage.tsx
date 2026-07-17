import { Download } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Loader, StatCard } from "../../components/ui/Feedback";
import {
  useCategoryWiseReport,
  useCollectionsReport,
  useGuestReport,
  useMemberWiseReport,
  useOutstandingReport,
  useReportSummary,
} from "../../hooks/useReports";
import { formatCurrency, formatDate } from "../../lib/utils";
import type {
  CategoryWiseReportRow,
  GuestReportRow,
  MemberWiseReportRow,
  OutstandingReportRow,
} from "../../types";

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (value: string | number) => {
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const content = [headers, ...rows]
    .map((row) => row.map(escape).join(","))
    .join("\n");

  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { data: summary, isLoading: summaryLoading } = useReportSummary();
  const { data: todayCollection, isLoading: todayLoading } = useCollectionsReport("today");
  const { data: monthCollection, isLoading: monthLoading } = useCollectionsReport("month");
  const { data: yearCollection, isLoading: yearLoading } = useCollectionsReport("year");
  const { data: memberWise = [], isLoading: memberWiseLoading } = useMemberWiseReport();
  const { data: guestReport = [], isLoading: guestLoading } = useGuestReport();
  const { data: categoryWise = [], isLoading: categoryLoading } = useCategoryWiseReport();
  const { data: outstandingResult, isLoading: outstandingLoading } = useOutstandingReport();
  const outstanding = outstandingResult?.data ?? [];

  const memberColumns: Column<MemberWiseReportRow>[] = [
    { key: "name", header: "Member", render: (r) => r.name },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    { key: "category", header: "Category", render: (r) => r.category.name },
    { key: "paymentCount", header: "Payments", render: (r) => r.paymentCount },
    {
      key: "totalPaid",
      header: "Total Paid",
      render: (r) => formatCurrency(r.totalPaid),
    },
    {
      key: "lastPaymentDate",
      header: "Last Payment",
      render: (r) => formatDate(r.lastPaymentDate),
    },
  ];

  const guestColumns: Column<GuestReportRow>[] = [
    { key: "name", header: "Guest", render: (r) => r.name },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    { key: "category", header: "Category", render: (r) => r.category.name },
    { key: "paymentCount", header: "Payments", render: (r) => r.paymentCount },
    {
      key: "totalPaid",
      header: "Total Paid",
      render: (r) => formatCurrency(r.totalPaid),
    },
    {
      key: "joiningDate",
      header: "Joined",
      render: (r) => formatDate(r.joiningDate),
    },
  ];

  const categoryColumns: Column<CategoryWiseReportRow>[] = [
    { key: "name", header: "Category", render: (r) => r.name },
    { key: "memberCount", header: "Members", render: (r) => r.memberCount },
    { key: "paymentCount", header: "Payments", render: (r) => r.paymentCount },
    {
      key: "totalCollection",
      header: "Collection",
      render: (r) => formatCurrency(r.totalCollection),
    },
    {
      key: "isActive",
      header: "Status",
      render: (r) => (
        <Badge variant={r.isActive ? "success" : "neutral"}>
          {r.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  const outstandingColumns: Column<OutstandingReportRow>[] = [
    { key: "name", header: "Member", render: (r) => r.name },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    { key: "category", header: "Category", render: (r) => r.category.name },
    {
      key: "memberType",
      header: "Type",
      render: (r) => r.memberType,
    },
    {
      key: "totalPaymentsEver",
      header: "Total Payments",
      render: (r) => r.totalPaymentsEver,
    },
    {
      key: "lastPayment",
      header: "Last Payment",
      render: (r) =>
        r.lastPayment
          ? `${formatCurrency(r.lastPayment.amount)} · ${formatDate(r.lastPayment.paymentDate)}`
          : "Never",
    },
  ];

  if (summaryLoading) return <Loader label="Loading reports..." />;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Reports</h2>
        <p className="mt-1 text-sm text-slate-500">
          Collection summaries and member analytics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Collection"
          value={formatCurrency(todayCollection?.totalAmount ?? summary?.todayCollection ?? 0)}
          hint={`${todayCollection?.totalCount ?? 0} payments`}
        />
        <StatCard
          title="Monthly Collection"
          value={formatCurrency(monthCollection?.totalAmount ?? summary?.monthlyCollection ?? 0)}
          hint={`${monthCollection?.totalCount ?? 0} payments`}
        />
        <StatCard
          title="Yearly Collection"
          value={formatCurrency(yearCollection?.totalAmount ?? 0)}
          hint={`${yearCollection?.totalCount ?? 0} payments`}
        />
        <StatCard
          title="Outstanding Members"
          value={summary?.outstandingMembers ?? outstanding.length}
          hint="No payment this month"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: "Today", data: todayCollection, loading: todayLoading },
          { label: "This Month", data: monthCollection, loading: monthLoading },
          { label: "This Year", data: yearCollection, loading: yearLoading },
        ].map(({ label, data, loading }) => (
          <Card key={label} title={`${label} by Mode`}>
            {loading ? (
              <Loader label="Loading..." />
            ) : (
              <ul className="space-y-2 text-sm">
                {(data?.byPaymentMode ?? []).length === 0 ? (
                  <li className="text-slate-500">No payments in this period.</li>
                ) : (
                  data?.byPaymentMode.map((item) => (
                    <li
                      key={item.paymentMode}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <span className="font-medium text-slate-700">{item.paymentMode}</span>
                      <span className="text-slate-900">
                        {formatCurrency(item.amount)}{" "}
                        <span className="text-xs text-slate-400">({item.count})</span>
                      </span>
                    </li>
                  ))
                )}
              </ul>
            )}
          </Card>
        ))}
      </div>

      <Card
        title="Member-wise Report"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                "member-wise-report.csv",
                ["Name", "Mobile", "Category", "Payments", "Total Paid", "Last Payment"],
                memberWise.map((r) => [
                  r.name,
                  r.mobile,
                  r.category.name,
                  r.paymentCount,
                  r.totalPaid,
                  r.lastPaymentDate ? formatDate(r.lastPaymentDate) : "",
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      >
        <DataTable
          columns={memberColumns}
          data={memberWise}
          loading={memberWiseLoading}
          rowKey={(r) => r.id}
          emptyTitle="No member data"
        />
      </Card>

      <Card
        title="Guest Report"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                "guest-report.csv",
                ["Name", "Mobile", "Category", "Payments", "Total Paid", "Joined"],
                guestReport.map((r) => [
                  r.name,
                  r.mobile,
                  r.category.name,
                  r.paymentCount,
                  r.totalPaid,
                  formatDate(r.joiningDate),
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      >
        <DataTable
          columns={guestColumns}
          data={guestReport}
          loading={guestLoading}
          rowKey={(r) => r.id}
          emptyTitle="No guest data"
        />
      </Card>

      <Card
        title="Category-wise Report"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                "category-wise-report.csv",
                ["Category", "Members", "Payments", "Collection", "Active"],
                categoryWise.map((r) => [
                  r.name,
                  r.memberCount,
                  r.paymentCount,
                  r.totalCollection,
                  r.isActive ? "Yes" : "No",
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      >
        <DataTable
          columns={categoryColumns}
          data={categoryWise}
          loading={categoryLoading}
          rowKey={(r) => r.id}
          emptyTitle="No category data"
        />
      </Card>

      <Card
        title="Outstanding Members"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                "outstanding-members.csv",
                ["Name", "Mobile", "Category", "Type", "Total Payments", "Last Payment"],
                outstanding.map((r) => [
                  r.name,
                  r.mobile,
                  r.category.name,
                  r.memberType,
                  r.totalPaymentsEver,
                  r.lastPayment
                    ? `${r.lastPayment.amount} · ${formatDate(r.lastPayment.paymentDate)}`
                    : "Never",
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      >
        <DataTable
          columns={outstandingColumns}
          data={outstanding}
          loading={outstandingLoading}
          rowKey={(r) => r.id}
          emptyTitle="No outstanding members"
          emptyDescription="All active members have paid this month."
        />
      </Card>
    </div>
  );
}
