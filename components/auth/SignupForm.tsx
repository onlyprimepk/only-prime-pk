"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { OAuthButtons } from "./OAuthButtons";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { signUpWithEmail } from "@/services/auth.service";
import { validateDisplayName, validateEmail, validatePassword } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function SignupForm() {
  const router = useRouter();
  const toast = useToast();

  const [tab, setTab] = useState<"email" | "others">("email");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedSent, setConfirmedSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameErr = validateDisplayName(fullName);
    if (nameErr) return setError(nameErr);

    const emailErr = validateEmail(email);
    if (emailErr) return setError(emailErr);

    const passErr = validatePassword(password);
    if (passErr) return setError(passErr);

    if (password !== confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (!agreed) {
      return setError("Please agree to the Terms & Privacy Policy.");
    }

    setSubmitting(true);
    const res = await signUpWithEmail({ fullName, email, password });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.data?.needsEmailConfirmation) {
      setConfirmedSent(true);
      toast.push({
        type: "info",
        title: "Verification email sent",
        description: "Check your inbox to activate your vault.",
      });
      return;
    }

    toast.push({ type: "success", title: "Account created! Welcome to ONLY PRIME PK." });
    router.push("/dashboard");
    router.refresh();
  };

  if (confirmedSent) {
    return (
      <AuthShell title="Verify Your Email" subtitle="Almost inside your private vault">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="text-sm text-ink-muted">
            We sent a confirmation link to <strong className="text-ink">{email}</strong>. Open
            the link to finish creating your account.
          </p>
          <Link
            href="/login"
            className="btn-prime inline-flex w-full items-center justify-center gap-2 rounded-xl h-11 text-sm font-semibold text-white"
          >
            Back to Sign In
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create Account" subtitle="Join us for free and get 10 GB storage">
      <div className="mb-5 grid grid-cols-2 rounded-xl border border-white/12 bg-slate-950/60 p-1">
        <button
          type="button"
          onClick={() => setTab("email")}
          className={cn(
            "rounded-lg py-2 text-xs font-semibold transition",
            tab === "email"
              ? "bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-glow-blue"
              : "text-ink-muted hover:text-ink",
          )}
        >
          Email Signup
        </button>
        <button
          type="button"
          onClick={() => setTab("others")}
          className={cn(
            "rounded-lg py-2 text-xs font-semibold transition",
            tab === "others"
              ? "bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-glow-blue"
              : "text-ink-muted hover:text-ink",
          )}
        >
          Others
        </button>
      </div>

      {tab === "email" ? (
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <Input
            type="text"
            placeholder="Full Name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
          />
          <Input
            type="email"
            placeholder="Email Address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />
          <Input
            type="password"
            placeholder="Password (min 8 chars, letters & numbers)"
            autoComplete="new-password"
            allowPasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />
          <Input
            type="password"
            placeholder="Confirm Password"
            autoComplete="new-password"
            allowPasswordToggle
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <label className="flex items-start gap-2.5 text-xs text-ink-muted cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-white/25 bg-slate-900 accent-blue-500"
            />
            <span>
              I agree to the <span className="text-cyan-300">Terms</span> &amp;{" "}
              <span className="text-cyan-300">Privacy Policy</span>
            </span>
          </label>

          {error && (
            <p className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full h-11 rounded-xl"
            loading={submitting}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Sign Up
          </Button>
        </form>
      ) : (
        <div className="py-4 text-center space-y-4">
          <p className="text-xs text-ink-muted">
            Create your vault in one tap using Google, GitHub, or Facebook.
          </p>
          <OAuthButtons size="lg" />
        </div>
      )}

      {tab === "email" && (
        <>
          <div className="my-5 flex items-center gap-3 text-[11px] text-ink-subtle">
            <span className="h-px flex-1 bg-white/10" />
            <span>or sign up with</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
          <OAuthButtons />
        </>
      )}

      <p className="mt-6 text-center text-xs text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-cyan-300 hover:text-cyan-200">
          Sign In
        </Link>
      </p>
    </AuthShell>
  );
}
