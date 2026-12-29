"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FileCategoryBadge } from "./FileIcon3D";
import { createSignedFileUrl } from "@/services/files.service";
import { formatBytes, formatRelativeTime } from "@/lib/utils";
import type { VaultFile } from "@/types";

interface FilePreviewModalProps {
  file: VaultFile | null;
  onClose: () => void;
  onDownload: (file: VaultFile) => void;
}

export function FilePreviewModal({
  file,
  onClose,
  onDownload,
}: FilePreviewModalProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }

    let active = true;
    setLoading(true);
    createSignedFileUrl({ file, expiresIn: 900 }).then((res) => {
      if (!active) return;
      setUrl(res.data?.signedUrl ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [file]);

  return (
    <Modal
      open={Boolean(file)}
      onClose={onClose}
      title={file?.name ?? "Preview"}
      description={
        file
          ? `${formatBytes(file.size_bytes)} · ${file.mime_type} · Uploaded ${formatRelativeTime(file.created_at)}`
          : ""
      }
      maxWidthClass="max-w-2xl"
    >
      {file && (
        <div className="space-y-4">
          <div className="flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-slate-950/75 p-4">
            {loading ? (
              <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            ) : !url ? (
              <div className="text-center space-y-2">
                <FileCategoryBadge category={file.category} size="lg" />
                <p className="text-xs text-ink-muted">Preview unavailable for this file.</p>
              </div>
            ) : file.category === "photos" ? (
              <img
                src={url}
                alt={file.name}
                className="max-h-[420px] w-auto rounded-xl object-contain"
              />
            ) : file.category === "videos" ? (
              <video src={url} controls className="max-h-[420px] w-full rounded-xl" />
            ) : file.category === "audio" ? (
              <audio src={url} controls className="w-full max-w-md" />
            ) : file.mime_type === "application/pdf" ? (
              <iframe
                src={url}
                title={file.name}
                className="h-[420px] w-full rounded-xl bg-white"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <FileCategoryBadge category={file.category} size="lg" />
                <p className="text-sm font-semibold text-ink">{file.name}</p>
                <p className="text-xs text-ink-muted">
                  Direct inline preview isn&apos;t supported for {file.mime_type}. Download or
                  open securely with a signed URL.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-ink hover:border-blue-400/50 transition"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in New Tab
              </a>
            )}
            <Button
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => onDownload(file)}
            >
              Download
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
