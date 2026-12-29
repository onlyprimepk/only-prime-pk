import { createClient } from "@/lib/supabase/client";
import { DEFAULT_QUOTA_BYTES, DEFAULT_SIGNED_URL_EXPIRY, STORAGE_BUCKET } from "@/lib/constants";
import type {
  ActivityLog,
  FileViewFilter,
  FolderCategory,
  FolderColor,
  SignedUrlResult,
  StorageSummary,
  VaultFile,
  VaultFolder,
} from "@/types";
import type { ServiceResult } from "./auth.service";

function getClientOrError() {
  const client = createClient();
  if (!client) {
    return {
      client: null,
      error: "Supabase is not configured. Add credentials to .env.local.",
    };
  }
  return { client, error: null };
}

export async function fetchStorageSummary(): Promise<ServiceResult<StorageSummary>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: rpcError } = await client.rpc("get_storage_summary");
  if (rpcError || !data) {
    return { data: null, error: rpcError?.message ?? "Failed to load storage summary." };
  }

  const raw = data as Record<string, unknown>;
  const breakdown = (raw.breakdown ?? {}) as Record<string, unknown>;

  return {
    data: {
      quotaBytes: Number(raw.quota_bytes ?? DEFAULT_QUOTA_BYTES),
      usedBytes: Number(raw.used_bytes ?? 0),
      availableBytes: Number(raw.available_bytes ?? DEFAULT_QUOTA_BYTES),
      usagePercent: Number(raw.usage_percent ?? 0),
      totalFiles: Number(raw.total_files ?? 0),
      favoriteFiles: Number(raw.favorite_files ?? 0),
      trashedFiles: Number(raw.trashed_files ?? 0),
      breakdown: {
        photos: Number(breakdown.photos ?? 0),
        videos: Number(breakdown.videos ?? 0),
        documents: Number(breakdown.documents ?? 0),
        archives: Number(breakdown.archives ?? 0),
        audio: Number(breakdown.audio ?? 0),
        other: Number(breakdown.other ?? 0),
      },
    },
    error: null,
  };
}

export async function fetchFolders(
  parentId: string | null = null,
): Promise<ServiceResult<VaultFolder[]>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  let query = client
    .from("folders")
    .select("*")
    .eq("is_trashed", false)
    .order("name", { ascending: true });

  if (parentId === null) {
    query = query.is("parent_id", null);
  } else {
    query = query.eq("parent_id", parentId);
  }

  const { data, error: queryError } = await query;
  if (queryError) return { data: null, error: queryError.message };

  return { data: data ?? [], error: null };
}

export async function createFolder(params: {
  userId: string;
  name: string;
  parentId?: string | null;
  category?: FolderCategory;
  color?: FolderColor;
}): Promise<ServiceResult<VaultFolder>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: insertError } = await client
    .from("folders")
    .insert({
      user_id: params.userId,
      name: params.name.trim(),
      parent_id: params.parentId ?? null,
      category: params.category ?? "custom",
      color: params.color ?? "blue",
    })
    .select("*")
    .single();

  if (insertError) {
    return { data: null, error: insertError.message };
  }

  await client.from("activity_logs").insert({
    user_id: params.userId,
    action: "folder_create",
    target_name: data.name,
  });

  return { data, error: null };
}

export async function fetchFiles(options: {
  filter?: FileViewFilter;
  folderId?: string | null;
  search?: string;
  limit?: number;
}): Promise<ServiceResult<VaultFile[]>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const filter = options.filter ?? "all";
  let query = client.from("files").select("*");

  if (filter === "trash") {
    query = query.eq("is_trashed", true).order("trashed_at", { ascending: false });
  } else {
    query = query.eq("is_trashed", false);
    if (filter === "favorites") {
      query = query.eq("is_favorite", true);
    } else if (
      filter === "photos" ||
      filter === "videos" ||
      filter === "documents" ||
      filter === "archives" ||
      filter === "audio"
    ) {
      query = query.eq("category", filter);
    } else if (options.folderId) {
      query = query.eq("folder_id", options.folderId);
    }
    query = query.order("created_at", { ascending: false });
  }

  const trimmedSearch = options.search?.trim();
  if (trimmedSearch) {
    query = query.ilike("name", `%${trimmedSearch}%`);
  }

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error: queryError } = await query;
  if (queryError) return { data: null, error: queryError.message };

  return { data: data ?? [], error: null };
}

