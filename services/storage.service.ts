import { createClient } from "@/lib/supabase/client";
import { getPublicSupabaseEnv } from "@/lib/env";
import { AVATAR_BUCKET, STORAGE_BUCKET } from "@/lib/constants";
import { categorizeMimeType, sanitizeFileName } from "@/lib/utils";
import { validateAvatarFile, validateVaultFile } from "@/lib/validation";
import type { VaultFile } from "@/types";
import type { ServiceResult } from "./auth.service";

export async function uploadVaultFileWithProgress(params: {
  userId: string;
  file: File;
  folderId?: string | null;
  onProgress?: (percent: number) => void;
}): Promise<ServiceResult<VaultFile>> {
  const validationError = validateVaultFile(params.file);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const client = createClient();
  const { url, anonKey, configured } = getPublicSupabaseEnv();
  if (!client || !configured) {
    return { data: null, error: "Supabase is not configured." };
  }

  const {
    data: { session },
  } = await client.auth.getSession();

  if (!session?.access_token) {
    return { data: null, error: "Please sign in again before uploading." };
  }

  const safeName = sanitizeFileName(params.file.name);
  const storagePath = `${params.userId}/${crypto.randomUUID()}-${safeName}`;
  const contentType = params.file.type || "application/octet-stream";

  // Direct XHR upload to Supabase Storage REST API enables true byte-level progress
  const uploadResult = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
    const xhr = new XMLHttpRequest();
    const encodedPath = storagePath
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");

    xhr.open("POST", `${url.replace(/\/$/, "")}/storage/v1/object/${STORAGE_BUCKET}/${encodedPath}`);
    xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    xhr.setRequestHeader("apikey", anonKey);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.setRequestHeader("x-upsert", "false");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && params.onProgress) {
        const pct = Math.min(95, Math.round((event.loaded / event.total) * 95));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ ok: true });
      } else {
        let message = `Upload failed (${xhr.status})`;
        try {
          const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
          message = parsed.message || parsed.error || message;
        } catch {
          // keep default message
        }
        resolve({ ok: false, error: message });
      }
    };

    xhr.onerror = () => resolve({ ok: false, error: "Network error during upload." });
    xhr.send(params.file);
  });

  if (!uploadResult.ok) {
    return { data: null, error: uploadResult.error ?? "Upload failed." };
  }

  const category = categorizeMimeType(contentType, params.file.name);

  const { data: dbRecord, error: dbError } = await client
    .from("files")
    .insert({
      user_id: params.userId,
      folder_id: params.folderId ?? null,
      name: params.file.name.trim(),
      original_name: params.file.name.trim(),
      storage_path: storagePath,
      mime_type: contentType,
      category,
      size_bytes: params.file.size,
    })
    .select("*")
    .single();

  if (dbError || !dbRecord) {
    // Roll back orphan storage object if metadata save fails
    await client.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return { data: null, error: dbError?.message ?? "Failed to save file metadata." };
  }

  await client.from("activity_logs").insert({
    user_id: params.userId,
    action: "upload",
    target_name: dbRecord.name,
    file_id: dbRecord.id,
    metadata: { size_bytes: dbRecord.size_bytes, category },
  });

  params.onProgress?.(100);
  return { data: dbRecord, error: null };
}

export async function uploadAvatarImage(
  userId: string,
  file: File,
): Promise<ServiceResult<{ path: string; signedUrl: string }>> {
  const validationError = validateAvatarFile(file);
  if (validationError) return { data: null, error: validationError };

  const client = createClient();
  if (!client) return { data: null, error: "Supabase is not configured." };

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true });

  if (uploadError) {
    return { data: null, error: uploadError.message };
  }

  const { data: signed, error: signError } = await client.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(path, 3600);

  if (signError || !signed?.signedUrl) {
    return { data: null, error: signError?.message ?? "Failed to load avatar preview." };
  }

  return { data: { path, signedUrl: signed.signedUrl }, error: null };
}

export async function resolveAvatarUrl(
  rawAvatarUrl: string | null | undefined,
): Promise<string | null> {
  if (!rawAvatarUrl) return null;
  if (rawAvatarUrl.startsWith("http://") || rawAvatarUrl.startsWith("https://")) {
    return rawAvatarUrl;
  }

  const client = createClient();
  if (!client) return null;

  const { data } = await client.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(rawAvatarUrl, 3600);

  return data?.signedUrl ?? null;
}
