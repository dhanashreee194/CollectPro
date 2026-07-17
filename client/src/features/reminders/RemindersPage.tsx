import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { QueryErrorState } from "../../components/ui/Feedback";
import { enterpriseService, type Reminder } from "../../services/enterprise.service";
import { formatDate, getApiErrorMessage } from "../../lib/utils";

export default function RemindersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["reminders", page],
    queryFn: () => enterpriseService.listReminders({ page, limit: 10 }),
  });

  const generate = useMutation({
    mutationFn: () => enterpriseService.generateReminders(),
    onSuccess: async (result) => {
      toast.success(result.message || "Reminders generated");
      await queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const markSent = useMutation({
    mutationFn: (id: string) => enterpriseService.updateReminderStatus(id, "SENT"),
    onSuccess: async () => {
      toast.success("Marked as sent");
      await queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  const columns: Column<Reminder>[] = [
    { key: "member", header: "Member", render: (r) => r.member.name },
    { key: "mobile", header: "Mobile", render: (r) => r.member.mobile },
    { key: "dueDate", header: "Due", render: (r) => formatDate(r.dueDate) },
    { key: "channel", header: "Channel", render: (r) => r.channel },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge
          variant={
            r.status === "SENT" ? "success" : r.status === "PENDING" ? "warning" : "neutral"
          }
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) =>
        r.status === "PENDING" ? (
          <Button size="sm" variant="outline" onClick={() => markSent.mutate(r.id)}>
            Mark Sent
          </Button>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Payment Reminders
          </h2>
          <p className="text-sm text-slate-500">
            Generate WhatsApp-ready reminders for outstanding members.
          </p>
        </div>
        <Button loading={generate.isPending} onClick={() => generate.mutate()}>
          Generate Due Reminders
        </Button>
      </div>

      <Card>
        {isError ? (
          <QueryErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              rowKey={(r) => r.id}
              emptyTitle="No reminders yet"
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
