import Link from "next/link";
import { CosmicBackground } from "@/components/layout/CosmicBackground";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GlassCard } from "@/components/ui/GlassCard";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative min-h-screen flex items-center justify-center p-6">
      <CosmicBackground />
      <GlassCard glow className="relative z-10 w-full max-w-md p-8 text-center">
        <div className="flex justify-center mb-5">
          <BrandLogo size="md" />
        </div>
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/30 text-cyan-300">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          The vault route you requested does not exist or has been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-prime inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
          <Link
            href="/dashboard"
            className="glass-card inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-ink hover:border-blue-400/50 transition"
          >
            Dashboard
          </Link>
        </div>
      </GlassCard>
    </main>
  );
}
