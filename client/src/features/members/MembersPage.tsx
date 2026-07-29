import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ConfirmDialog, Dialog } from "../../components/ui/Dialog";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { QueryErrorState, SearchBox } from "../../components/ui/Feedback";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import {
  useCreateMember,
  useDeleteMember,
  useMembers,
  useRestoreMember,
  useUpdateMember,
} from "../../hooks/useMembers";
import { useCreatePayment } from "../../hooks/usePayments";
import { useCategories } from "../../hooks/useCategories";
import { can } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { formatDate, getApiErrorMessage } from "../../lib/utils";
import type { Member, MemberStatus, MemberType, PaymentMode } from "../../types";

const memberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: z
    .string()
    .min(10, "Enter a valid mobile number")
    .max(15)
    .regex(/^[0-9+\-\s]+$/, "Mobile contains invalid characters"),
  categoryId: z.string().min(1, "Category is required"),
  memberType: z.enum(["MEMBER", "GUEST"]),
  joiningDate: z.string().min(1, "Joining date is required"),
  address: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  amount: z.number().positive("Amount must be greater than zero").optional(),
  paymentDate: z.string().optional(),
  paymentMode: z.enum(["CASH", "UPI", "CARD", "CHEQUE"]).optional(),
  referenceNumber: z.string().optional(),
});

type MemberFormValues = z.infer<typeof memberSchema>;

const memberTypeOptions = [
  { label: "Member", value: "MEMBER" },
  { label: "Guest", value: "GUEST" },
];

const statusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

const paymentModeOptions: { label: string; value: PaymentMode }[] = [
  { label: "Cash", value: "CASH" },
  { label: "UPI", value: "UPI" },
  { label: "Card", value: "CARD" },
  { label: "Cheque", value: "CHEQUE" },
];

function statusVariant(status: MemberStatus) {
  return status === "ACTIVE" ? "success" : "neutral";
}

function typeVariant(type: MemberType) {
  return type === "MEMBER" ? "info" : "warning";
}

function toDateInput(value?: string | null) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
}

