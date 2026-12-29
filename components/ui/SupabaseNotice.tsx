import { AlertTriangle } from "lucide-react";

export function SupabaseNotice() {
  return (
    <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100 backdrop-blur-md">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-200">
            Supabase environment setup required
          </p>
          <p className="text-amber-100/80 leading-relaxed">
            Copy <code className="rounded bg-black/30 px-1.5 py-0.5">.env.example</code> to{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5">.env.local</code>, add your{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
            then run the SQL migration in{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5">supabase/migrations/</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
