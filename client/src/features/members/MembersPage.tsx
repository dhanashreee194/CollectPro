import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ConfirmDialog, Dialog } from "../../components/ui/Dialog";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { SearchBox } from "../../components/ui/Feedback";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import {
  useCreateMember,
  useDeleteMember,
  useMember,
  useMembers,
  useUpdateMember,
} from "../../hooks/useMembers";
import { useCategories } from "../../hooks/useCategories";
import { formatDate } from "../../lib/utils";
import type { Member, MemberStatus, MemberType } from "../../types";
import axios from "axios";

const memberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: z.string().min(10, "Enter a valid mobile number").max(15),
  categoryId: z.string().min(1, "Category is required"),
  memberType: z.enum(["MEMBER", "GUEST"]),
  joiningDate: z.string().min(1, "Joining date is required"),
  address: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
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

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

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
  const [search, setSearch] = useState("");
  const [memberType, setMemberType] = useState<MemberType | "">("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<MemberStatus | "">("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filters = useMemo(
    () => ({
      search: search || undefined,
      memberType,
      categoryId: categoryId || undefined,
      status,
      page,
      limit: 10,
    }),
    [search, memberType, categoryId, status, page]
  );

  const { data, isLoading } = useMembers(filters);
  const { data: categories = [] } = useCategories(true);
  const { data: viewedMember, isLoading: viewLoading } = useMember(viewId);
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();

  const categoryOptions = categories.map((c) => ({ label: c.name, value: c.id }));

  const {
    register,
    handleSubmit,
    reset,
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
      });
    } else if (formOpen) {
      reset({
        name: "",
        mobile: "",
        categoryId: categories[0]?.id ?? "",
        memberType: "MEMBER",
        joiningDate: new Date().toISOString().slice(0, 10),
        address: "",
        notes: "",
        status: "ACTIVE",
      });
    }
  }, [editMember, formOpen, categories, reset]);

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
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const payload = {
        ...values,
        address: values.address || undefined,
        notes: values.notes || undefined,
      };
      if (editMember) {
        await updateMember.mutateAsync({ id: editMember.id, payload });
      } else {
        await createMember.mutateAsync(payload);
      }
      closeForm();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMember.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const columns: Column<Member>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          {row.address && <p className="text-xs text-slate-400">{row.address}</p>}
        </div>
      ),
    },
    { key: "mobile", header: "Mobile", render: (row) => row.mobile },
    {
      key: "category",
      header: "Category",
      render: (row) => row.category.name,
    },
    {
      key: "memberType",
      header: "Type",
      render: (row) => (
        <Badge variant={typeVariant(row.memberType)}>
          {row.memberType === "MEMBER" ? "Member" : "Guest"}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={statusVariant(row.status)}>
          {row.status === "ACTIVE" ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "joiningDate",
      header: "Joining Date",
      render: (row) => formatDate(row.joiningDate),
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-32",
      render: (row) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            aria-label="View member"
            onClick={() => setViewId(row.id)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Edit member"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Delete member"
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
          <h2 className="text-2xl font-bold text-slate-900">Members</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage members and guests across business categories.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      <Card>
        <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by name or mobile..."
          />
          <Select
            options={[{ label: "All types", value: "" }, ...memberTypeOptions]}
            value={memberType}
            onChange={(e) => {
              setMemberType(e.target.value as MemberType | "");
              setPage(1);
            }}
          />
          <Select
            options={[{ label: "All categories", value: "" }, ...categoryOptions]}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
          />
          <Select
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
        />

        {data?.pagination && (
          <Pagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>

      <Dialog
        open={formOpen}
        title={editMember ? "Edit Member" : "Add Member"}
        onClose={closeForm}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              loading={createMember.isPending || updateMember.isPending}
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
            label="Category"
            options={categoryOptions}
            placeholder="Select category"
            error={errors.categoryId?.message}
            {...register("categoryId")}
          />
          <Select
            label="Member Type"
            options={memberTypeOptions}
            error={errors.memberType?.message}
            {...register("memberType")}
          />
          <Input
            label="Joining Date"
            type="date"
            error={errors.joiningDate?.message}
            {...register("joiningDate")}
          />
          <Select
            label="Status"
            options={statusOptions}
            error={errors.status?.message}
            {...register("status")}
          />
          <div className="sm:col-span-2">
            <Input label="Address" {...register("address")} />
          </div>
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

      <Dialog
        open={Boolean(viewId)}
        title="Member Details"
        onClose={() => setViewId(null)}
        size="lg"
      >
        {viewLoading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : viewedMember ? (
          <div className="space-y-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-slate-500">Name</p>
                <p className="font-medium text-slate-900">{viewedMember.name}</p>
              </div>
              <div>
                <p className="text-slate-500">Mobile</p>
                <p className="font-medium text-slate-900">{viewedMember.mobile}</p>
              </div>
              <div>
                <p className="text-slate-500">Category</p>
                <p className="font-medium text-slate-900">{viewedMember.category.name}</p>
              </div>
              <div>
                <p className="text-slate-500">Type</p>
                <Badge variant={typeVariant(viewedMember.memberType)}>
                  {viewedMember.memberType}
                </Badge>
              </div>
              <div>
                <p className="text-slate-500">Status</p>
                <Badge variant={statusVariant(viewedMember.status)}>
                  {viewedMember.status}
                </Badge>
              </div>
              <div>
                <p className="text-slate-500">Joining Date</p>
                <p className="font-medium text-slate-900">
                  {formatDate(viewedMember.joiningDate)}
                </p>
              </div>
            </div>
            {viewedMember.address && (
              <div>
                <p className="text-slate-500">Address</p>
                <p className="text-slate-900">{viewedMember.address}</p>
              </div>
            )}
            {viewedMember.notes && (
              <div>
                <p className="text-slate-500">Notes</p>
                <p className="text-slate-900">{viewedMember.notes}</p>
              </div>
            )}
            {viewedMember.payments.length > 0 && (
              <div>
                <p className="mb-2 font-medium text-slate-900">Recent Payments</p>
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {viewedMember.payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="flex items-center justify-between px-4 py-2.5"
                    >
                      <span className="text-slate-600">{formatDate(payment.paymentDate)}</span>
                      <span className="font-medium text-slate-900">
                        ₹{payment.amount.toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Member"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This will also remove their payment records.`}
        loading={deleteMember.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
