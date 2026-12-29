"use client";

import { useCallback, useState } from "react";
import { uploadVaultFileWithProgress } from "@/services/storage.service";
import type { UploadTask, VaultFile } from "@/types";

export function useUpload(options: {
  userId: string | null;
  folderId?: string | null;
  onComplete?: (uploaded: VaultFile[]) => void;
}) {
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [uploading, setUploading] = useState(false);

  const uploadFiles = useCallback(
    async (fileList: File[]) => {
      if (!options.userId || fileList.length === 0) return;

      const initialTasks: UploadTask[] = fileList.map((file) => ({
        id: crypto.randomUUID(),
        fileName: file.name,
        sizeBytes: file.size,
        progress: 0,
        status: "queued",
      }));

      setTasks((prev) => [...initialTasks, ...prev]);
      setUploading(true);

      const completed: VaultFile[] = [];

      for (let i = 0; i < fileList.length; i += 1) {
        const file = fileList[i];
        const task = initialTasks[i];
        if (!file || !task) continue;

        setTasks((prev) =>
          prev.map((item) =>
            item.id === task.id ? { ...item, status: "uploading", progress: 4 } : item,
          ),
        );

        const result = await uploadVaultFileWithProgress({
          userId: options.userId,
          file,
          folderId: options.folderId ?? null,
          onProgress: (progress) => {
            setTasks((prev) =>
              prev.map((item) =>
                item.id === task.id
                  ? {
                      ...item,
                      progress,
                      status: progress >= 95 ? "saving" : "uploading",
                    }
                  : item,
              ),
            );
          },
        });

        if (result.error || !result.data) {
          setTasks((prev) =>
            prev.map((item) =>
              item.id === task.id
                ? { ...item, status: "error", error: result.error ?? "Upload failed." }
                : item,
            ),
          );
        } else {
          completed.push(result.data);
          setTasks((prev) =>
            prev.map((item) =>
              item.id === task.id ? { ...item, status: "done", progress: 100 } : item,
            ),
          );
        }
      }

      setUploading(false);
      if (completed.length > 0) {
        options.onComplete?.(completed);
      }
    },
    [options],
  );

  const clearTasks = useCallback(() => {
    setTasks([]);
  }, []);

  return {
    tasks,
    uploading,
    uploadFiles,
    clearTasks,
  };
}
