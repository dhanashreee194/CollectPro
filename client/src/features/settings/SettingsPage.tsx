import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Moon, Pencil, Plus, Sun, Trash2, Upload } from "lucide-react";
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
import { useTheme, type ThemeMode } from "../theme/theme-context";
import { can } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { enterpriseService } from "../../services/enterprise.service";
import { getApiErrorMessage } from "../../lib/utils";
import type { BusinessCategory } from "../../types";

type Tab =
  | "categories"
  | "appearance"
  | "templates"
  | "dashboard"
  | "backup"
  | "app";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isActive: z.enum(["true", "false"]),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const DASHBOARD_WIDGETS = [
  { key: "stats", label: "Summary stats" },
  { key: "charts", label: "Charts" },
  { key: "recentMembers", label: "Recent members" },
  { key: "recentPayments", label: "Recent payments" },
  { key: "alerts", label: "Outstanding alert" },
] as const;

const tabs: { id: Tab; label: string; adminOnly?: boolean }[] = [
  { id: "categories", label: "Categories" },
  { id: "appearance", label: "Appearance" },
  { id: "templates", label: "Receipt Templates", adminOnly: true },
  { id: "dashboard", label: "Dashboard", adminOnly: true },
  { id: "backup", label: "Backup & Restore", adminOnly: true },
  { id: "app", label: "Organization", adminOnly: true },
];

