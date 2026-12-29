import type { Metadata } from "next";
import { GlassCard } from "@/components/ui/GlassCard";
import { HelpCircle, KeyRound, Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Help & Support",
};

const faqs = [
  {
    icon: Lock,
    q: "How are my files kept private?",
    a: "All files live in a private Supabase Storage bucket under your user UUID prefix. PostgreSQL Row Level Security (RLS) ensures only your authenticated session can list, download, rename, or delete your files.",
  },
  {
    icon: ShieldCheck,
    q: "How do shared links work safely?",
    a: "Shared links use cryptographically signed expiring URLs (15m to 24h) created via `/api/files/signed-url` or the Supabase Edge Function `signed-url`. After expiration, the link stops working automatically.",
  },
  {
    icon: KeyRound,
    q: "Where do I configure Google, GitHub, and Facebook OAuth?",
    a: "Enable each provider in Supabase Dashboard -> Authentication -> Providers, and add `<your-domain>/auth/callback` to the allowed Redirect URLs.",
  },
  {
    icon: HelpCircle,
    q: "What file limits apply?",
    a: "The default vault enforces a 500 MB per-file upload limit, strict MIME allowlist validation, and a 10 GB free-tier quota tracked live in PostgreSQL.",
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
          Help &amp; Support
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-ink-muted">
          Security architecture, OAuth setup, and storage documentation for ONLY PRIME PK.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {faqs.map((item) => {
          const Icon = item.icon;
          return (
            <GlassCard key={item.q} className="p-6 space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-400/30 text-cyan-300">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-base font-bold text-ink">{item.q}</h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{item.a}</p>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
