import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { ReportCharts } from "../../components/charts/ReportCharts";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { QueryErrorState, StatCard } from "../../components/ui/Feedback";
import { useCategories } from "../../hooks/useCategories";
import {
  useCategoryWiseReport,
  useCollectionsReport,
  useGuestReport,
  useMemberWiseReport,
  useOutstandingReport,
  useReportCharts,
  useReportSummary,
} from "../../hooks/useReports";
import {
  exportCsv,
  exportExcel,
  exportExcelWorkbook,
  exportPdf,
  type ExcelSheet,
} from "../../lib/export";
import { formatCurrency, formatDate } from "../../lib/utils";
import type { ReportFilterParams } from "../../services/report.service";
import type {
  CategoryWiseReportRow,
  GuestReportRow,
  MemberWiseReportRow,
  OutstandingReportRow,
  PaymentMode,
} from "../../types";

const periodOptions = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "week" },
  { label: "Last 30 Days", value: "last30" },
  { label: "Current Month", value: "month" },
  { label: "Current Year", value: "year" },
  { label: "Custom Range", value: "custom" },
];

type Tab = "overview" | "collections" | "outstanding";

export default function ReportsPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [period, setPeriod] = useState<ReportFilterParams["period"]>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [memberType, setMemberType] = useState<"" | "MEMBER" | "GUEST">("");
  const [paymentMode, setPaymentMode] = useState<"" | PaymentMode>("");
  const [selectedOutstanding, setSelectedOutstanding] = useState<string[]>([]);

  const filters: ReportFilterParams = useMemo(
    () => ({
      period: period === "custom" ? "custom" : period,
      from: period === "custom" ? from || undefined : undefined,
      to: period === "custom" ? to || undefined : undefined,
      categoryId: categoryId || undefined,
      memberType,
      paymentMode,
    }),
    [period, from, to, categoryId, memberType, paymentMode]
  );

  const enabled =
    period !== "custom" || Boolean(from && to && from <= to);

  const { data: categories = [] } = useCategories(true);
  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
    refetch: refetchSummary,
  } = useReportSummary(filters);
  const { data: collections, isLoading: collectionsLoading } =
    useCollectionsReport(filters);
  const { data: memberWise = [], isLoading: memberLoading } =
    useMemberWiseReport(filters);
  const { data: guestReport = [], isLoading: guestLoading } =
    useGuestReport(filters);
  const { data: categoryWise = [], isLoading: categoryLoading } =
    useCategoryWiseReport(filters);
  const { data: outstandingResult, isLoading: outstandingLoading } =
    useOutstandingReport({
      categoryId: filters.categoryId,
      memberType: filters.memberType,
    });
  const { data: charts, isLoading: chartsLoading } = useReportCharts(filters);

  const outstanding = outstandingResult?.data ?? [];
  const loading =
    summaryLoading ||
    collectionsLoading ||
    memberLoading ||
    guestLoading ||
    categoryLoading ||
    outstandingLoading ||
    chartsLoading;

  const memberColumns: Column<MemberWiseReportRow>[] = [
    {
      key: "name",
      header: "Member",
      sortable: true,
      searchable: true,
      searchValue: (r) => r.name,
      render: (r) => r.name,
    },
    {
      key: "mobile",
      header: "Mobile",
      searchable: true,
      searchValue: (r) => r.mobile,
      render: (r) => r.mobile,
    },
    {
      key: "category",
      header: "Category",
      searchable: true,
      searchValue: (r) => r.category.name,
      render: (r) => r.category.name,
    },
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
    {
      key: "name",
      header: "Guest",
      searchable: true,
      searchValue: (r) => r.name,
      render: (r) => r.name,
    },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    {
      key: "category",
      header: "Category",
      render: (r) => r.category.name,
    },
    { key: "paymentCount", header: "Payments", render: (r) => r.paymentCount },
    {
      key: "totalPaid",
      header: "Total Paid",
      render: (r) => formatCurrency(r.totalPaid),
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
    {
      key: "name",
      header: "Name",
      searchable: true,
      searchValue: (r) => r.name,
      render: (r) => r.name,
    },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    {
      key: "memberType",
      header: "Type",
      render: (r) => (
        <Badge variant={r.memberType === "MEMBER" ? "info" : "warning"}>
          {r.memberType}
        </Badge>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (r) => r.category.name,
    },
    {
      key: "outstandingAmount",
      header: "Outstanding",
      render: (r) => formatCurrency(r.outstandingAmount ?? 0),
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

  const filterLabel = useMemo(() => {
    const parts = [
      period === "custom" && from && to ? `${from}_to_${to}` : period,
      categoryId
        ? categories.find((c) => c.id === categoryId)?.name ?? "category"
        : null,
      memberType || null,
      paymentMode || null,
    ].filter(Boolean);
    return parts.join("_");
  }, [period, from, to, categoryId, categories, memberType, paymentMode]);

  const assertExportReady = () => {
    if (!enabled) {
      toast.error("Select a valid custom date range first");
      return false;
    }
    return true;
  };

  const exportRows = (
    title: string,
    headers: string[],
    rows: (string | number)[][],
    format: "csv" | "excel" | "pdf"
  ) => {
    if (!assertExportReady()) return;
    try {
      if (format === "csv") exportCsv(title, headers, rows);
      if (format === "excel") exportExcel(title, title, headers, rows);
      if (format === "pdf") exportPdf(title, title, headers, rows);
      toast.success(`Exported ${format.toUpperCase()}`);
    } catch {
      toast.error("Export failed");
    }
  };

  const memberWiseRows = () =>
    memberWise.map((r) => [
      r.name,
      r.mobile,
      r.category.name,
      r.paymentCount,
      r.totalPaid,
      r.lastPaymentDate ?? "",
    ]);

  const guestRows = () =>
    guestReport.map((r) => [
      r.name,
      r.mobile,
      r.category.name,
      r.joiningDate ?? "",
      r.paymentCount,
      r.totalPaid,
    ]);

  const categoryRows = () =>
    categoryWise.map((r) => [
      r.name,
      r.memberCount,
      r.paymentCount,
      r.totalCollection,
      r.isActive ? "Active" : "Inactive",
    ]);

  const outstandingRows = () =>
    (selectedOutstanding.length
      ? outstanding.filter((r) => selectedOutstanding.includes(r.id))
      : outstanding
    ).map((r) => [
      r.name,
      r.mobile,
      r.memberType,
      r.category.name,
      r.outstandingAmount ?? 0,
      r.totalPaymentsEver,
      r.lastPayment?.amount ?? "",
      r.lastPayment?.paymentDate ?? "",
    ]);

  const paymentRows = () =>
    (collections?.payments ?? []).map((p) => [
      p.paymentDate ?? "",
      p.member?.name ?? "",
      p.member?.mobile ?? "",
      p.member?.memberType ?? "",
      p.member?.category?.name ?? "",
      p.amount,
      p.paymentMode,
      p.referenceNumber ?? "",
    ]);

  const exportMemberWise = (format: "csv" | "excel" | "pdf") => {
    exportRows(
      `member-wise-collection_${filterLabel}`,
      ["Name", "Mobile", "Category", "Payments", "Total Paid", "Last Payment"],
      memberWiseRows(),
      format
    );
  };

  const exportGuest = (format: "csv" | "excel" | "pdf") => {
    exportRows(
      `guest-collection_${filterLabel}`,
      ["Name", "Mobile", "Category", "Joining Date", "Payments", "Total Paid"],
      guestRows(),
      format
    );
  };

  const exportCategory = (format: "csv" | "excel" | "pdf") => {
    exportRows(
      `category-collection_${filterLabel}`,
      ["Category", "Members", "Payments", "Collection", "Status"],
      categoryRows(),
      format
    );
  };

  const exportOutstanding = (format: "csv" | "excel" | "pdf") => {
    exportRows(
      `outstanding-report_${filterLabel}`,
      [
        "Name",
        "Mobile",
        "Type",
        "Category",
        "Outstanding",
        "Payments Ever",
        "Last Payment Amount",
        "Last Payment Date",
      ],
      outstandingRows(),
      format
    );
  };

  const exportPayments = (format: "csv" | "excel" | "pdf") => {
    exportRows(
      `payments_${filterLabel}`,
      [
        "Payment Date",
        "Member",
        "Mobile",
        "Type",
        "Category",
        "Amount",
        "Mode",
        "Reference",
      ],
      paymentRows(),
      format
    );
  };

  const downloadAllReportsExcel = () => {
    if (!assertExportReady()) return;
    try {
      const sheets: ExcelSheet[] = [
        {
          name: "Summary",
          headers: ["Metric", "Value"],
          rows: [
            ["Period", period === "custom" ? `${from} to ${to}` : period ?? ""],
            ["Category filter", categoryId
              ? categories.find((c) => c.id === categoryId)?.name ?? categoryId
              : "All"],
            ["Member type filter", memberType || "All"],
            ["Payment mode filter", paymentMode || "All"],
            ["Today collection", summary?.todayCollection ?? 0],
            ["Today payments", summary?.todayCount ?? 0],
            ["Yesterday collection", summary?.yesterdayCollection ?? 0],
            ["Yesterday payments", summary?.yesterdayCount ?? 0],
            ["Weekly collection", summary?.weeklyCollection ?? 0],
            ["Weekly payments", summary?.weeklyCount ?? 0],
            ["Monthly collection", summary?.monthlyCollection ?? 0],
            ["Monthly payments", summary?.monthlyCount ?? 0],
            ["Yearly collection", summary?.yearlyCollection ?? 0],
            ["Yearly payments", summary?.yearlyCount ?? 0],
            ["Outstanding members", summary?.outstandingMembersOnly ?? 0],
            ["Outstanding guests", summary?.outstandingGuests ?? 0],
            ["Outstanding amount", summary?.outstandingAmount ?? 0],
            ["Exported at", new Date().toISOString()],
          ],
        },
        {
          name: "By_Payment_Mode",
          headers: ["Payment Mode", "Amount", "Count"],
          rows: (collections?.byPaymentMode ?? []).map((m) => [
            m.paymentMode,
            m.amount,
            m.count,
          ]),
        },
        {
          name: "Payments",
          headers: [
            "Payment Date",
            "Member",
            "Mobile",
            "Type",
            "Category",
            "Amount",
            "Mode",
            "Reference",
          ],
          rows: paymentRows(),
        },
        {
          name: "Member_Wise",
          headers: [
            "Name",
            "Mobile",
            "Category",
            "Payments",
            "Total Paid",
            "Last Payment",
          ],
          rows: memberWiseRows(),
        },
        {
          name: "Guest_Wise",
          headers: [
            "Name",
            "Mobile",
            "Category",
            "Joining Date",
            "Payments",
            "Total Paid",
          ],
          rows: guestRows(),
        },
        {
          name: "Category_Wise",
          headers: ["Category", "Members", "Payments", "Collection", "Status"],
          rows: categoryRows(),
        },
        {
          name: "Outstanding",
          headers: [
            "Name",
            "Mobile",
            "Type",
            "Category",
            "Outstanding",
            "Payments Ever",
            "Last Payment Amount",
            "Last Payment Date",
          ],
          rows: outstandingRows(),
        },
      ];

      exportExcelWorkbook(`collectpro-reports_${filterLabel}`, sheets);
      toast.success("Downloaded all reports (Excel)");
    } catch {
      toast.error("Export failed");
    }
  };

  if (loading && !summary) {
    return <PageSkeleton />;
  }

  if (summaryError && !summary) {
    return (
      <QueryErrorState
        title="Reports unavailable"
        onRetry={() => void refetchSummary()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Reports
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Collection analytics with filters, charts, and exports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={downloadAllReportsExcel}>
            <FileSpreadsheet className="h-4 w-4" />
            Download All Reports
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              tab === "outstanding"
                ? exportOutstanding("csv")
                : exportMemberWise("csv")
            }
          >
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              tab === "outstanding"
                ? exportOutstanding("excel")
                : exportMemberWise("excel")
            }
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              tab === "outstanding"
                ? exportOutstanding("pdf")
                : exportMemberWise("pdf")
            }
          >
            <FileText className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Select
            label="Date Range"
            options={periodOptions}
            value={period}
            onChange={(e) =>
              setPeriod(e.target.value as ReportFilterParams["period"])
            }
          />
          <Select
            label="Business Category"
            options={[
              { label: "All categories", value: "" },
              ...categories.map((c) => ({ label: c.name, value: c.id })),
            ]}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          />
          <Select
            label="Member Type"
            options={[
              { label: "All types", value: "" },
              { label: "Member", value: "MEMBER" },
              { label: "Guest", value: "GUEST" },
            ]}
            value={memberType}
            onChange={(e) =>
              setMemberType(e.target.value as "" | "MEMBER" | "GUEST")
            }
          />
          <Select
            label="Payment Mode"
            options={[
              { label: "All modes", value: "" },
              { label: "Cash", value: "CASH" },
              { label: "UPI", value: "UPI" },
              { label: "Card", value: "CARD" },
              { label: "Cheque", value: "CHEQUE" },
            ]}
            value={paymentMode}
            onChange={(e) =>
              setPaymentMode(e.target.value as "" | PaymentMode)
            }
          />
          <div className="flex items-end">
            <p className="pb-2 text-xs text-slate-500">
              Filters apply to charts and tables below.
            </p>
          </div>
          {period === "custom" && (
            <>
              <Input
                label="From"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <Input
                label="To"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </>
          )}
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["overview", "Overview"],
            ["collections", "Collection Reports"],
            ["outstanding", "Outstanding"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              tab === id
                ? "bg-emerald-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Today"
              value={formatCurrency(summary?.todayCollection ?? 0)}
              hint={`${summary?.todayCount ?? 0} payments`}
              tone="emerald"
            />
            <StatCard
              title="Yesterday"
              value={formatCurrency(summary?.yesterdayCollection ?? 0)}
              hint={`${summary?.yesterdayCount ?? 0} payments`}
              tone="sky"
            />
            <StatCard
              title="Weekly"
              value={formatCurrency(summary?.weeklyCollection ?? 0)}
              hint={`${summary?.weeklyCount ?? 0} payments`}
              tone="amber"
            />
            <StatCard
              title="Monthly"
              value={formatCurrency(summary?.monthlyCollection ?? 0)}
              hint={`${summary?.monthlyCount ?? 0} payments`}
              tone="emerald"
            />
            <StatCard
              title="Yearly"
              value={formatCurrency(summary?.yearlyCollection ?? 0)}
              hint={`${summary?.yearlyCount ?? 0} payments`}
              tone="slate"
            />
          </div>

          <ReportCharts
            monthlyTrend={charts?.monthlyTrend ?? []}
            memberVsGuest={charts?.memberVsGuest ?? []}
            paymentModeDistribution={charts?.paymentModeDistribution ?? []}
            categoryDistribution={charts?.categoryDistribution ?? []}
            outstandingAmount={summary?.outstandingAmount ?? 0}
            outstandingCount={summary?.outstandingMembers ?? 0}
          />
        </div>
      )}

      {tab === "collections" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {(collections?.byPaymentMode ?? []).map((mode) => (
              <StatCard
                key={mode.paymentMode}
                title={mode.paymentMode}
                value={formatCurrency(mode.amount)}
                hint={`${mode.count} payments`}
                tone="sky"
              />
            ))}
          </div>

          <Card
            title="Member-wise Collection"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportMemberWise("excel")}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportMemberWise("csv")}
                >
                  <Download className="h-4 w-4" />
                  CSV
                </Button>
              </div>
            }
          >
            <DataTable
              columns={memberColumns}
              data={memberWise}
              loading={memberLoading}
              rowKey={(r) => r.id}
              enableColumnSearch
              emptyTitle="No member collections"
            />
          </Card>

          <Card
            title="Guest Collection"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportGuest("excel")}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportGuest("csv")}
                >
                  <Download className="h-4 w-4" />
                  CSV
                </Button>
              </div>
            }
          >
            <DataTable
              columns={guestColumns}
              data={guestReport}
              loading={guestLoading}
              rowKey={(r) => r.id}
              enableColumnSearch
              emptyTitle="No guest collections"
            />
          </Card>

          <Card
            title="Business Category Collection"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportCategory("excel")}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportCategory("csv")}
                >
                  <Download className="h-4 w-4" />
                  CSV
                </Button>
              </div>
            }
          >
            <DataTable
              columns={categoryColumns}
              data={categoryWise}
              loading={categoryLoading}
              rowKey={(r) => r.id}
              emptyTitle="No category collections"
            />
          </Card>

          <Card
            title="Payment Transactions"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportPayments("excel")}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportPayments("csv")}
                >
                  <Download className="h-4 w-4" />
                  CSV
                </Button>
              </div>
            }
          >
            <DataTable
              columns={[
                {
                  key: "paymentDate",
                  header: "Date",
                  render: (r) => formatDate(r.paymentDate),
                },
                {
                  key: "member",
                  header: "Member",
                  searchable: true,
                  searchValue: (r) => r.member?.name ?? "",
                  render: (r) => r.member?.name ?? "—",
                },
                {
                  key: "mobile",
                  header: "Mobile",
                  render: (r) => r.member?.mobile ?? "—",
                },
                {
                  key: "amount",
                  header: "Amount",
                  render: (r) => formatCurrency(r.amount),
                },
                {
                  key: "paymentMode",
                  header: "Mode",
                  render: (r) => r.paymentMode,
                },
              ]}
              data={collections?.payments ?? []}
              loading={collectionsLoading}
              rowKey={(r) => r.id}
              enableColumnSearch
              emptyTitle="No payments in this period"
            />
          </Card>
        </div>
      )}

      {tab === "outstanding" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Outstanding Members"
              value={summary?.outstandingMembersOnly ?? 0}
              tone="rose"
            />
            <StatCard
              title="Outstanding Guests"
              value={summary?.outstandingGuests ?? 0}
              tone="amber"
            />
            <StatCard
              title="Monthly Due Estimate"
              value={formatCurrency(summary?.outstandingAmount ?? 0)}
              tone="rose"
            />
          </div>

          <Card
            title="Pending Payments (Monthly Due)"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportOutstanding("excel")}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportOutstanding("csv")}
                >
                  <Download className="h-4 w-4" />
                  CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportOutstanding("pdf")}
                >
                  <FileText className="h-4 w-4" />
                  PDF
                </Button>
              </div>
            }
          >
            <DataTable
              columns={outstandingColumns}
              data={outstanding}
              loading={outstandingLoading}
              rowKey={(r) => r.id}
              selectable
              selectedKeys={selectedOutstanding}
              onSelectionChange={setSelectedOutstanding}
              enableColumnSearch
              emptyTitle="No outstanding records"
              emptyDescription="Everyone is paid up for this month."
            />
          </Card>
        </div>
      )}
    </div>
  );
}
