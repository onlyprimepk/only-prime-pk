"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CosmicBackground } from "@/components/layout/CosmicBackground";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SupabaseNotice } from "@/components/ui/SupabaseNotice";
import { isSupabaseConfigured } from "@/lib/env";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const configured = isSupabaseConfigured();

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <CosmicBackground />

      <div className="relative z-10 w-full max-w-md space-y-4">
        {!configured && <SupabaseNotice />}

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card-glow rounded-[1.75rem] p-7 sm:p-8"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <Link href="/" className="mb-4 focus-visible:outline-none">
              <div className="flex flex-col items-center gap-2">
                <BrandLogo size="lg" showWordmark={false} />
                <span className="font-display text-xl font-extrabold tracking-wide">
                  <span className="text-ink">ONLY PRIME </span>
                  <span className="text-gradient-pk">PK</span>
                </span>
              </div>
            </Link>
            <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">{subtitle}</p>
          </div>

          {children}
        </motion.div>
      </div>
    </main>
  );
}
