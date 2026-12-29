"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Globe,
  HardDrive,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { CosmicBackground } from "@/components/layout/CosmicBackground";
import { Navbar } from "@/components/layout/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { OAuthButtons } from "@/components/auth/OAuthButtons";

const trustStats = [
  {
    icon: Cloud,
    value: "1M+",
    label: "Happy Users",
    tone: "from-blue-500/30 to-cyan-500/20 text-cyan-300",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Private RLS",
    tone: "from-emerald-500/30 to-teal-500/20 text-emerald-300",
  },
  {
    icon: Zap,
    value: "Ultra Fast",
    label: "Signed URLs",
    tone: "from-amber-500/30 to-orange-500/20 text-amber-300",
  },
  {
    icon: Globe,
    value: "Global",
    label: "Cross-Device Sync",
    tone: "from-violet-500/30 to-blue-500/20 text-blue-300",
  },
];

const features = [
  {
    icon: Lock,
    title: "Private Storage Buckets",
    description:
      "Every file lives inside your isolated user path protected by PostgreSQL Row Level Security.",
  },
  {
    icon: Zap,
    title: "Expiring Signed Links",
    description:
      "Share files safely with time-limited URLs generated server-side via Supabase Edge Functions.",
  },
  {
    icon: HardDrive,
    title: "Real-Time Progress Uploads",
    description:
      "Track byte-level upload progress with strict MIME type and file size validation before transfer.",
  },
  {
    icon: Users,
    title: "Unified OAuth & Email Auth",
    description:
      "Sign in securely with Google, GitHub, Facebook, or email and password through Supabase Auth.",
  },
];

const plans = [
  {
    name: "Free Vault",
    price: "$0",
    quota: "10 GB Storage",
    highlight: false,
    perks: [
      "Private encrypted bucket path",
      "Email & OAuth sign-in",
      "Expiring signed share links",
      "Photos, videos & docs manager",
    ],
  },
  {
    name: "Prime Pro",
    price: "$9",
    quota: "100 GB Storage",
    highlight: true,
    perks: [
      "Everything in Free Vault",
      "Priority high-speed transfers",
      "Extended 24h share links",
      "Advanced storage analytics",
    ],
  },
  {
    name: "Prime Ultra",
    price: "$24",
    quota: "1 TB Storage",
    highlight: false,
    perks: [
      "Everything in Prime Pro",
      "Dedicated audit log retention",
      "Archive-grade backup snapshots",
      "Priority vault support",
    ],
  },
];

export function LandingView() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <CosmicBackground />
      <Navbar />

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section
          id="home"
          className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                Next-Gen Liquid Glass Cloud Vault
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.06]">
                  <span className="text-ink">ONLY PRIME </span>
                  <span className="text-gradient-pk">PK</span>
                </h1>
                <p className="font-display text-xl sm:text-2xl font-bold text-ink/95">
                  Your Private Digital Vault
                </p>
              </div>

              <p className="max-w-lg text-sm sm:text-base text-ink-muted leading-relaxed">
                Store, manage and protect your photos, videos, documents and more.
                Powered by Supabase PostgreSQL, Row Level Security, and private
                signed-URL storage.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/signup"
                  className="btn-cta-cyan inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-bold text-white transition hover:brightness-110"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="glass-card inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold text-ink hover:border-blue-400/50 transition"
                >
                  Sign In
                </Link>
              </div>

              <div className="pt-2">
                <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                  Instant sign-in with
                </p>
                <div className="inline-flex">
                  <OAuthButtons size="md" />
                </div>
              </div>
            </motion.div>

            {/* 3D HERO VISUAL */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/30 via-cyan-500/20 to-violet-600/30 blur-3xl"
              />
              <div className="relative overflow-hidden rounded-[2rem] border border-blue-400/25 bg-[#030616] shadow-card-glow animate-float-slow">
                <img
                  src="/images/hero-vault.jpg"
                  alt="3D Liquid Glass Cloud Storage Vault"
                  className="w-full h-auto object-cover aspect-[16/10]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030616]/80 via-transparent to-transparent"
                />
              </div>
            </motion.div>
          </div>

          {/* 4 TRUST STAT CARDS */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {trustStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + idx * 0.06, duration: 0.4 }}
                >
                  <GlassCard interactive className="flex items-center gap-3.5 p-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br border border-white/15 ${stat.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-base font-extrabold text-ink">
                        {stat.value}
                      </p>
                      <p className="text-xs text-ink-muted">{stat.label}</p>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
              Built for <span className="text-gradient-cyan">Security &amp; Speed</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted">
              Every upload, download, and shared link is enforced by strict Supabase policies
              with zero exposed service keys.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <GlassCard key={feat.title} interactive className="p-6 space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 to-violet-500/25 border border-blue-400/30 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-ink">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {feat.description}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* ABOUT / PROMO SECTION (matches bottom-right reference card) */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <GlassCard glow className="overflow-hidden p-6 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#030616]">
                  <img
                    src="/images/vault-orbit.jpg"
                    alt="Glowing file categories orbiting securely"
                    className="w-full h-auto object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3.5">
                {[
                  "Secure & Private",
                  "10 GB Free Storage",
                  "Fast Access",
                  "Any File Type",
                  "Cross-Device Sync",
                ].map((point) => (
                  <div key={point} className="flex items-center gap-3 text-sm font-medium text-ink">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-3 flex flex-col items-start lg:items-center lg:text-center space-y-4">
                <BrandLogo size="lg" showWordmark={false} />
                <div>
                  <h3 className="font-display text-2xl font-extrabold">
                    <span className="text-ink">ONLY PRIME </span>
                    <span className="text-gradient-pk">PK</span>
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    Your Private Digital Vault
                  </p>
                </div>
                <Link
                  href="/signup"
                  className="btn-cta-cyan inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                >
                  Join Today
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </GlassCard>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
              Simple, Transparent <span className="text-gradient-pk">Plans</span>
            </h2>
            <p className="mt-3 text-sm text-ink-muted">
              Start free with 10 GB of private cloud storage and upgrade anytime.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <GlassCard
                key={plan.name}
                glow={plan.highlight}
                className="flex flex-col p-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-ink">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="rounded-full bg-gradient-to-r from-cyan-500/25 to-violet-500/25 border border-cyan-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold text-ink">
                    {plan.price}
                  </span>
                  <span className="text-xs text-ink-muted">/ month</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-cyan-300">{plan.quota}</p>

                <ul className="mt-6 space-y-2.5 flex-1">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2.5 text-xs text-ink-muted">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={
                    plan.highlight
                      ? "btn-prime mt-6 inline-flex h-11 items-center justify-center rounded-xl text-sm font-semibold text-white"
                      : "glass-card mt-6 inline-flex h-11 items-center justify-center rounded-xl text-sm font-semibold text-ink hover:border-blue-400/50 transition"
                  }
                >
                  Choose {plan.name}
                </Link>
              </GlassCard>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer
        id="contact"
        className="relative z-10 border-t border-white/10 bg-[#030616]/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <p>© {new Date().getFullYear()} ONLY PRIME PK. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-ink transition">
              Sign In
            </Link>
            <Link href="/signup" className="hover:text-ink transition">
              Create Account
            </Link>
            <Link href="/help" className="hover:text-ink transition">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
