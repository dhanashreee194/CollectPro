import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ConfirmDialog, Dialog } from "../../components/ui/Dialog";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { useMember } from "../../hooks/useMembers";
import {
  useDeletePayment,
  useUpdatePayment,
} from "../../hooks/usePayments";
import { formatCurrency, formatDate, getApiErrorMessage } from "../../lib/utils";
import type { Payment } from "../../types";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const paymentSchema = z.object({
  amount: z.number().positive("Amount must be greater than zero"),
  paymentDate: z.string().min(1),
  paymentMode: z.enum(["CASH", "UPI", "CARD", "CHEQUE"]),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: member, isLoading, isError } = useMember(id ?? null);
  const updatePayment = useUpdatePayment();
  const deletePayment = useDeletePayment();
  const [editPayment, setEditPayment] = useState<Payment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
  });

  const payments = useMemo(() => member?.payments ?? [], [member]);

  const openEdit = (payment: Payment) => {
    setEditPayment(payment);
    reset({
      amount: payment.amount,
      paymentDate: payment.paymentDate.slice(0, 10),
      paymentMode: payment.paymentMode,
      referenceNumber: payment.referenceNumber ?? "",
      notes: payment.notes ?? "",
    });
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!editPayment) return;
    try {
      await updatePayment.mutateAsync({
        id: editPayment.id,
        payload: {
          ...values,
          referenceNumber: values.referenceNumber || undefined,
          notes: values.notes || undefined,
        },
      });
      toast.success("Payment updated");
      setEditPayment(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePayment.mutateAsync(deleteTarget.id);
      toast.success("Payment deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const columns: Column<Payment>[] = [
    {
      key: "paymentDate",
      header: "Date",
      render: (r) => formatDate(r.paymentDate),
    },
    {
      key: "amount",
      header: "Amount",
      render: (r) => (
        <span className="font-semibold">{formatCurrency(r.amount)}</span>
      ),
    },
    {
      key: "paymentMode",
      header: "Mode",
      render: (r) => <Badge>{r.paymentMode}</Badge>,
    },
    {
      key: "referenceNumber",
      header: "Reference",
      render: (r) => r.referenceNumber || "—",
    },
    {
      key: "notes",
      header: "Notes",
      render: (r) => r.notes || "—",
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-24",
      render: (r) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) return <PageSkeleton />;

  if (isError || !member) {
    return (
      <Card>
        <div className="space-y-3 py-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">Member not found</h2>
          <Button variant="outline" onClick={() => navigate("/members")}>
            Back to Members
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/members">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{member.name}</h2>
            <p className="text-sm text-slate-500">{member.mobile}</p>
          </div>
        </div>
        <Link to="/payments?action=create">
          <Button size="sm">Record Payment</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">Total Paid</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatCurrency(member.totalPaid ?? 0)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Outstanding</p>
          <p className="mt-2 text-2xl font-bold text-rose-600">
            {formatCurrency(member.outstandingAmount ?? 0)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Last Payment</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {formatDate(member.lastPaymentDate)}
          </p>
          <p className="text-sm text-slate-500">
            {member.lastPaymentAmount != null
              ? formatCurrency(member.lastPaymentAmount)
              : "—"}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Payments</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {payments.length}
          </p>
        </Card>
      </div>

      <Card title="Member Information">
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-slate-500">Category</p>
            <p className="font-medium">{member.category.name}</p>
          </div>
          <div>
            <p className="text-slate-500">Type</p>
            <Badge variant={member.memberType === "MEMBER" ? "info" : "warning"}>
              {member.memberType}
            </Badge>
          </div>
          <div>
            <p className="text-slate-500">Status</p>
            <Badge variant={member.status === "ACTIVE" ? "success" : "neutral"}>
              {member.status}
            </Badge>
          </div>
          <div>
            <p className="text-slate-500">Joined</p>
            <p className="font-medium">{formatDate(member.joiningDate)}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-slate-500">Address</p>
            <p className="font-medium">{member.address || "—"}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-slate-500">Notes</p>
            <p className="font-medium">{member.notes || "—"}</p>
          </div>
        </div>
      </Card>

      <Card title="Payment History">
        <DataTable
          columns={columns}
          data={payments}
          rowKey={(r) => r.id}
          emptyTitle="No payments yet"
          emptyDescription="Record a payment for this member to see history."
        />
      </Card>

      <Dialog
        open={Boolean(editPayment)}
        title="Edit Payment"
        onClose={() => setEditPayment(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditPayment(null)}>
              Cancel
            </Button>
            <Button loading={updatePayment.isPending} onClick={() => void onSubmit()}>
              Save
            </Button>
          </>
        }
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => void onSubmit(e)}>
          <Input
            label="Amount"
            type="number"
            step="0.01"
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
            options={[
              { label: "Cash", value: "CASH" },
              { label: "UPI", value: "UPI" },
              { label: "Card", value: "CARD" },
              { label: "Cheque", value: "CHEQUE" },
            ]}
            error={errors.paymentMode?.message}
            {...register("paymentMode")}
          />
          <Input label="Reference" {...register("referenceNumber")} />
          <div className="sm:col-span-2">
            <Input label="Notes" {...register("notes")} />
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Payment"
        message={`Delete payment of ${formatCurrency(deleteTarget?.amount ?? 0)}?`}
        loading={deletePayment.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
