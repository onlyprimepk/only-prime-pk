"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { fetchUserProfile } from "@/services/auth.service";
import { resolveAvatarUrl } from "@/services/storage.service";
import type { UserProfile } from "@/types";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();

  const loadProfile = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setProfile(null);
      setAvatarUrl(null);
      return;
    }

    const { data } = await fetchUserProfile(activeUser.id);
    if (data) {
      setProfile(data);
      const resolved = await resolveAvatarUrl(data.avatar_url);
      setAvatarUrl(resolved);
    } else {
      const metaAvatar =
        (activeUser.user_metadata?.avatar_url as string | undefined) ??
        (activeUser.user_metadata?.picture as string | undefined) ??
        null;
      setAvatarUrl(metaAvatar);
    }
  }, []);

  useEffect(() => {
    const client = createClient();
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    client.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      setUser(data.user);
      await loadProfile(data.user);
      if (active) setLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      await loadProfile(nextUser);
      setLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  return {
    user,
    profile,
    avatarUrl,
    loading,
    configured,
    refreshProfile,
  };
}
