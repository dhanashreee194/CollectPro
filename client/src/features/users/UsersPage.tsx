import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { DataTable, Pagination, type Column } from "../../components/ui/DataTable";
import { Dialog } from "../../components/ui/Dialog";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { QueryErrorState, SearchBox } from "../../components/ui/Feedback";
import {
  enterpriseService,
  type AppUser,
} from "../../services/enterprise.service";
import { getApiErrorMessage } from "../../lib/utils";

const userSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["ADMIN", "STAFF"]),
});

type UserFormValues = z.infer<typeof userSchema>;

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const params = useMemo(
    () => ({
      search: search || undefined,
      role: role || undefined,
      page,
      limit: 10,
    }),
    [search, role, page]
  );

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["users", params],
    queryFn: () => enterpriseService.listUsers(params),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "STAFF",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: UserFormValues) => enterpriseService.createUser(values),
    onSuccess: async () => {
      toast.success("User created");
      setOpen(false);
      reset();
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      enterpriseService.updateUser(id, { isActive }),
    onSuccess: async () => {
      toast.success("User updated");
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const onCreate = handleSubmit((values) => {
    createMutation.mutate(values);
  });

  const columns: Column<AppUser>[] = [
    { key: "name", header: "Name", render: (r) => r.name },
    { key: "email", header: "Email", render: (r) => r.email },
    {
      key: "role",
      header: "Role",
      render: (r) => (
        <Badge variant={r.role === "ADMIN" ? "info" : "neutral"}>{r.role}</Badge>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (r) => (
        <Badge variant={r.isActive ? "success" : "danger"}>
          {r.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          aria-label={r.isActive ? "Deactivate user" : "Activate user"}
          onClick={() =>
            toggleActive.mutate({ id: r.id, isActive: !r.isActive })
          }
        >
          {r.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            User Management
          </h2>
          <p className="text-sm text-slate-500">
            Admin and staff accounts with roles.
          </p>
        </div>
        <Button
          onClick={() => {
            reset();
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      <Card>
        {isError ? (
          <QueryErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <div className="mb-4 grid gap-3 md:grid-cols-2">
              <SearchBox
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search name or email"
              />
              <Select
                aria-label="Filter by role"
                options={[
                  { label: "All roles", value: "" },
                  { label: "Admin", value: "ADMIN" },
                  { label: "Staff", value: "STAFF" },
                ]}
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              rowKey={(r) => r.id}
              emptyTitle="No users found"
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
        open={open}
        title="Create User"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={createMutation.isPending}
              onClick={() => void onCreate()}
            >
              Create
            </Button>
          </>
        }
      >
        <form className="space-y-3" onSubmit={(e) => void onCreate(e)}>
          <Input
            label="Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Select
            label="Role"
            options={[
              { label: "Staff", value: "STAFF" },
              { label: "Admin", value: "ADMIN" },
            ]}
            error={errors.role?.message}
            {...register("role")}
          />
        </form>
      </Dialog>
    </div>
  );
}
