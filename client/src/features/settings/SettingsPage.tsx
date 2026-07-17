import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ConfirmDialog, Dialog } from "../../components/ui/Dialog";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "../../hooks/useCategories";
import { authService } from "../../services/auth.service";
import type { BusinessCategory } from "../../types";

type Tab = "categories" | "profile" | "password" | "app";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isActive: z.enum(["true", "false"]),
});

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type CategoryFormValues = z.infer<typeof categorySchema>;
type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

const tabs: { id: Tab; label: string }[] = [
  { id: "categories", label: "Business Categories" },
  { id: "profile", label: "Admin Profile" },
  { id: "password", label: "Password" },
  { id: "app", label: "Application Settings" },
];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("categories");
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<BusinessCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessCategory | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const { user, setUser } = useAuth();
  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", isActive: "true" },
  });

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (editCategory) {
      reset({
        name: editCategory.name,
        description: editCategory.description ?? "",
        isActive: editCategory.isActive ? "true" : "false",
      });
    } else {
      reset({ name: "", description: "", isActive: "true" });
    }
  }, [editCategory, reset]);

  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name,
        email: user.email,
      });
    }
  }, [user, resetProfile]);

  const openCreate = () => {
    setEditCategory(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (category: BusinessCategory) => {
    setEditCategory(category);
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditCategory(null);
    setFormError(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        isActive: values.isActive === "true",
      };
      if (editCategory) {
        await updateCategory.mutateAsync({ id: editCategory.id, payload });
      } else {
        await createCategory.mutateAsync(payload);
      }
      closeForm();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  });

  const onProfileSubmit = handleProfileSubmit(async (values) => {
    setProfileError(null);
    setProfileMessage(null);
    setProfileSaving(true);
    try {
      const { user: updated } = await authService.updateProfile(values);
      setUser(updated);
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  });

  const onPasswordSubmit = handlePasswordSubmit(async (values) => {
    setPasswordError(null);
    setPasswordMessage(null);
    setPasswordSaving(true);
    try {
      const result = await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      resetPassword();
      setPasswordMessage(result.message || "Password updated successfully.");
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setPasswordSaving(false);
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const categoryColumns: Column<BusinessCategory>[] = [
    { key: "name", header: "Name", render: (r) => r.name },
    {
      key: "description",
      header: "Description",
      render: (r) => r.description || "—",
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage categories, profile, and application preferences.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-t-xl px-4 py-2.5 text-sm font-medium transition ${
              activeTab === tab.id
                ? "border-b-2 border-emerald-600 text-emerald-700"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "categories" && (
        <Card
          title="Business Categories"
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          }
        >
          <DataTable
            columns={categoryColumns}
            data={categories}
            loading={isLoading}
            rowKey={(r) => r.id}
            emptyTitle="No categories yet"
            emptyDescription="Create a business category to assign members."
          />
        </Card>
      )}

      {activeTab === "profile" && (
        <Card title="Admin Profile">
          <form
            className="grid max-w-md gap-4"
            onSubmit={(e) => void onProfileSubmit(e)}
          >
            <Input
              label="Name"
              error={profileErrors.name?.message}
              {...registerProfile("name")}
            />
            <Input
              label="Email"
              type="email"
              error={profileErrors.email?.message}
              {...registerProfile("email")}
            />
            <div>
              <p className="text-sm text-slate-500">Role</p>
              <p className="mt-1 text-sm font-medium capitalize text-slate-900">
                {user?.role?.toLowerCase() ?? "—"}
              </p>
            </div>
            {profileError && (
              <p className="text-sm text-red-600">{profileError}</p>
            )}
            {profileMessage && (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {profileMessage}
              </p>
            )}
            <div>
              <Button type="submit" loading={profileSaving}>
                Save Profile
              </Button>
            </div>
          </form>
        </Card>
      )}

      {activeTab === "password" && (
        <Card title="Change Password">
          <form
            className="max-w-md space-y-4"
            onSubmit={(e) => void onPasswordSubmit(e)}
          >
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              error={passwordErrors.currentPassword?.message}
              {...registerPassword("currentPassword")}
            />
            <Input
              label="New Password"
              type="password"
              autoComplete="new-password"
              error={passwordErrors.newPassword?.message}
              {...registerPassword("newPassword")}
            />
            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              error={passwordErrors.confirmPassword?.message}
              {...registerPassword("confirmPassword")}
            />
            {passwordError && (
              <p className="text-sm text-red-600">{passwordError}</p>
            )}
            {passwordMessage && (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {passwordMessage}
              </p>
            )}
            <Button type="submit" loading={passwordSaving}>
              Update Password
            </Button>
          </form>
        </Card>
      )}

      {activeTab === "app" && (
        <Card title="Application Settings">
          <div className="grid max-w-md gap-4">
            <Input label="Organization Name" value="CollectPro" readOnly disabled />
            <Input label="Currency" value="INR (₹)" readOnly disabled />
            <Input label="Date Format" value="DD MMM YYYY (en-IN)" readOnly disabled />
            <p className="text-sm text-slate-500">
              Organization defaults are fixed for this release and apply across
              members, payments, and reports.
            </p>
          </div>
        </Card>
      )}

      <Dialog
        open={formOpen}
        title={editCategory ? "Edit Category" : "Add Category"}
        onClose={closeForm}
        footer={
          <>
            <Button variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              loading={createCategory.isPending || updateCategory.isPending}
              onClick={() => void onSubmit()}
            >
              {editCategory ? "Save Changes" : "Create Category"}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <Input label="Name" error={errors.name?.message} {...register("name")} />
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              rows={3}
              {...register("description")}
            />
          </div>
          <Select
            label="Status"
            options={[
              { label: "Active", value: "true" },
              { label: "Inactive", value: "false" },
            ]}
            error={errors.isActive?.message}
            {...register("isActive")}
          />
          {formError && <p className="text-sm text-red-600">{formError}</p>}
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories with members cannot be removed.`}
        loading={deleteCategory.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
