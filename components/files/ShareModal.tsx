"use client";

import { useState } from "react";
import { Check, Copy, Link2, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { EXPIRY_OPTIONS } from "@/lib/constants";
import { createSignedFileUrl } from "@/services/files.service";
import { useToast } from "@/components/ui/Toast";
import type { VaultFile } from "@/types";

interface ShareModalProps {
  file: VaultFile | null;
  onClose: () => void;
}

export function ShareModal({ file, onClose }: ShareModalProps) {
  const toast = useToast();
  const [expiry, setExpiry] = useState<number>(3600);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!file) return;
    setLoading(true);
    const res = await createSignedFileUrl({ file, expiresIn: expiry });
    setLoading(false);

    if (res.error || !res.data) {
      toast.push({
        type: "error",
        title: "Could not create share link",
        description: res.error ?? "Please try again.",
      });
      return;
    }

    setSignedUrl(res.data.signedUrl);
    setExpiresAt(res.data.expiresAt);
  };

  const handleCopy = async () => {
    if (!signedUrl) return;
    await navigator.clipboard.writeText(signedUrl);
    setCopied(true);
    toast.push({ type: "success", title: "Signed link copied to clipboard" });
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setSignedUrl(null);
    setExpiresAt(null);
    setCopied(false);
    onClose();
  };

  return (
    <Modal
      open={Boolean(file)}
      onClose={handleClose}
      title="Share Private File"
      description={file ? `Create an expiring signed URL for "${file.name}".` : ""}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 flex items-start gap-2.5 text-xs text-emerald-100">
          <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
          <p>
            Links are cryptographically signed and automatically expire so your
            private bucket remains protected.
          </p>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-ink-muted">Link expiration</span>
          <div className="grid grid-cols-2 gap-2">
            {EXPIRY_OPTIONS.map((opt) => (
              <button
                key={opt.seconds}
                type="button"
                onClick={() => {
                  setExpiry(opt.seconds);
                  setSignedUrl(null);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  expiry === opt.seconds
                    ? "border-cyan-400/60 bg-blue-500/20 text-cyan-200"
                    : "border-white/12 bg-slate-950/45 text-ink-muted hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {!signedUrl ? (
          <Button
            className="w-full"
            loading={loading}
            leftIcon={<Link2 className="h-4 w-4" />}
            onClick={handleGenerate}
          >
            Generate Signed Link
          </Button>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-blue-400/30 bg-slate-950/70 p-2">
              <input
                type="text"
                readOnly
                value={signedUrl}
                aria-label="Signed URL"
                className="flex-1 bg-transparent px-2 text-xs text-ink outline-none truncate"
              />
              <Button size="sm" onClick={handleCopy} leftIcon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}>
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            {expiresAt && (
              <p className="text-[11px] text-ink-muted text-center">
                Expires {new Date(expiresAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
