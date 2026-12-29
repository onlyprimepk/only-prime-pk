import type {
  ActivityAction,
  Database,
  FileCategory,
  FolderCategory,
  FolderColor,
  PlanTier,
  ThemePreference,
} from "./database";

export type {
  ActivityAction,
  Database,
  FileCategory,
  FolderCategory,
  FolderColor,
  PlanTier,
  ThemePreference,
};

export type UserProfile = Database["public"]["Tables"]["profiles"]["Row"];
export type VaultFolder = Database["public"]["Tables"]["folders"]["Row"] & {
  itemCount?: number;
};
export type VaultFile = Database["public"]["Tables"]["files"]["Row"];
export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"];

export type OAuthProvider = "google" | "github" | "facebook";

export type FileViewFilter =
  | "all"
  | "photos"
  | "videos"
  | "documents"
  | "archives"
  | "audio"
  | "favorites"
  | "recent"
  | "trash";

export type LayoutMode = "grid" | "list";

export interface StorageSummary {
  quotaBytes: number;
  usedBytes: number;
  availableBytes: number;
  usagePercent: number;
  totalFiles: number;
  favoriteFiles: number;
  trashedFiles: number;
  breakdown: {
    photos: number;
    videos: number;
    documents: number;
    archives: number;
    audio: number;
    other: number;
  };
}

export interface UploadTask {
  id: string;
  fileName: string;
  sizeBytes: number;
  progress: number;
  status: "queued" | "uploading" | "saving" | "done" | "error";
  error?: string;
}

export interface SignedUrlResult {
  signedUrl: string;
  expiresIn: number;
  expiresAt: string;
}
