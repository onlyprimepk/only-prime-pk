"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Search, Settings, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getInitials } from "@/lib/utils";
import { signOut } from "@/services/auth.service";
import { useToast } from "@/components/ui/Toast";

interface TopbarProps {
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  onSearch?: (value: string) => void;
  searchValue?: string;
}

export function Topbar({
  displayName,
  email,
  avatarUrl,
  onSearch,
  searchValue,
}: TopbarProps) {
  const router = useRouter();
  const toast = useToast();
  const [localSearch, setLocalSearch] = useState(searchValue ?? "");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(localSearch);
    } else if (localSearch.trim()) {
      router.push(`/files?q=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.push({ type: "error", title: "Sign out failed", description: error });
      return;
    }
    toast.push({ type: "success", title: "Signed out securely" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-[#050a21]/72 px-4 backdrop-blur-xl sm:px-6">
      <Link href="/dashboard" className="lg:hidden shrink-0">
        <BrandLogo size="sm" showWordmark={false} />
      </Link>

      <form onSubmit={handleSubmit} className="relative flex-1 max-w-xl">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
        <input
          type="search"
          value={onSearch ? searchValue ?? localSearch : localSearch}
          onChange={(e) => {
            setLocalSearch(e.target.value);
            onSearch?.(e.target.value);
          }}
          placeholder="Search files, folders..."
          aria-label="Search files and folders"
          className="h-10 w-full rounded-xl border border-white/12 bg-slate-950/55 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-blue-400/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </form>

      <div className="flex items-center gap-2 ml-auto">
        <Link
          href="/help"
          title="Security & Help"
          className="hidden sm:inline-flex glass-card h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:text-cyan-300 transition"
        >
          <ShieldCheck className="h-4 w-4" />
        </Link>

        <Link
          href="/files?filter=recent"
          title="Recent activity"
          className="glass-card relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:text-ink transition"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#050a21]" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open account menu"
            className="flex items-center gap-2 rounded-full border border-blue-400/35 bg-slate-900/60 p-0.5 pr-2 hover:border-blue-400/70 transition"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-xs font-bold text-white">
                {getInitials(displayName)}
              </span>
            )}
            <span className="hidden md:inline max-w-[110px] truncate text-xs font-semibold text-ink">
              {displayName}
            </span>
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="glass-card-glow absolute right-0 mt-2 z-20 w-56 rounded-2xl p-2">
                <div className="px-3 py-2 border-b border-white/10">
                  <p className="text-xs font-bold text-ink truncate">{displayName}</p>
                  <p className="text-[11px] text-ink-muted truncate">{email ?? "Vault Member"}</p>
                </div>
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-muted hover:bg-white/5 hover:text-ink transition"
                >
                  <Settings className="h-4 w-4" />
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
