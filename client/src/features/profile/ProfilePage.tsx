import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { useAuth } from "../auth/AuthContext";
import { authService } from "../../services/auth.service";
import { getApiErrorMessage } from "../../lib/utils";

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

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

/** Read an image file as a compact data URL for avatar storage. */
function readAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }
    if (file.size > 1_500_000) {
      reject(new Error("Avatar must be under 1.5MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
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
    if (user) {
      resetProfile({ name: user.name, email: user.email });
    }
  }, [user, resetProfile]);

  const onProfileSubmit = handleProfileSubmit(async (values) => {
    setProfileSaving(true);
    try {
      const { user: updated } = await authService.updateProfile(values);
      setUser(updated);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  });

  const onPasswordSubmit = handlePasswordSubmit(async (values) => {
    setPasswordSaving(true);
    try {
      const result = await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      resetPassword();
      toast.success(result.message || "Password updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setPasswordSaving(false);
    }
  });

  const onAvatarChange = async (file?: File | null) => {
    if (!file) return;
    setAvatarSaving(true);
    try {
      const avatarUrl = await readAvatarFile(file);
      const { user: updated } = await authService.updateProfile({ avatarUrl });
      setUser(updated);
      toast.success("Avatar updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setAvatarSaving(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Profile
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account details, avatar, and password.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Account">
          <div className="mb-6 flex items-center gap-4">
            <div className="relative">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-emerald-100"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-xl font-semibold text-emerald-700">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <button
                type="button"
                className="absolute -bottom-1 -right-1 rounded-full bg-emerald-600 p-1.5 text-white shadow"
                onClick={() => fileRef.current?.click()}
                aria-label="Upload avatar"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void onAvatarChange(e.target.files?.[0])}
              />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {user?.name}
              </p>
              <p className="text-sm capitalize text-slate-500">{user?.role?.toLowerCase()}</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                loading={avatarSaving}
                onClick={() => fileRef.current?.click()}
              >
                Change avatar
              </Button>
            </div>
          </div>

          <form className="grid gap-4" onSubmit={(e) => void onProfileSubmit(e)}>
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
            <Button type="submit" loading={profileSaving}>
              Save profile
            </Button>
          </form>
        </Card>

        <Card title="Change password">
          <form className="space-y-4" onSubmit={(e) => void onPasswordSubmit(e)}>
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
            <Button type="submit" loading={passwordSaving}>
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
