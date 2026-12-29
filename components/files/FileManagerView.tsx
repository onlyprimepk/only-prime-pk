"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Edit3,
  Eye,
  FolderPlus,
  LayoutGrid,
  List,
  RotateCcw,
  Share2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { SupabaseNotice } from "@/components/ui/SupabaseNotice";
import { useToast } from "@/components/ui/Toast";
import { FileCategoryBadge, FolderIcon3D } from "./FileIcon3D";
import { UploadModal } from "./UploadModal";
import { NewFolderModal } from "./NewFolderModal";
import { ShareModal } from "./ShareModal";
import { FilePreviewModal } from "./FilePreviewModal";
import { useAuth } from "@/hooks/useAuth";
import { useFiles } from "@/hooks/useFiles";
import { useUpload } from "@/hooks/useUpload";
import {
  createFolder,
  createSignedFileUrl,
  moveFileToTrash,
  permanentlyDeleteFile,
  renameFile,
  restoreFileFromTrash,
  toggleFileFavorite,
} from "@/services/files.service";
import { cn, formatBytes, formatRelativeTime } from "@/lib/utils";
import type { FileViewFilter, FolderColor, LayoutMode, VaultFile } from "@/types";

const FILTER_TITLES: Record<FileViewFilter, { title: string; subtitle: string }> = {
  all: { title: "My Files", subtitle: "All your encrypted vault files in one place" },
  photos: { title: "Photos", subtitle: "Private image gallery & snapshots" },
  videos: { title: "Videos", subtitle: "High-definition clips and recordings" },
  documents: { title: "Documents", subtitle: "PDFs, notes, spreadsheets, and Office docs" },
  archives: { title: "Archives", subtitle: "Compressed ZIP, RAR, 7z, and backup files" },
  audio: { title: "Audio", subtitle: "Music, voice notes, and audio tracks" },
  favorites: { title: "Favorites", subtitle: "Your starred priority files" },
  recent: { title: "Recent Files", subtitle: "Latest uploads and vault activity" },
  trash: { title: "Trash", subtitle: "Restore files or permanently delete them" },
};

