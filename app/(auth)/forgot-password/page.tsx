"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { requestPasswordReset } from "@/services/auth.service";
import { validateEmail } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const emailErr = validateEmail(email);
    if (emailErr) return setError(emailErr);

    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter your email to receive a secure recovery link"
    >
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-xs sm:text-sm text-ink-muted">
            If an account exists for <strong className="text-ink">{email}</strong>, a
            password reset link has been sent.
          </p>
          <Link
            href="/login"
            className="btn-prime inline-flex w-full h-11 items-center justify-center rounded-xl text-sm font-semibold text-white"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />
          {error && (
            <p className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full h-11 rounded-xl" loading={submitting}>
            Send Recovery Link
          </Button>
          <Link
            href="/login"
            className="flex items-center justify-center gap-1.5 text-xs text-ink-muted hover:text-ink pt-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthShell>
  );
}
