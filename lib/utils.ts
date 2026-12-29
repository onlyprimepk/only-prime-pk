import type { FileCategory } from "@/types";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  const value = bytes / Math.pow(k, i);
  const unit = sizes[i] ?? "B";
  return `${value.toFixed(i === 0 ? 0 : dm)} ${unit}`;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - date.getTime()) / 1000));

  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function categorizeMimeType(mimeType: string, fileName = ""): FileCategory {
  const mime = mimeType.toLowerCase();
  const ext = fileName.toLowerCase().split(".").pop() ?? "";

  if (mime.startsWith("image/")) return "photos";
  if (mime.startsWith("video/")) return "videos";
  if (mime.startsWith("audio/")) return "audio";

  if (
    mime.includes("zip") ||
    mime.includes("rar") ||
    mime.includes("7z") ||
    mime.includes("gzip") ||
    mime.includes("tar") ||
    ["zip", "rar", "7z", "tar", "gz"].includes(ext)
  ) {
    return "archives";
  }

  if (
    mime === "application/pdf" ||
    mime.startsWith("text/") ||
    mime.includes("document") ||
    mime.includes("spreadsheet") ||
    mime.includes("presentation") ||
    mime.includes("msword") ||
    mime.includes("ms-excel") ||
    mime.includes("ms-powerpoint") ||
    mime === "application/json" ||
    ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "md", "csv"].includes(ext)
  ) {
    return "documents";
  }

  return "other";
}

export function sanitizeFileName(name: string): string {
  const trimmed = name.trim();
  const cleaned = trimmed
    .replace(/[^\w.\-() ]+/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_");
  return cleaned.slice(0, 120) || "file";
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "PK";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PK";
  if (parts.length === 1) return (parts[0] ?? "PK").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}
