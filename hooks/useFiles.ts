"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchFiles,
  fetchFolders,
  fetchRecentActivity,
  fetchStorageSummary,
} from "@/services/files.service";
import type {
  ActivityLog,
  FileViewFilter,
  StorageSummary,
  VaultFile,
  VaultFolder,
} from "@/types";

export function useFiles(options: {
  filter?: FileViewFilter;
  folderId?: string | null;
  search?: string;
  includeActivity?: boolean;
  limit?: number;
  enabled?: boolean;
}) {
  const {
    filter = "all",
    folderId = null,
    search = "",
    includeActivity = false,
    limit,
    enabled = true,
  } = options;

  const [files, setFiles] = useState<VaultFile[]>([]);
  const [folders, setFolders] = useState<VaultFolder[]>([]);
  const [summary, setSummary] = useState<StorageSummary | null>(null);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const [filesRes, foldersRes, summaryRes, activityRes] = await Promise.all([
      fetchFiles({ filter, folderId, search, limit }),
      fetchFolders(folderId),
      fetchStorageSummary(),
      includeActivity ? fetchRecentActivity(8) : Promise.resolve({ data: [], error: null }),
    ]);

    if (filesRes.error) {
      setError(filesRes.error);
    } else {
      setFiles(filesRes.data ?? []);
    }

    if (foldersRes.data) {
      setFolders(foldersRes.data);
    }

    if (summaryRes.data) {
      setSummary(summaryRes.data);
    }

    if (includeActivity && activityRes.data) {
      setActivity(activityRes.data);
    }

    setLoading(false);
  }, [enabled, filter, folderId, includeActivity, limit, search]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    files,
    folders,
    summary,
    activity,
    loading,
    error,
    refresh,
  };
}
