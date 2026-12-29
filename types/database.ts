export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type FileCategory =
  | "photos"
  | "videos"
  | "documents"
  | "archives"
  | "audio"
  | "other";

export type FolderCategory =
  | "photos"
  | "videos"
  | "documents"
  | "archives"
  | "custom";

export type FolderColor =
  | "blue"
  | "violet"
  | "cyan"
  | "amber"
  | "emerald"
  | "pink";

export type PlanTier = "free" | "pro" | "ultra";
export type ThemePreference = "dark" | "midnight" | "light";
export type ActivityAction =
  | "upload"
  | "download"
  | "share"
  | "rename"
  | "move"
  | "trash"
  | "restore"
  | "delete"
  | "folder_create";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string | null;
          avatar_url: string | null;
          plan_tier: PlanTier;
          storage_quota_bytes: number;
          theme_preference: ThemePreference;
          reduced_motion: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          email?: string | null;
          avatar_url?: string | null;
          plan_tier?: PlanTier;
          storage_quota_bytes?: number;
          theme_preference?: ThemePreference;
          reduced_motion?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string | null;
          avatar_url?: string | null;
          plan_tier?: PlanTier;
          storage_quota_bytes?: number;
          theme_preference?: ThemePreference;
          reduced_motion?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      folders: {
        Row: {
          id: string;
          user_id: string;
          parent_id: string | null;
          name: string;
          category: FolderCategory;
          color: FolderColor;
          is_favorite: boolean;
          is_trashed: boolean;
          trashed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          parent_id?: string | null;
          name: string;
          category?: FolderCategory;
          color?: FolderColor;
          is_favorite?: boolean;
          is_trashed?: boolean;
          trashed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          parent_id?: string | null;
          name?: string;
          category?: FolderCategory;
          color?: FolderColor;
          is_favorite?: boolean;
          is_trashed?: boolean;
          trashed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      files: {
        Row: {
          id: string;
          user_id: string;
          folder_id: string | null;
          name: string;
          original_name: string;
          storage_path: string;
          mime_type: string;
          category: FileCategory;
          size_bytes: number;
          is_favorite: boolean;
          is_trashed: boolean;
          trashed_at: string | null;
          last_accessed_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          folder_id?: string | null;
          name: string;
          original_name: string;
          storage_path: string;
          mime_type: string;
          category: FileCategory;
          size_bytes: number;
          is_favorite?: boolean;
          is_trashed?: boolean;
          trashed_at?: string | null;
          last_accessed_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          folder_id?: string | null;
          name?: string;
          original_name?: string;
          storage_path?: string;
          mime_type?: string;
          category?: FileCategory;
          size_bytes?: number;
          is_favorite?: boolean;
          is_trashed?: boolean;
          trashed_at?: string | null;
          last_accessed_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          user_id: string;
          action: ActivityAction;
          target_name: string;
          file_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action: ActivityAction;
          target_name: string;
          file_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          action?: ActivityAction;
          target_name?: string;
          metadata?: Json;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_storage_summary: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
