"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, CloudUpload, File as FileIcon } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatBytes } from "@/lib/utils";
import { MAX_FILE_SIZE_BYTES } from "@/lib/constants";
import type { UploadTask } from "@/types";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  tasks: UploadTask[];
  uploading: boolean;
  onUpload: (files: File[]) => void;
  onClear: () => void;
}

export function UploadModal({
  open,
  onClose,
  tasks,
  uploading,
  onUpload,
  onClear,
}: UploadModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onUpload(Array.from(fileList));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload Files to Vault"
      description={`Private bucket upload with MIME validation. Max ${formatBytes(MAX_FILE_SIZE_BYTES, 0)} per file.`}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition ${
          dragging
            ? "border-cyan-400 bg-cyan-500/12"
            : "border-blue-400/35 bg-slate-950/40 hover:border-blue-400/65 hover:bg-blue-500/8"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/30 to-violet-500/30 border border-blue-400/35 text-cyan-300">
          <CloudUpload className="h-7 w-7" />
        </div>
        <p className="text-sm font-semibold text-ink">
          Drag &amp; drop files here, or click to browse
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Images, videos, audio, PDFs, Office docs, text, and archives
        </p>
      </div>

      {tasks.length > 0 && (
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">Upload Queue ({tasks.length})</span>
            {!uploading && (
              <button
                type="button"
                onClick={onClear}
                className="text-ink-muted hover:text-ink transition"
              >
                Clear
              </button>
            )}
          </div>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-white/10 bg-slate-950/50 p-3 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  {task.status === "done" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : task.status === "error" ? (
                    <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                  ) : (
                    <FileIcon className="h-4 w-4 text-cyan-300 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      {task.fileName}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {formatBytes(task.sizeBytes)} ·{" "}
                      {task.status === "done"
                        ? "Saved securely"
                        : task.status === "error"
                          ? task.error
                          : task.status === "saving"
                            ? "Saving metadata..."
                            : `${task.progress}%`}
                    </p>
                  </div>
                </div>
                {task.status !== "error" && <ProgressBar value={task.progress} />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="glass" size="sm" onClick={onClose}>
          {uploading ? "Hide" : "Done"}
        </Button>
      </div>
    </Modal>
  );
}
