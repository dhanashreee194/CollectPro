import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import {
  FileText,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ConfirmDialog, Dialog } from "../../components/ui/Dialog";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { QueryErrorState, SearchBox } from "../../components/ui/Feedback";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { useMembers } from "../../hooks/useMembers";
import {
  useCreatePayment,
  useDeletePayment,
  usePayments,
  useUpdatePayment,
} from "../../hooks/usePayments";
import {
  downloadReceiptPdf,
  openEmailReceipt,
  openWhatsAppReceipt,
  printInvoice,
} from "../../lib/receipt";
import { enterpriseService } from "../../services/enterprise.service";
import { formatCurrency, formatDate, getApiErrorMessage } from "../../lib/utils";
import type { Payment, PaymentMode } from "../../types";

const paymentSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  amount: z
    .number({ error: "Amount is required" })
    .positive("Amount must be greater than zero"),
  paymentDate: z.string().min(1, "Payment date is required"),
  paymentMode: z.enum(["CASH", "UPI", "CARD", "CHEQUE"]),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

const paymentModeOptions = [
  { label: "Cash", value: "CASH" },
  { label: "UPI", value: "UPI" },
  { label: "Card", value: "CARD" },
  { label: "Cheque", value: "CHEQUE" },
];

function modeVariant(mode: PaymentMode) {
  const map: Record<PaymentMode, "success" | "info" | "warning" | "neutral"> = {
    CASH: "success",
    UPI: "info",
    CARD: "warning",
    CHEQUE: "neutral",
  };
  return map[mode];
}

function toDateInput(value?: string | null) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
}

