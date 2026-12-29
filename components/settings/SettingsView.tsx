"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldCheck,
  Sliders,
  User as UserIcon,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SupabaseNotice } from "@/components/ui/SupabaseNotice";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { usePreferences } from "@/hooks/usePreferences";
import { signOut, updatePassword, updateUserProfile } from "@/services/auth.service";
import { uploadAvatarImage } from "@/services/storage.service";
import { PLAN_LABELS } from "@/lib/constants";
import { validateDisplayName, validatePassword } from "@/lib/validation";
import { cn, getInitials } from "@/lib/utils";
import type { ThemePreference } from "@/types";

type SettingsTab = "account" | "security" | "connected" | "preferences";

export function SettingsView() {
  const router = useRouter();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { user, profile, avatarUrl, configured, refreshProfile } = useAuth();
  const { theme, reducedMotion, setTheme, setReducedMotion } = usePreferences();

  const [activeTab, setActiveTab] = useState<SettingsTab>("account");
  const [displayName, setDisplayName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setDisplayName(
      profile?.full_name ||
        (user?.user_metadata?.full_name as string | undefined) ||
        "",
    );
  }, [profile, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const err = validateDisplayName(displayName);
    if (err) {
      toast.push({ type: "error", title: "Invalid name", description: err });
      return;
    }

    setSavingProfile(true);
    const res = await updateUserProfile(user.id, { full_name: displayName.trim() });
    setSavingProfile(false);

    if (res.error) {
      toast.push({ type: "error", title: "Update failed", description: res.error });
      return;
    }

    toast.push({ type: "success", title: "Profile updated" });
    await refreshProfile();
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file || !user) return;
    setUploadingAvatar(true);
    const res = await uploadAvatarImage(user.id, file);
    if (res.error || !res.data) {
      setUploadingAvatar(false);
      toast.push({
        type: "error",
        title: "Avatar upload failed",
        description: res.error ?? undefined,
      });
      return;
    }

    const saveRes = await updateUserProfile(user.id, { avatar_url: res.data.path });
    setUploadingAvatar(false);
    if (saveRes.error) {
      toast.push({ type: "error", title: "Profile save failed", description: saveRes.error });
      return;
    }

    toast.push({ type: "success", title: "Profile photo updated" });
    await refreshProfile();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validatePassword(newPassword);
    if (err) {
      toast.push({ type: "error", title: "Weak password", description: err });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.push({ type: "error", title: "Passwords do not match" });
      return;
    }

    setSavingPassword(true);
    const res = await updatePassword(newPassword);
    setSavingPassword(false);

    if (res.error) {
      toast.push({ type: "error", title: "Password change failed", description: res.error });
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    toast.push({ type: "success", title: "Password updated securely" });
  };

  const handleThemeChange = async (next: ThemePreference) => {
    setTheme(next);
    if (user) {
      await updateUserProfile(user.id, { theme_preference: next });
    }
  };

  const handleMotionChange = async (next: boolean) => {
    setReducedMotion(next);
    if (user) {
      await updateUserProfile(user.id, { reduced_motion: next });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const providers = (user?.identities ?? []).map((i) => i.provider);
  const shownName = displayName || user?.email?.split("@")[0] || "Vault Member";

  return (
    <div className="space-y-6">
      {!configured && <SupabaseNotice />}

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
          Profile Settings
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-ink-muted">
          Manage your account settings, security, connected OAuth providers, and preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT PROFILE CARD */}
        <GlassCard className="lg:col-span-4 p-6 flex flex-col items-center text-center h-fit">
          <div className="relative mb-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={shownName}
                className="h-24 w-24 rounded-full object-cover ring-2 ring-blue-400/50 shadow-glow-blue"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 font-display text-3xl font-extrabold text-white ring-2 ring-blue-400/45 shadow-glow-blue">
                {getInitials(shownName)}
              </div>
            )}
            <button
              type="button"
              disabled={!user || uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change photo"
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white border border-white/25 hover:bg-blue-500 transition disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
            />
          </div>

          <Button
            variant="glass"
            size="sm"
            loading={uploadingAvatar}
            disabled={!user}
            onClick={() => fileInputRef.current?.click()}
          >
            Change Photo
          </Button>

          <h2 className="mt-4 font-display text-lg font-bold text-ink">{shownName}</h2>
          <p className="text-xs text-ink-muted break-all">{user?.email ?? "Not signed in"}</p>

          <div className="mt-3">
            <Badge tone="emerald">
              <CheckCircle2 className="h-3 w-3" />
              {user?.email_confirmed_at ? "Verified" : "Active"}
            </Badge>
          </div>
        </GlassCard>

        {/* RIGHT SETTINGS TABS */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "account", label: "Account Info", icon: UserIcon },
              { id: "security", label: "Security", icon: KeyRound },
              { id: "connected", label: "Connected Accounts", icon: ShieldCheck },
              { id: "preferences", label: "Preferences", icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as SettingsTab)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition border",
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-indigo-500 text-white border-blue-300/40 shadow-glow-blue"
                      : "glass-card text-ink-muted hover:text-ink border-white/10",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <GlassCard className="p-6 space-y-5">
            {activeTab === "account" && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                  Account Information
                </h3>
                <Input
                  label="Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  disabled={!user}
                />
                <Input
                  label="Email Address"
                  value={user?.email ?? ""}
                  disabled
                />
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/45 p-4">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">Storage Plan</p>
                    <p className="text-sm font-bold text-ink mt-0.5">
                      {PLAN_LABELS[profile?.plan_tier ?? "free"]}
                    </p>
                  </div>
                  <Badge tone="violet">Active Plan</Badge>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" loading={savingProfile} disabled={!user}>
                    Save Changes
                  </Button>
                </div>
              </form>
            )}

            {activeTab === "security" && (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                  Security &amp; Password
                </h3>
                <Input
                  label="New Password"
                  type="password"
                  allowPasswordToggle
                  placeholder="Min 8 characters with letters & numbers"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={!user}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  allowPasswordToggle
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={!user}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={!user}
                    leftIcon={<LogOut className="h-4 w-4" />}
                    onClick={() => void handleSignOut()}
                  >
                    Sign Out
                  </Button>
                  <Button type="submit" loading={savingPassword} disabled={!user}>
                    Update Password
                  </Button>
                </div>
              </form>
            )}

            {activeTab === "connected" && (
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                  Connected Accounts
                </h3>
                <p className="text-xs text-ink-muted">
                  OAuth providers linked through Supabase Auth for your account.
                </p>
                <div className="space-y-2.5">
                  {(["google", "github", "facebook", "email"] as const).map((provider) => {
                    const connected = providers.includes(provider);
                    return (
                      <div
                        key={provider}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/45 px-4 py-3"
                      >
                        <span className="text-sm font-semibold text-ink capitalize">
                          {provider === "email" ? "Email & Password" : provider}
                        </span>
                        <Badge tone={connected ? "emerald" : "blue"}>
                          {connected ? "Connected" : "Available"}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "preferences" && (
              <div className="space-y-5">
                <h3 className="font-display text-base font-bold text-ink">
                  Appearance &amp; Motion
                </h3>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-ink-muted">Interface Theme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {(["dark", "midnight", "light"] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => void handleThemeChange(opt)}
                        className={cn(
                          "rounded-xl border px-3 py-3 text-xs font-semibold capitalize transition",
                          theme === opt
                            ? "border-cyan-400/60 bg-blue-500/20 text-cyan-200"
                            : "border-white/12 bg-slate-950/45 text-ink-muted hover:text-ink",
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/45 p-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-ink">Reduced Motion</p>
                    <p className="text-xs text-ink-muted">
                      Minimize animated glow effects and transitions for battery savings.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => void handleMotionChange(e.target.checked)}
                    className="h-5 w-5 rounded accent-blue-500"
                  />
                </label>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
