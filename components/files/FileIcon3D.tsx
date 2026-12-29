import {
  FileArchive,
  FileAudio,
  FileCode2,
  FileText,
  Folder,
  Image as ImageIcon,
  Video,
} from "lucide-react";
import type { FileCategory, FolderColor } from "@/types";
import { cn } from "@/lib/utils";

const folderTone: Record<FolderColor, string> = {
  blue: "from-sky-400 to-blue-600 shadow-glow-blue",
  violet: "from-violet-400 to-indigo-600 shadow-glow-violet",
  cyan: "from-cyan-300 to-blue-500 shadow-glow-cyan",
  amber: "from-amber-300 to-orange-500 shadow-[0_0_24px_-4px_rgba(251,191,36,0.45)]",
  emerald: "from-emerald-300 to-teal-600 shadow-[0_0_24px_-4px_rgba(16,185,129,0.45)]",
  pink: "from-pink-400 to-rose-600 shadow-[0_0_24px_-4px_rgba(236,72,153,0.45)]",
};

export function FolderIcon3D({
  color = "blue",
  size = "md",
}: {
  color?: FolderColor;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "sm"
      ? "h-9 w-9 rounded-xl"
      : size === "lg"
        ? "h-14 w-14 rounded-2xl"
        : "h-11 w-11 rounded-xl";
  const iconDim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br text-white border border-white/25",
        dim,
        folderTone[color],
      )}
    >
      <Folder className={cn(iconDim, "fill-white/25")} />
    </div>
  );
}

const fileTone: Record<FileCategory, string> = {
  photos: "from-sky-500/80 to-cyan-500/80 border-cyan-300/35",
  videos: "from-blue-600/85 to-indigo-600/85 border-blue-300/35",
  documents: "from-rose-500/85 to-pink-600/85 border-rose-300/35",
  archives: "from-amber-400/85 to-orange-500/85 border-amber-200/40",
  audio: "from-violet-500/85 to-fuchsia-600/85 border-violet-300/35",
  other: "from-slate-500/80 to-slate-700/80 border-white/20",
};

export function FileCategoryBadge({
  category,
  size = "md",
}: {
  category: FileCategory;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "sm"
      ? "h-9 w-9 rounded-lg"
      : size === "lg"
        ? "h-16 w-16 rounded-2xl"
        : "h-12 w-12 rounded-xl";
  const iconDim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br text-white border shadow-md shrink-0",
        dim,
        fileTone[category],
      )}
    >
      {category === "photos" && <ImageIcon className={iconDim} />}
      {category === "videos" && <Video className={iconDim} />}
      {category === "documents" && <FileText className={iconDim} />}
      {category === "archives" && <FileArchive className={iconDim} />}
      {category === "audio" && <FileAudio className={iconDim} />}
      {category === "other" && <FileCode2 className={iconDim} />}
    </div>
  );
}
