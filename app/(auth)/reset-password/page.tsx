"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { updatePassword } from "@/services/auth.service";
import { validatePassword } from "@/lib/validation";

export default function ResetPasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const passErr = validatePassword(password);
    if (passErr) return setError(passErr);
    if (password !== confirm) return setError("Passwords do not match.");

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);

    if (res.error) return setError(res.error);

    toast.push({ type: "success", title: "Password updated successfully" });
    router.push("/dashboard");
  };

  return (
    <AuthShell title="Set New Password" subtitle="Choose a strong password for your vault">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          type="password"
          placeholder="New Password"
          allowPasswordToggle
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
        />
        <Input
          type="password"
          placeholder="Confirm New Password"
          allowPasswordToggle
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
        />
        {error && (
          <p className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full h-11 rounded-xl" loading={submitting}>
          Update Password
        </Button>
      </form>
    </AuthShell>
  );
}
