"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Files,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Share2,
  Upload,
} from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { StorageGauge } from "@/components/ui/StorageGauge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SupabaseNotice } from "@/components/ui/SupabaseNotice";
import { FileCategoryBadge } from "@/components/files/FileIcon3D";
import { UploadModal } from "@/components/files/UploadModal";
import { NewFolderModal } from "@/components/files/NewFolderModal";
import { useAuth } from "@/hooks/useAuth";
import { useFiles } from "@/hooks/useFiles";
import { useUpload } from "@/hooks/useUpload";
import { useToast } from "@/components/ui/Toast";
import { createFolder } from "@/services/files.service";
import { DEFAULT_QUOTA_BYTES } from "@/lib/constants";
import { formatBytes, formatRelativeTime, getInitials } from "@/lib/utils";
import type { FolderColor } from "@/types";

export function DashboardView() {
  const toast = useToast();
  const { user, profile, avatarUrl, configured } = useAuth();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  const { files, summary, activity, refresh } = useFiles({
    filter: "recent",
    limit: 5,
    includeActivity: true,
    enabled: configured && Boolean(user),
  });

  const { tasks, uploading, uploadFiles, clearTasks } = useUpload({
    userId: user?.id ?? null,
    onComplete: (uploaded) => {
      toast.push({
        type: "success",
        title: `Uploaded ${uploaded.length} file${uploaded.length > 1 ? "s" : ""}`,
      });
      void refresh();
    },
  });

  const displayName =
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Vault Member";

  const quotaBytes = summary?.quotaBytes ?? DEFAULT_QUOTA_BYTES;
  const usedBytes = summary?.usedBytes ?? 0;
  const availableBytes = summary?.availableBytes ?? quotaBytes;
  const usagePercent = summary?.usagePercent ?? 0;
  const totalFiles = summary?.totalFiles ?? 0;

  const breakdownRows = [
    { label: "Photos", bytes: summary?.breakdown.photos ?? 0, tone: "from-cyan-400 to-blue-500" },
    { label: "Videos", bytes: summary?.breakdown.videos ?? 0, tone: "from-indigo-400 to-violet-500" },
    { label: "Documents", bytes: summary?.breakdown.documents ?? 0, tone: "from-rose-400 to-pink-500" },
    { label: "Archives", bytes: summary?.breakdown.archives ?? 0, tone: "from-amber-400 to-orange-500" },
  ];

  const handleCreateFolder = async (name: string, color: FolderColor) => {
    if (!user) return false;
    const res = await createFolder({ userId: user.id, name, color });
    if (res.error) {
      toast.push({ type: "error", title: "Could not create folder", description: res.error });
      return false;
    }
    toast.push({ type: "success", title: `Folder "${name}" created` });
    await refresh();
    return true;
  };

  return (
    <div className="space-y-6">
      {!configured && <SupabaseNotice />}

      {/* WELCOME + STORAGE GAUGE HERO */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <GlassCard glow className="p-6 sm:p-7">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover ring-2 ring-cyan-400/50 shadow-glow-blue"
                />
              ) : (
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 font-display text-2xl font-extrabold text-white ring-2 ring-cyan-400/45 shadow-glow-blue">
                  {getInitials(displayName)}
                </div>
              )}

              <div>
                <p className="text-xs sm:text-sm text-ink-muted">Welcome back,</p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
                  {displayName}
                </h1>
                <p className="mt-1 text-xs text-cyan-300/90">
                  Your files are safe with ONLY PRIME PK
                </p>
              </div>
            </div>

            <div className="glass-card flex items-center gap-5 rounded-2xl p-4 sm:px-6">
              <div>
                <p className="text-xs font-medium text-ink-muted">Storage Usage</p>
                <p className="font-display text-3xl font-extrabold text-ink mt-0.5">
                  {Math.round(usagePercent)}%
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {formatBytes(usedBytes)} / {formatBytes(quotaBytes, 0)}
                </p>
              </div>
              <StorageGauge percent={usagePercent} size={96} strokeWidth={9} />
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* 4 METRIC CARDS */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <GlassCard interactive className="flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-400/35 text-cyan-300">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-ink">
              {formatBytes(quotaBytes, 0)}
            </p>
            <p className="text-xs text-ink-muted">Total Storage</p>
          </div>
        </GlassCard>

        <GlassCard interactive className="flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-300">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-ink">
              {formatBytes(usedBytes)}
            </p>
            <p className="text-xs text-ink-muted">Used</p>
          </div>
        </GlassCard>

        <GlassCard interactive className="flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-ink">
              {formatBytes(availableBytes)}
            </p>
            <p className="text-xs text-ink-muted">Available</p>
          </div>
        </GlassCard>

        <GlassCard interactive className="flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 border border-violet-400/35 text-violet-300">
            <Files className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-ink">{totalFiles}</p>
            <p className="text-xs text-ink-muted">Total Files</p>
          </div>
        </GlassCard>
      </div>

      {/* QUICK ACTIONS + RECENT FILES */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-6">
          {/* Quick Actions */}
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-ink">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              <button
                type="button"
                disabled={!user}
                onClick={() => setUploadOpen(true)}
                className="group rounded-2xl bg-gradient-to-br from-blue-600/80 to-indigo-600/75 border border-blue-300/35 p-4 text-center shadow-glow-blue transition hover:-translate-y-0.5 disabled:opacity-50"
              >
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-white">Upload Files</p>
                <p className="mt-0.5 text-[10px] text-blue-100/80">Drag &amp; Drop</p>
              </button>

              <button
                type="button"
                disabled={!user}
                onClick={() => setFolderOpen(true)}
                className="group rounded-2xl bg-gradient-to-br from-amber-500/75 to-orange-600/75 border border-amber-300/35 p-4 text-center transition hover:-translate-y-0.5 disabled:opacity-50"
              >
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                  <FolderPlus className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-white">New Folder</p>
                <p className="mt-0.5 text-[10px] text-amber-100/80">Create Folder</p>
              </button>

              <Link
                href="/files"
                className="rounded-2xl bg-gradient-to-br from-cyan-500/75 to-sky-600/75 border border-cyan-300/35 p-4 text-center transition hover:-translate-y-0.5"
              >
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Share2 className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-white">Share Files</p>
                <p className="mt-0.5 text-[10px] text-cyan-100/80">Get Signed Link</p>
              </Link>

              <Link
                href="/files?filter=photos"
                className="rounded-2xl bg-gradient-to-br from-violet-600/80 to-fuchsia-600/75 border border-violet-300/35 p-4 text-center shadow-glow-violet transition hover:-translate-y-0.5"
              >
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-white">View Gallery</p>
                <p className="mt-0.5 text-[10px] text-violet-100/80">Photos &amp; Videos</p>
              </Link>
            </div>
          </section>

          {/* Storage Breakdown Analytics */}
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">
                Storage Breakdown
              </h2>
              <span className="text-xs text-ink-muted">Live from PostgreSQL</span>
            </div>
            <div className="space-y-3.5">
              {breakdownRows.map((row) => {
                const pct = quotaBytes > 0 ? (row.bytes / quotaBytes) * 100 : 0;
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{row.label}</span>
                      <span className="text-ink-muted">{formatBytes(row.bytes)}</span>
                    </div>
                    <ProgressBar
                      value={pct}
                      barClassName={`bg-gradient-to-r ${row.tone}`}
                    />
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* RECENT FILES */}
        <div className="xl:col-span-5 space-y-6">
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">Recent Files</h2>
              <Link
                href="/files"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                See All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {files.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-semibold text-ink">No uploads yet</p>
                <p className="text-xs text-ink-muted">
                  Use Quick Actions to upload your first private file.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {files.map((file) => (
                  <Link
                    key={file.id}
                    href="/files"
                    className="flex items-center gap-3 rounded-xl border border-white/8 bg-slate-950/40 p-2.5 hover:border-blue-400/35 hover:bg-white/5 transition"
                  >
                    <FileCategoryBadge category={file.category} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{file.name}</p>
                      <p className="text-[11px] text-ink-muted">
                        {formatBytes(file.size_bytes)} · {formatRelativeTime(file.created_at)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Activity Log */}
          {activity.length > 0 && (
            <GlassCard className="p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-ink">Recent Activity</h2>
              <div className="space-y-2">
                {activity.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs border-b border-white/5 pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="truncate text-ink-muted pr-2">
                      <span className="capitalize text-cyan-300 font-semibold">
                        {item.action.replace("_", " ")}
                      </span>{" "}
                      · {item.target_name}
                    </span>
                    <span className="shrink-0 text-[11px] text-ink-subtle">
                      {formatRelativeTime(item.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        tasks={tasks}
        uploading={uploading}
        onUpload={(list) => void uploadFiles(list)}
        onClear={clearTasks}
      />

      <NewFolderModal
        open={folderOpen}
        onClose={() => setFolderOpen(false)}
        onCreate={handleCreateFolder}
      />
    </div>
  );
}
