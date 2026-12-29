"use client";

import { Suspense } from "react";
import { CosmicBackground } from "@/components/layout/CosmicBackground";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { useAuth } from "@/hooks/useAuth";

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, avatarUrl } = useAuth();
  const displayName =
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Vault Member";

  return (
    <div className="relative min-h-screen flex">
      <CosmicBackground />

      <Suspense>
        <Sidebar />
      </Suspense>

      <div className="relative z-10 flex flex-1 flex-col min-w-0">
        <Topbar
          displayName={displayName}
          email={user?.email ?? null}
          avatarUrl={avatarUrl}
        />

        <main className="flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <Suspense>
        <MobileNav />
      </Suspense>
    </div>
  );
}