function parseWidgets(raw?: string): string[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return ["stats", "charts", "recentMembers", "recentPayments", "alerts"];
  }
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const isAdmin = can(user?.role, "settings:manage");
  const canBackup = can(user?.role, "backup:manage");
  const canManageCategories = can(user?.role, "categories:manage");

  const [activeTab, setActiveTab] = useState<Tab>("categories");
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<BusinessCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessCategory | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  // Draft overrides avoid syncing query → state in an effect (cascading renders).
  const [draftOrg, setDraftOrg] = useState<string | null>(null);
  const [draftWhatsapp, setDraftWhatsapp] = useState<string | null>(null);
  const [draftEmail, setDraftEmail] = useState<string | null>(null);
  const [draftWidgets, setDraftWidgets] = useState<string[] | null>(null);
  const [restoreJson, setRestoreJson] = useState("");

  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const settingsQuery = useQuery({
    queryKey: ["app-settings"],
    queryFn: enterpriseService.getSettings,
    enabled: isAdmin,
  });

  const organizationName =
    draftOrg ?? settingsQuery.data?.organizationName ?? "CollectPro";
  const whatsappTemplate =
    draftWhatsapp ?? settingsQuery.data?.whatsappReceiptTemplate ?? "";
  const emailTemplate =
    draftEmail ?? settingsQuery.data?.emailReceiptTemplate ?? "";
  const widgets =
    draftWidgets ?? parseWidgets(settingsQuery.data?.dashboardWidgets);

  const saveSettings = useMutation({
    mutationFn: (payload: Record<string, string>) =>
      enterpriseService.updateSettings(payload),
    onSuccess: () => {
      setDraftOrg(null);
      setDraftWhatsapp(null);
      setDraftEmail(null);
      setDraftWidgets(null);
      void queryClient.invalidateQueries({ queryKey: ["app-settings"] });
      toast.success("Settings saved");
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", isActive: "true" },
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

  const visibleTabs = tabs.filter((tab) => !tab.adminOnly || isAdmin);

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
      toast.success(editCategory ? "Category updated" : "Category created");
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Category deleted");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleExportBackup = async () => {
    try {
      const data = await enterpriseService.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `collectpro-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Backup exported");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleRestoreBackup = async () => {
    try {
      const payload = JSON.parse(restoreJson);
      await enterpriseService.restoreBackup(payload);
      toast.success("Settings restored from backup");
      setRestoreJson("");
      void queryClient.invalidateQueries({ queryKey: ["app-settings"] });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Invalid backup JSON"));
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
      render: (r) =>
        canManageCategories ? (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Edit category"
              onClick={() => openEdit(r)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Delete category"
              onClick={() => setDeleteTarget(r)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Categories, theme, templates, dashboard layout, and backups.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1 dark:border-slate-800">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-t-xl px-4 py-2.5 text-sm font-medium transition ${
              activeTab === tab.id
                ? "border-b-2 border-emerald-600 text-emerald-700 dark:text-emerald-300"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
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
            canManageCategories ? (
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add Category
              </Button>
            ) : undefined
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

      {activeTab === "appearance" && (
        <Card title="Theme">
          <div className="grid max-w-lg gap-4">
            <p className="text-sm text-slate-500">
              Choose light, dark, or follow the system preference.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "system", label: "System", icon: Sun },
                ] as { id: ThemeMode; label: string; icon: typeof Sun }[]
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTheme(option.id)}
                  className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                    theme === option.id
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                  }`}
                >
                  <option.icon className="mx-auto mb-2 h-4 w-4" />
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {activeTab === "templates" && isAdmin && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="WhatsApp receipt template">
            <textarea
              className="min-h-48 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900"
              value={whatsappTemplate}
              onChange={(e) => setDraftWhatsapp(e.target.value)}
            />
            <p className="mt-2 text-xs text-slate-500">
              Placeholders: {"{{receiptNumber}} {{memberName}} {{amount}} {{paymentDate}} {{paymentMode}}"}
            </p>
            <Button
              className="mt-4"
              loading={saveSettings.isPending}
              onClick={() =>
                saveSettings.mutate({ whatsappReceiptTemplate: whatsappTemplate })
              }
            >
              Save WhatsApp template
            </Button>
          </Card>
          <Card title="Email receipt template">
            <textarea
              className="min-h-48 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900"
              value={emailTemplate}
              onChange={(e) => setDraftEmail(e.target.value)}
            />
            <Button
              className="mt-4"
              loading={saveSettings.isPending}
              onClick={() =>
                saveSettings.mutate({ emailReceiptTemplate: emailTemplate })
              }
            >
              Save email template
            </Button>
          </Card>
        </div>
      )}

      {activeTab === "dashboard" && isAdmin && (
        <Card title="Dashboard widgets">
          <div className="space-y-3">
            {DASHBOARD_WIDGETS.map((widget) => (
              <label
                key={widget.key}
                className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700"
              >
                <input
                  type="checkbox"
                  className="accent-emerald-600"
                  checked={widgets.includes(widget.key)}
                  onChange={(e) => {
                    setDraftWidgets((prev) => {
                      const current = prev ?? widgets;
                      return e.target.checked
                        ? [...current, widget.key]
                        : current.filter((w) => w !== widget.key);
                    });
                  }}
                />
                {widget.label}
              </label>
            ))}
          </div>
          <Button
            className="mt-4"
            loading={saveSettings.isPending}
            onClick={() =>
              saveSettings.mutate({
                dashboardWidgets: JSON.stringify(widgets),
              })
            }
          >
            Save dashboard layout
          </Button>
        </Card>
      )}

      {activeTab === "backup" && canBackup && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Export backup">
            <p className="mb-4 text-sm text-slate-500">
              Download a JSON snapshot of users metadata, categories, members,
              payments, and settings.
            </p>
            <Button onClick={() => void handleExportBackup()}>
              <Download className="h-4 w-4" />
              Export backup
            </Button>
          </Card>
          <Card title="Restore settings">
            <p className="mb-4 text-sm text-slate-500">
              Paste a backup JSON to restore application settings safely (non-destructive).
            </p>
            <textarea
              className="min-h-40 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              placeholder='{ "settings": { ... } }'
              value={restoreJson}
              onChange={(e) => setRestoreJson(e.target.value)}
            />
            <Button
              className="mt-4"
              variant="outline"
              onClick={() => void handleRestoreBackup()}
            >
              <Upload className="h-4 w-4" />
              Restore settings
            </Button>
          </Card>
        </div>
      )}

      {activeTab === "app" && isAdmin && (
        <Card title="Organization">
          <div className="grid max-w-md gap-4">
            <Input
              label="Organization Name"
              value={organizationName}
              onChange={(e) => setDraftOrg(e.target.value)}
            />
            <Input label="Currency" value="INR (₹)" readOnly disabled />
            <Input label="Date Format" value="DD MMM YYYY (en-IN)" readOnly disabled />
            <Button
              loading={saveSettings.isPending}
              onClick={() =>
                saveSettings.mutate({ organizationName })
              }
            >
              Save organization
            </Button>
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
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900"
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