export default function MembersPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [memberType, setMemberType] = useState<MemberType | "">("");
  const categoryFromUrl = searchParams.get("categoryId") ?? "";
  const [categoryIdState, setCategoryId] = useState(categoryFromUrl);
  const categoryId = categoryFromUrl || categoryIdState;
  const [status, setStatus] = useState<MemberStatus | "">("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [formOpen, setFormOpen] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const openFromQuery = searchParams.get("action") === "create";
  const isFormOpen = formOpen || openFromQuery;
  const sort = sortDir === "desc" ? `${sortKey}_desc` : sortKey;
  const canRestore = can(user?.role, "members:restore");
  const canDelete = can(user?.role, "members:delete");

  const filters = useMemo(
    () => ({
      search: search || undefined,
      memberType,
      categoryId: categoryId || undefined,
      status,
      page,
      limit: 10,
      sort,
      includeDeleted: showDeleted || undefined,
    }),
    [search, memberType, categoryId, status, page, sort, showDeleted]
  );

  const { data, isLoading, isError, refetch } = useMembers(filters);
  const { data: categories = [] } = useCategories(true);
  const createMember = useCreateMember();
  const createPayment = useCreatePayment();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();
  const restoreMember = useRestoreMember();

  const categoryOptions = categories.map((c) => ({ label: c.name, value: c.id }));

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: "",
      mobile: "",
      categoryId: "",
      memberType: "MEMBER",
      joiningDate: new Date().toISOString().slice(0, 10),
      address: "",
      notes: "",
      status: "ACTIVE",
      amount: undefined,
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMode: "CASH",
      referenceNumber: "",
    },
  });

  useEffect(() => {
    if (editMember) {
      reset({
        name: editMember.name,
        mobile: editMember.mobile,
        categoryId: editMember.categoryId,
        memberType: editMember.memberType,
        joiningDate: toDateInput(editMember.joiningDate),
        address: editMember.address ?? "",
        notes: editMember.notes ?? "",
        status: editMember.status,
        amount: undefined,
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMode: "CASH",
        referenceNumber: "",
      });
    } else if (isFormOpen) {
      reset({
        name: "",
        mobile: "",
        categoryId: categories[0]?.id ?? "",
        memberType: "MEMBER",
        joiningDate: new Date().toISOString().slice(0, 10),
        address: "",
        notes: "",
        status: "ACTIVE",
        amount: undefined,
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMode: "CASH",
        referenceNumber: "",
      });
    }
  }, [editMember, isFormOpen, categories, reset]);

  const openCreate = () => {
    setEditMember(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (member: Member) => {
    setEditMember(member);
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditMember(null);
    setFormError(null);
    if (openFromQuery) {
      const next = new URLSearchParams(searchParams);
      next.delete("action");
      setSearchParams(next, { replace: true });
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const payload = {
        name: values.name,
        mobile: values.mobile,
        categoryId: values.categoryId,
        memberType: values.memberType,
        joiningDate: values.joiningDate,
        status: values.status,
        address: values.address || undefined,
        notes: values.notes || undefined,
      };
      if (editMember) {
        await updateMember.mutateAsync({ id: editMember.id, payload });
        toast.success("Member updated successfully");
      } else {
        const member = await createMember.mutateAsync(payload);
        if (values.amount && values.amount > 0) {
          await createPayment.mutateAsync({
            memberId: member.id,
            amount: values.amount,
            paymentDate: values.paymentDate || values.joiningDate,
            paymentMode: values.paymentMode ?? "CASH",
            referenceNumber: values.referenceNumber || undefined,
          });
          toast.success("Member created and payment recorded");
        } else {
          toast.success("Member created successfully");
        }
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
      const result = await deleteMember.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success(result.message || "Member removed");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleRestore = async (member: Member) => {
    try {
      const result = await restoreMember.mutateAsync(member.id);
      toast.success(result.message || "Member restored");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const columns: Column<Member>[] = [
    {
      key: "name",
      header: "Name",
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          {row.address && <p className="text-xs text-slate-400">{row.address}</p>}
        </div>
      ),
    },
    {
      key: "mobile",
      header: "Mobile",
      sortable: true,
      render: (row) => row.mobile,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => row.category?.name ?? "—",
    },
    {
      key: "memberType",
      header: "Type",
      sortable: true,
      render: (row) => (
        <Badge variant={typeVariant(row.memberType)}>
          {row.memberType === "MEMBER" ? "Member" : "Guest"}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (row) => (
        <Badge variant={statusVariant(row.status)}>
          {row.status === "ACTIVE" ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "lastPaymentDate",
      header: "Last Paid",
      render: (row) => formatDate(row.lastPaymentDate),
    },
    {
      key: "createdAt",
      header: "Created",
      sortable: true,
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-32",
      render: (row) => (
        <div className="flex gap-1">
          <Link to={`/members/${row.id}`}>
            <Button variant="ghost" size="sm" aria-label="View member">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
          {!row.deletedAt && (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Edit member"
              onClick={() => openEdit(row)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {row.deletedAt && canRestore ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Restore member"
              loading={restoreMember.isPending}
              onClick={() => void handleRestore(row)}
            >
              <RotateCcw className="h-4 w-4 text-emerald-600" />
            </Button>
          ) : (
            canDelete &&
            !row.deletedAt && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Delete member"
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Members
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage members and guests across business categories.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canRestore && (
            <Button
              variant={showDeleted ? "primary" : "outline"}
              onClick={() => {
                setShowDeleted((v) => !v);
                setPage(1);
              }}
            >
              {showDeleted ? "Showing deleted" : "Show deleted"}
            </Button>
          )}
          <Button onClick={openCreate} disabled={showDeleted}>
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </div>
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
                placeholder="Search by name or mobile..."
              />
              <Select
                label="Type"
                aria-label="Filter by member type"
                options={[{ label: "All types", value: "" }, ...memberTypeOptions]}
                value={memberType}
                onChange={(e) => {
                  setMemberType(e.target.value as MemberType | "");
                  setPage(1);
                }}
              />
              <Select
                label="Category"
                aria-label="Filter by category"
                options={[
                  { label: "All categories", value: "" },
                  ...categoryOptions,
                ]}
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
              />
              <Select
                label="Status"
                aria-label="Filter by status"
                options={[{ label: "All statuses", value: "" }, ...statusOptions]}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as MemberStatus | "");
                  setPage(1);
                }}
              />
            </div>

            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              rowKey={(row) => row.id}
              emptyTitle="No members found"
              emptyDescription="Try adjusting filters or add a new member."
              sortKey={sortKey}
              sortDir={sortDir}
              onSortChange={handleSort}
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
        title={editMember ? "Edit Member" : "Add Member"}
        onClose={closeForm}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              loading={
                createMember.isPending ||
                updateMember.isPending ||
                createPayment.isPending
              }
              onClick={() => void onSubmit()}
            >
              {editMember ? "Save Changes" : "Create Member"}
            </Button>
          </>
        }
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => void onSubmit(e)}>
          <Input label="Name" error={errors.name?.message} {...register("name")} />
          <Input label="Mobile" error={errors.mobile?.message} {...register("mobile")} />
          <Select
            label="Business Category"
            options={categoryOptions}
            placeholder="Select category"
            error={errors.categoryId?.message}
            {...register("categoryId")}
          />
          <Input
            label="Joining Date"
            type="date"
            error={errors.joiningDate?.message}
            {...register("joiningDate")}
          />

          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-medium text-slate-700">Member Type</p>
            <Controller
              name="memberType"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap gap-4">
                  {memberTypeOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50"
                    >
                      <input
                        type="radio"
                        value={option.value}
                        checked={field.value === option.value}
                        onChange={() => field.onChange(option.value)}
                        className="accent-emerald-600"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              )}
            />
            {errors.memberType && (
              <p className="mt-1 text-sm text-red-600">{errors.memberType.message}</p>
            )}
          </div>

          <Select
            label="Active Status"
            options={statusOptions}
            error={errors.status?.message}
            {...register("status")}
          />
          <div className="sm:col-span-2">
            <Input label="Address" {...register("address")} />
          </div>

          {!editMember && (
            <>
              <div className="sm:col-span-2 border-t border-slate-200 pt-4">
                <p className="text-sm font-medium text-slate-700">
                  Initial Payment{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Record a payment while adding this member.
                </p>
              </div>
              <Input
                label="Amount (INR)"
                type="number"
                step="0.01"
                min="0"
                error={errors.amount?.message}
                {...register("amount", {
                  setValueAs: (value) => {
                    if (value === "" || value === null || value === undefined) {
                      return undefined;
                    }
                    const parsed = Number(value);
                    return Number.isNaN(parsed) ? undefined : parsed;
                  },
                })}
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
            </>
          )}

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
        title="Remove Member"
        message={
          deleteTarget
            ? `Soft-delete ${deleteTarget.name}? Payment history is preserved and the member can be restored later.`
            : ""
        }
        loading={deleteMember.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
