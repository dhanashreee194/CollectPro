import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "../../components/ui/Card";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { Loader, QueryErrorState } from "../../components/ui/Feedback";
import { enterpriseService, type AuditLog } from "../../services/enterprise.service";
import { formatDate } from "../../lib/utils";

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["audit", page],
    queryFn: () => enterpriseService.getAuditLogs({ page, limit: 20 }),
  });
  const {
    data: timeline = [],
    isLoading: timelineLoading,
    isError: timelineError,
    refetch: refetchTimeline,
  } = useQuery({
    queryKey: ["timeline"],
    queryFn: () => enterpriseService.getTimeline(),
  });

  const columns: Column<AuditLog>[] = [
    { key: "createdAt", header: "When", render: (r) => formatDate(r.createdAt) },
    { key: "action", header: "Action", render: (r) => r.action },
    { key: "entity", header: "Entity", render: (r) => r.entity },
    { key: "user", header: "User", render: (r) => r.user?.name || "System" },
    { key: "details", header: "Details", render: (r) => r.details || "—" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Audit Logs
        </h2>
        <p className="text-sm text-slate-500">
          Security trail and activity timeline across the system.
        </p>
      </div>

      <Card title="Activity Timeline">
        {timelineError ? (
          <QueryErrorState onRetry={() => void refetchTimeline()} />
        ) : timelineLoading ? (
          <Loader label="Loading timeline..." />
        ) : timeline.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No recent activity yet.
          </p>
        ) : (
          <ol className="space-y-3">
            {timeline.slice(0, 12).map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700"
              >
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {item.action} · {item.entity}
                </p>
                <p className="text-xs text-slate-500">
                  {item.user?.name || "System"} · {formatDate(item.createdAt)}
                </p>
                {item.details && (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {item.details}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card title="Audit Log Table">
        {isError ? (
          <QueryErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              rowKey={(r) => r.id}
              emptyTitle="No audit events yet"
            />
            {data?.pagination && (
              <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </Card>
    </div>
  );
}