export default function PaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode | "">("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editPayment, setEditPayment] = useState<Payment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [receiptLoadingId, setReceiptLoadingId] = useState<string | null>(null);

  const openFromQuery = searchParams.get("action") === "create";
  const isFormOpen = formOpen || openFromQuery;

  const filters = useMemo(
    () => ({
      search: search || undefined,
      paymentMode,
      from: fromDate || undefined,
      to: toDate || undefined,
      page,
      limit: 10,
    }),
    [search, paymentMode, fromDate, toDate, page]
  );

  const { data, isLoading, isError, refetch } = usePayments(filters);
  const { data: membersData } = useMembers({ limit: 100, status: "ACTIVE" });
  const createPayment = useCreatePayment();
  const updatePayment = useUpdatePayment();
  const deletePayment = useDeletePayment();

  const memberOptions = (membersData?.data ?? []).map((m) => ({
    label: `${m.name} (${m.mobile})`,
    value: m.id,
  }));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      memberId: "",
      amount: undefined as unknown as number,
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMode: "CASH",
      referenceNumber: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (editPayment) {
      reset({
        memberId: editPayment.memberId,
        amount: editPayment.amount,
        paymentDate: toDateInput(editPayment.paymentDate),
        paymentMode: editPayment.paymentMode,
        referenceNumber: editPayment.referenceNumber ?? "",
        notes: editPayment.notes ?? "",
      });
    } else if (isFormOpen) {
      reset({
        memberId: membersData?.data[0]?.id ?? "",
        amount: undefined as unknown as number,
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMode: "CASH",
        referenceNumber: "",
        notes: "",
      });
    }
  }, [editPayment, isFormOpen, membersData?.data, reset]);

  const openCreate = () => {
    setEditPayment(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (payment: Payment) => {
    setEditPayment(payment);
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditPayment(null);
    setFormError(null);
    if (openFromQuery) {
      const next = new URLSearchParams(searchParams);
      next.delete("action");
      setSearchParams(next, { replace: true });
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const payload = {
        ...values,
        referenceNumber: values.referenceNumber || undefined,
        notes: values.notes || undefined,
      };
      if (editPayment) {
        await updatePayment.mutateAsync({ id: editPayment.id, payload });
        toast.success("Payment updated successfully");
      } else {
        await createPayment.mutateAsync(payload);
        toast.success("Payment recorded successfully");
      }
      closeForm();
    } catch (error) {
      const message = getApiErrorMessage(error);
      setFormError(message);
      toast.error(message);
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePayment.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Payment deleted successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const withReceipt = async (
    payment: Payment,
    action: "pdf" | "print" | "whatsapp" | "email"
  ) => {
    setReceiptLoadingId(payment.id);
    try {
      const receipt = await enterpriseService.getReceipt(payment.id);
      if (action === "pdf") downloadReceiptPdf(receipt);
      if (action === "print") printInvoice(receipt);
      if (action === "whatsapp") {
        openWhatsAppReceipt(receipt, payment.member?.mobile);
      }
      if (action === "email") openEmailReceipt(receipt);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setReceiptLoadingId(null);
    }
  };

  const columns: Column<Payment>[] = [
    {
      key: "member",
      header: "Member",
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.member?.name ?? "—"}</p>
          <p className="text-xs text-slate-400">{row.member?.mobile}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-semibold text-slate-900">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "paymentDate",
      header: "Date",
      render: (row) => formatDate(row.paymentDate),
    },
    {
      key: "paymentMode",
      header: "Mode",
      render: (row) => (
        <Badge variant={modeVariant(row.paymentMode)}>{row.paymentMode}</Badge>
      ),
    },
    {
      key: "referenceNumber",
      header: "Reference",
      render: (row) => row.referenceNumber || "—",
    },
    {
      key: "receiptNumber",
      header: "Receipt",
      render: (row) => row.receiptNumber || "—",
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-48",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Download receipt PDF"
            loading={receiptLoadingId === row.id}
            onClick={() => void withReceipt(row, "pdf")}
          >
            <FileText className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Print invoice"
            onClick={() => void withReceipt(row, "print")}
          >
            <Printer className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="WhatsApp receipt"
            onClick={() => void withReceipt(row, "whatsapp")}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Email receipt"
            onClick={() => void withReceipt(row, "email")}
          >
            <Mail className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Edit payment"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Delete payment"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Payments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Record collections and issue receipts.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Record Payment
        </Button>
      </div>

      <Card>
        {isError ? (
          <QueryErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <div className="mb-5 grid items-end gap-3 md:grid-cols-2 xl:grid-cols-4">
              <SearchBox
                label="Search"
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search by member name or mobile..."
              />
              <Select
                label="Payment mode"
                aria-label="Filter by payment mode"
                options={[
                  { label: "All modes", value: "" },
                  ...paymentModeOptions,
                ]}
                value={paymentMode}
                onChange={(e) => {
                  setPaymentMode(e.target.value as PaymentMode | "");
                  setPage(1);
                }}
              />
              <Input
                label="From date"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
              />
              <Input
                label="To date"
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              rowKey={(row) => row.id}
              emptyTitle="No payments found"
              emptyDescription="Record a payment or adjust your filters."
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

      <Dialog
        open={isFormOpen}
        title={editPayment ? "Edit Payment" : "Record Payment"}
        onClose={closeForm}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              loading={createPayment.isPending || updatePayment.isPending}
              onClick={() => void onSubmit()}
            >
              {editPayment ? "Save Changes" : "Record Payment"}
            </Button>
          </>
        }
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => void onSubmit(e)}>
          <div className="sm:col-span-2">
            <Select
              label="Member"
              options={memberOptions}
              placeholder="Select member"
              error={errors.memberId?.message}
              {...register("memberId")}
            />
          </div>
          <Input
            label="Amount (INR)"
            type="number"
            step="0.01"
            min="0"
            error={errors.amount?.message}
            {...register("amount", { valueAsNumber: true })}
          />
          <Input
            label="Payment Date"
            type="date"
            error={errors.paymentDate?.message}
            {...register("paymentDate")}
          />
          <Select
            label="Payment Mode"
            options={paymentModeOptions}
            error={errors.paymentMode?.message}
            {...register("paymentMode")}
          />
          <Input label="Reference Number" {...register("referenceNumber")} />
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Notes</label>
            <textarea
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              rows={3}
              {...register("notes")}
            />
          </div>
          {formError && (
            <p className="sm:col-span-2 text-sm text-red-600">{formError}</p>
          )}
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Payment"
        message={`Delete payment of ${formatCurrency(deleteTarget?.amount ?? 0)} for ${deleteTarget?.member?.name}?`}
        loading={deletePayment.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