export async function fetchRecentActivity(
  limit = 10,
): Promise<ServiceResult<ActivityLog[]>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: queryError } = await client
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (queryError) return { data: null, error: queryError.message };
  return { data: data ?? [], error: null };
}

export async function toggleFileFavorite(
  file: VaultFile,
): Promise<ServiceResult<VaultFile>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: updateError } = await client
    .from("files")
    .update({ is_favorite: !file.is_favorite })
    .eq("id", file.id)
    .select("*")
    .single();

  if (updateError) return { data: null, error: updateError.message };
  return { data, error: null };
}

export async function renameFile(
  file: VaultFile,
  newName: string,
): Promise<ServiceResult<VaultFile>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const trimmed = newName.trim();
  const { data, error: updateError } = await client
    .from("files")
    .update({ name: trimmed })
    .eq("id", file.id)
    .select("*")
    .single();

  if (updateError) return { data: null, error: updateError.message };

  await client.from("activity_logs").insert({
    user_id: file.user_id,
    action: "rename",
    target_name: trimmed,
    file_id: file.id,
  });

  return { data, error: null };
}

export async function moveFileToTrash(file: VaultFile): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { error: updateError } = await client
    .from("files")
    .update({ is_trashed: true, trashed_at: new Date().toISOString() })
    .eq("id", file.id);

  if (updateError) return { data: null, error: updateError.message };

  await client.from("activity_logs").insert({
    user_id: file.user_id,
    action: "trash",
    target_name: file.name,
    file_id: file.id,
  });

  return { data: null, error: null };
}

export async function restoreFileFromTrash(file: VaultFile): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { error: updateError } = await client
    .from("files")
    .update({ is_trashed: false, trashed_at: null })
    .eq("id", file.id);

  if (updateError) return { data: null, error: updateError.message };

  await client.from("activity_logs").insert({
    user_id: file.user_id,
    action: "restore",
    target_name: file.name,
    file_id: file.id,
  });

  return { data: null, error: null };
}

export async function permanentlyDeleteFile(file: VaultFile): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { error: storageError } = await client.storage
    .from(STORAGE_BUCKET)
    .remove([file.storage_path]);

  if (storageError) {
    return { data: null, error: storageError.message };
  }

  const { error: dbError } = await client.from("files").delete().eq("id", file.id);
  if (dbError) {
    return { data: null, error: dbError.message };
  }

  await client.from("activity_logs").insert({
    user_id: file.user_id,
    action: "delete",
    target_name: file.name,
  });

  return { data: null, error: null };
}

export async function createSignedFileUrl(params: {
  file: VaultFile;
  expiresIn?: number;
  download?: boolean;
}): Promise<ServiceResult<SignedUrlResult>> {
  const expiresIn = params.expiresIn ?? DEFAULT_SIGNED_URL_EXPIRY;

  // Prefer server-side verified route handler first
  try {
    const res = await fetch("/api/files/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileId: params.file.id,
        expiresIn,
        download: Boolean(params.download),
      }),
    });

    if (res.ok) {
      const payload = (await res.json()) as SignedUrlResult;
      return { data: payload, error: null };
    }
  } catch {
    // Fallback to RLS-scoped client SDK signing below
  }

  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: signError } = await client.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(params.file.storage_path, expiresIn, {
      download: params.download ? params.file.name : false,
    });

  if (signError || !data?.signedUrl) {
    return { data: null, error: signError?.message ?? "Failed to create signed URL." };
  }

  return {
    data: {
      signedUrl: data.signedUrl,
      expiresIn,
      expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
    },
    error: null,
  };
}
