"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { FolderOpen, Home, Plus, Star, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  onUploadClick?: () => void;
}

export function MobileNav({ onUploadClick }: MobileNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  const isHome = pathname === "/dashboard";
  const isFiles = pathname === "/files" && filter !== "favorites";
  const isFav = pathname === "/files" && filter === "favorites";
  const isProfile = pathname.startsWith("/settings");

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-3 left-3 right-3 z-40 lg:hidden"
    >
      <div className="glass-card-glow mx-auto flex h-16 max-w-md items-center justify-around rounded-full px-3">
        <Link
          href="/dashboard"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px] font-semibold transition",
            isHome ? "text-cyan-300" : "text-ink-muted hover:text-ink",
          )}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/files"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px] font-semibold transition",
            isFiles ? "text-cyan-300" : "text-ink-muted hover:text-ink",
          )}
        >
          <FolderOpen className="h-5 w-5" />
          <span>My Files</span>
        </Link>

        {onUploadClick ? (
          <button
            type="button"
            onClick={onUploadClick}
            aria-label="Upload files"
            className="btn-prime -mt-7 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/25 text-white shadow-glow-violet active:scale-95 transition"
          >
            <Plus className="h-6 w-6" />
          </button>
        ) : (
          <Link
            href="/files?upload=1"
            aria-label="Upload files"
            className="btn-prime -mt-7 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/25 text-white shadow-glow-violet active:scale-95 transition"
          >
            <Plus className="h-6 w-6" />
          </Link>
        )}

        <Link
          href="/files?filter=favorites"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px] font-semibold transition",
            isFav ? "text-cyan-300" : "text-ink-muted hover:text-ink",
          )}
        >
          <Star className="h-5 w-5" />
          <span>Favorites</span>
        </Link>

        <Link
          href="/settings"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px] font-semibold transition",
            isProfile ? "text-cyan-300" : "text-ink-muted hover:text-ink",
          )}
        >
          <User className="h-5 w-5" />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}
