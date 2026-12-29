"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateFolderName } from "@/lib/validation";
import type { FolderColor } from "@/types";
import { cn } from "@/lib/utils";

const COLORS: Array<{ key: FolderColor; className: string }> = [
  { key: "blue", className: "bg-blue-500" },
  { key: "violet", className: "bg-violet-500" },
  { key: "cyan", className: "bg-cyan-400" },
  { key: "amber", className: "bg-amber-400" },
  { key: "emerald", className: "bg-emerald-500" },
  { key: "pink", className: "bg-pink-500" },
];

interface NewFolderModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, color: FolderColor) => Promise<boolean>;
}

export function NewFolderModal({ open, onClose, onCreate }: NewFolderModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<FolderColor>("blue");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateFolderName(name);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSaving(true);
    const ok = await onCreate(name.trim(), color);
    setSaving(false);
    if (ok) {
      setName("");
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create New Folder"
      description="Organize your encrypted files cleanly inside your vault."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Folder Name"
          placeholder="e.g., Projects 2026"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
          autoFocus
        />

        <div className="space-y-2">
          <span className="text-xs font-medium text-ink-muted">Accent Color</span>
          <div className="flex items-center gap-2.5">
            {COLORS.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-label={`Color ${item.key}`}
                onClick={() => setColor(item.key)}
                className={cn(
                  "h-8 w-8 rounded-full transition",
                  item.className,
                  color === item.key
                    ? "ring-2 ring-white ring-offset-2 ring-offset-[#0b132b] scale-110"
                    : "opacity-65 hover:opacity-100",
                )}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="glass" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            Create Folder
          </Button>
        </div>
      </form>
    </Modal>
  );
}
