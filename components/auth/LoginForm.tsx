"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { OAuthButtons } from "./OAuthButtons";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { signInWithEmail } from "@/services/auth.service";
import { validateEmail } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [tab, setTab] = useState<"email" | "others">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    const res = await signInWithEmail(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    toast.push({ type: "success", title: "Welcome back to ONLY PRIME PK!" });
    router.push(nextPath.startsWith("/") ? nextPath : "/dashboard");
    router.refresh();
  };

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to your account">
      <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/12 bg-slate-950/60 p-1">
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
          Email Login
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
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            placeholder="Password"
            autoComplete="current-password"
            allowPasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-ink-muted cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-slate-900 accent-blue-500"
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="text-cyan-300 hover:text-cyan-200 transition font-medium"
            >
              Forgot Password?
            </Link>
          </div>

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
            Sign In
          </Button>
        </form>
      ) : (
        <div className="py-4 text-center space-y-4">
          <p className="text-xs text-ink-muted">
            Sign in instantly with your connected OAuth provider via Supabase Auth.
          </p>
          <OAuthButtons nextPath={nextPath} size="lg" />
        </div>
      )}

      {tab === "email" && (
        <>
          <div className="my-5 flex items-center gap-3 text-[11px] text-ink-subtle">
            <span className="h-px flex-1 bg-white/10" />
            <span>or continue with</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
          <OAuthButtons nextPath={nextPath} />
        </>
      )}

      <p className="mt-6 text-center text-xs text-ink-muted">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-cyan-300 hover:text-cyan-200">
          Sign Up
        </Link>
      </p>
    </AuthShell>
  );
}
