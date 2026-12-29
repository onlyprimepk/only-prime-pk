"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Archive,
  Clock,
  FileText,
  FolderOpen,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Settings,
  Star,
  Trash2,
  Video,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

const mainNav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, match: "dashboard" },
  { label: "My Files", href: "/files", icon: FolderOpen, match: "all" },
  { label: "Photos", href: "/files?filter=photos", icon: ImageIcon, match: "photos" },
  { label: "Videos", href: "/files?filter=videos", icon: Video, match: "videos" },
  { label: "Documents", href: "/files?filter=documents", icon: FileText, match: "documents" },
  { label: "Archives", href: "/files?filter=archives", icon: Archive, match: "archives" },
  { label: "Favorites", href: "/files?filter=favorites", icon: Star, match: "favorites" },
  { label: "Recent", href: "/files?filter=recent", icon: Clock, match: "recent" },
  { label: "Trash", href: "/files?filter=trash", icon: Trash2, match: "trash" },
];

const secondaryNav = [
  { label: "Settings", href: "/settings", icon: Settings, match: "settings" },
  { label: "Help & Support", href: "/help", icon: HelpCircle, match: "help" },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeFilter = searchParams.get("filter") ?? "all";

  const isActive = (match: string) => {
    if (match === "dashboard") return pathname === "/dashboard";
    if (match === "settings") return pathname.startsWith("/settings");
    if (match === "help") return pathname.startsWith("/help");
    if (pathname.startsWith("/files")) {
      return activeFilter === match;
    }
    return false;
  };

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col glass-panel rounded-none border-y-0 border-l-0 border-r border-white/10 min-h-screen sticky top-0 h-screen">
      <div className="flex h-16 items-center px-5 border-b border-white/10">
        <Link href="/dashboard" className="focus-visible:outline-none">
          <BrandLogo size="sm" />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Vault navigation">
        {mainNav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-blue-600/85 to-indigo-500/65 text-white shadow-glow-blue border border-blue-400/35"
                  : "text-ink-muted hover:text-ink hover:bg-white/5 border border-transparent",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="my-4 border-t border-white/10" />

        {secondaryNav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-blue-600/85 to-indigo-500/65 text-white shadow-glow-blue border border-blue-400/35"
                  : "text-ink-muted hover:text-ink hover:bg-white/5 border border-transparent",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-gradient-to-br from-blue-500/15 to-violet-500/15 border border-blue-400/25 p-3">
          <p className="text-xs font-semibold text-ink">Private & Encrypted</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Protected by Supabase RLS & signed URLs.
          </p>
        </div>
      </div>
    </aside>
  );
}