export function FileManagerView() {
  const searchParams = useSearchParams();
  const toast = useToast();
  const { user, configured } = useAuth();

  const rawFilter = (searchParams.get("filter") ?? "all") as FileViewFilter;
  const activeFilter: FileViewFilter =
    rawFilter in FILTER_TITLES ? rawFilter : "all";
  const initialQuery = searchParams.get("q") ?? "";

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedFolderName, setSelectedFolderName] = useState<string | null>(null);
  const [search, setSearch] = useState(initialQuery);
  const [layout, setLayout] = useState<LayoutMode>("grid");

  const [uploadOpen, setUploadOpen] = useState(searchParams.get("upload") === "1");
  const [folderOpen, setFolderOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState<VaultFile | null>(null);
  const [previewTarget, setPreviewTarget] = useState<VaultFile | null>(null);
  const [renameTarget, setRenameTarget] = useState<VaultFile | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<VaultFile | null>(null);

  const { files, folders, loading, error, refresh } = useFiles({
    filter: activeFilter,
    folderId: selectedFolderId,
    search,
    enabled: configured && Boolean(user),
  });

  const { tasks, uploading, uploadFiles, clearTasks } = useUpload({
    userId: user?.id ?? null,
    folderId: selectedFolderId,
    onComplete: (uploaded) => {
      toast.push({
        type: "success",
        title: `Uploaded ${uploaded.length} file${uploaded.length > 1 ? "s" : ""}`,
      });
      void refresh();
    },
  });

  const header = useMemo(() => {
    if (selectedFolderName) {
      return {
        title: selectedFolderName,
        subtitle: "Inside folder · encrypted private path",
      };
    }
    return FILTER_TITLES[activeFilter];
  }, [activeFilter, selectedFolderName]);

  const handleCreateFolder = async (name: string, color: FolderColor) => {
    if (!user) return false;
    const res = await createFolder({
      userId: user.id,
      name,
      parentId: selectedFolderId,
      color,
    });
    if (res.error) {
      toast.push({ type: "error", title: "Could not create folder", description: res.error });
      return false;
    }
    toast.push({ type: "success", title: `Folder "${name}" created` });
    await refresh();
    return true;
  };

  const handleDownload = async (file: VaultFile) => {
    const res = await createSignedFileUrl({ file, expiresIn: 300, download: true });
    if (res.error || !res.data) {
      toast.push({ type: "error", title: "Download failed", description: res.error ?? undefined });
      return;
    }
    window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const handleToggleFavorite = async (file: VaultFile) => {
    const res = await toggleFileFavorite(file);
    if (res.error) {
      toast.push({ type: "error", title: "Update failed", description: res.error });
      return;
    }
    toast.push({
      type: "success",
      title: res.data?.is_favorite ? "Added to Favorites" : "Removed from Favorites",
    });
    await refresh();
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const res = await renameFile(renameTarget, renameValue.trim());
    if (res.error) {
      toast.push({ type: "error", title: "Rename failed", description: res.error });
      return;
    }
    toast.push({ type: "success", title: "File renamed" });
    setRenameTarget(null);
    await refresh();
  };

  const handleTrash = async (file: VaultFile) => {
    const res = await moveFileToTrash(file);
    if (res.error) {
      toast.push({ type: "error", title: "Failed to move to trash", description: res.error });
      return;
    }
    toast.push({ type: "info", title: `"${file.name}" moved to Trash` });
    await refresh();
  };

  const handleRestore = async (file: VaultFile) => {
    const res = await restoreFileFromTrash(file);
    if (res.error) {
      toast.push({ type: "error", title: "Restore failed", description: res.error });
      return;
    }
    toast.push({ type: "success", title: `"${file.name}" restored` });
    await refresh();
  };

  const handlePermanentDelete = async () => {
    if (!deleteTarget) return;
    const res = await permanentlyDeleteFile(deleteTarget);
    if (res.error) {
      toast.push({ type: "error", title: "Delete failed", description: res.error });
      return;
    }
    toast.push({ type: "success", title: `"${deleteTarget.name}" permanently deleted` });
    setDeleteTarget(null);
    await refresh();
  };

  return (
    <div className="space-y-6">
      {!configured && <SupabaseNotice />}

      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            {selectedFolderId && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFolderId(null);
                  setSelectedFolderName(null);
                }}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                My Files /
              </button>
            )}
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
              {header.title}
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">{header.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeFilter !== "trash" && (
            <>
              <Button
                variant="glass"
                size="sm"
                leftIcon={<FolderPlus className="h-4 w-4" />}
                onClick={() => setFolderOpen(true)}
                disabled={!user}
              >
                New Folder
              </Button>
              <Button
                size="sm"
                leftIcon={<Upload className="h-4 w-4" />}
                onClick={() => setUploadOpen(true)}
                disabled={!user}
              >
                Upload Files
              </Button>
            </>
          )}

          <div className="glass-card inline-flex rounded-xl p-1">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-lg p-1.5 transition",
                layout === "grid"
                  ? "bg-blue-500/30 text-cyan-200"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-label="List view"
              className={cn(
                "rounded-lg p-1.5 transition",
                layout === "list"
                  ? "bg-blue-500/30 text-cyan-200"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Inline filter search */}
      <div className="max-w-sm">
        <Input
          type="search"
          placeholder={`Filter ${header.title.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <GlassCard className="border-rose-400/35 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </GlassCard>
      )}

      {/* Folders Row (shown on main files view) */}
      {activeFilter === "all" && !selectedFolderId && folders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Folders
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  setSelectedFolderId(folder.id);
                  setSelectedFolderName(folder.name);
                }}
                className="text-left"
              >
                <GlassCard interactive className="p-4 space-y-3 h-full">
                  <FolderIcon3D color={folder.color} />
                  <div>
                    <p className="truncate text-sm font-bold text-ink">{folder.name}</p>
                    <p className="text-[11px] text-ink-muted capitalize">
                      {folder.category} folder
                    </p>
                  </div>
                </GlassCard>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Files Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Files ({files.length})
          </h2>
          {activeFilter === "trash" && (
            <Badge tone="amber">Items in Trash can be restored or deleted forever</Badge>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <GlassCard key={i} className="h-44 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : files.length === 0 ? (
          <GlassCard className="p-10 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/25 text-cyan-300">
              <Upload className="h-6 w-6" />
            </div>
            <p className="font-display text-base font-bold text-ink">No files here yet</p>
            <p className="text-xs text-ink-muted max-w-sm mx-auto">
              {activeFilter === "trash"
                ? "Your trash is empty. Deleted files will appear here safely before permanent removal."
                : "Upload photos, videos, documents, or archives to store them privately in your vault."}
            </p>
            {activeFilter !== "trash" && user && (
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                Upload Your First File
              </Button>
            )}
          </GlassCard>
        ) : layout === "grid" ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {files.map((file, idx) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.25) }}
              >
                <GlassCard interactive className="group p-4 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => setPreviewTarget(file)}
                        aria-label={`Preview ${file.name}`}
                      >
                        <FileCategoryBadge category={file.category} />
                      </button>
                      {activeFilter !== "trash" && (
                        <button
                          type="button"
                          onClick={() => void handleToggleFavorite(file)}
                          aria-label={file.is_favorite ? "Unfavorite" : "Favorite"}
                          className="rounded-lg p-1 text-ink-subtle hover:text-amber-300 transition"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              file.is_favorite && "fill-amber-400 text-amber-400",
                            )}
                          />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewTarget(file)}
                      className="text-left w-full"
                    >
                      <p className="truncate text-sm font-bold text-ink hover:text-cyan-300 transition">
                        {file.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        {formatBytes(file.size_bytes)} · {formatRelativeTime(file.created_at)}
                      </p>
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-1 border-t border-white/10 pt-2.5">
                    {activeFilter === "trash" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleRestore(file)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(file)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setPreviewTarget(file)}
                          title="Preview"
                          className="rounded-lg p-1.5 text-ink-muted hover:text-cyan-300 hover:bg-white/5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDownload(file)}
                          title="Download"
                          className="rounded-lg p-1.5 text-ink-muted hover:text-blue-300 hover:bg-white/5"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareTarget(file)}
                          title="Share signed link"
                          className="rounded-lg p-1.5 text-ink-muted hover:text-violet-300 hover:bg-white/5"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenameTarget(file);
                            setRenameValue(file.name);
                          }}
                          title="Rename"
                          className="rounded-lg p-1.5 text-ink-muted hover:text-ink hover:bg-white/5"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleTrash(file)}
                          title="Move to trash"
                          className="rounded-lg p-1.5 text-ink-muted hover:text-rose-300 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <GlassCard className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-ink-subtle uppercase tracking-wider">
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Size</th>
                  <th className="px-4 py-3 font-semibold">Uploaded</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-white/5 transition">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setPreviewTarget(file)}
                        className="flex items-center gap-3 text-left"
                      >
                        <FileCategoryBadge category={file.category} size="sm" />
                        <span className="font-semibold text-ink truncate max-w-[220px]">
                          {file.name}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 capitalize text-ink-muted">
                      {file.category}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {formatBytes(file.size_bytes)}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {formatRelativeTime(file.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {activeFilter === "trash" ? (
                          <>
                            <Button
                              variant="glass"
                              size="sm"
                              onClick={() => void handleRestore(file)}
                            >
                              Restore
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteTarget(file)}
                            >
                              Delete
                            </Button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleToggleFavorite(file)}
                              className="p-1.5 rounded-lg hover:bg-white/10"
                              aria-label="Favorite"
                            >
                              <Star
                                className={cn(
                                  "h-4 w-4 text-ink-muted",
                                  file.is_favorite && "fill-amber-400 text-amber-400",
                                )}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDownload(file)}
                              className="p-1.5 rounded-lg text-ink-muted hover:text-cyan-300 hover:bg-white/10"
                              aria-label="Download"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setShareTarget(file)}
                              className="p-1.5 rounded-lg text-ink-muted hover:text-violet-300 hover:bg-white/10"
                              aria-label="Share"
                            >
                              <Share2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleTrash(file)}
                              className="p-1.5 rounded-lg text-ink-muted hover:text-rose-300 hover:bg-rose-500/10"
                              aria-label="Move to trash"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        )}
      </section>

      {/* Modals */}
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

      <ShareModal file={shareTarget} onClose={() => setShareTarget(null)} />

      <FilePreviewModal
        file={previewTarget}
        onClose={() => setPreviewTarget(null)}
        onDownload={(f) => void handleDownload(f)}
      />

      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename File"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <Input
            label="New File Name"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button variant="glass" size="sm" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Name
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Permanently Delete File?"
        description="This removes the file from Supabase Storage and cannot be undone."
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-ink-muted mb-5">
          Are you sure you want to permanently delete{" "}
          <strong className="text-ink">{deleteTarget?.name}</strong>?
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="glass" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={() => void handlePermanentDelete()}>
            Delete Permanently
          </Button>
        </div>
      </Modal>
    </div>
  );
}
