import { createClient } from "@/lib/supabase/client";
import { getPublicSupabaseEnv } from "@/lib/env";
import type { OAuthProvider, ThemePreference, UserProfile } from "@/types";

export interface ServiceResult<T = void> {
  data: T | null;
  error: string | null;
}

function getClientOrError() {
  const client = createClient();
  if (!client) {
    return {
      client: null,
      error:
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }
  return { client, error: null };
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<ServiceResult<{ userId: string }>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: authError } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (authError || !data.user) {
    return {
      data: null,
      error: authError?.message ?? "Unable to sign in. Please check your credentials.",
    };
  }

  return { data: { userId: data.user.id }, error: null };
}

export async function signUpWithEmail(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<ServiceResult<{ needsEmailConfirmation: boolean }>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { siteUrl } = getPublicSupabaseEnv();
  const redirectTo = `${siteUrl.replace(/\/$/, "")}/auth/callback?next=/dashboard`;

  const { data, error: authError } = await client.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        full_name: params.fullName.trim(),
      },
    },
  });

  if (authError) {
    return { data: null, error: authError.message };
  }

  return {
    data: { needsEmailConfirmation: !data.session },
    error: null,
  };
}

export async function signInWithOAuth(
  provider: OAuthProvider,
  nextPath = "/dashboard",
): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { siteUrl } = getPublicSupabaseEnv();
  const redirectTo = `${siteUrl.replace(/\/$/, "")}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const { error: oauthError } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      queryParams:
        provider === "google"
          ? { access_type: "offline", prompt: "consent" }
          : undefined,
    },
  });

  if (oauthError) {
    return { data: null, error: oauthError.message };
  }

  return { data: null, error: null };
}

export async function requestPasswordReset(email: string): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { siteUrl } = getPublicSupabaseEnv();
  const redirectTo = `${siteUrl.replace(/\/$/, "")}/auth/callback?next=/reset-password`;

  const { error: resetError } = await client.auth.resetPasswordForEmail(
    email.trim(),
    { redirectTo },
  );

  if (resetError) {
    return { data: null, error: resetError.message };
  }

  return { data: null, error: null };
}

export async function updatePassword(newPassword: string): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { error: updateError } = await client.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    return { data: null, error: updateError.message };
  }

  return { data: null, error: null };
}

export async function signOut(): Promise<ServiceResult> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { error: signOutError } = await client.auth.signOut();
  if (signOutError) {
    return { data: null, error: signOutError.message };
  }
  return { data: null, error: null };
}

export async function fetchUserProfile(
  userId: string,
): Promise<ServiceResult<UserProfile>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: queryError } = await client
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (queryError) {
    return { data: null, error: queryError.message };
  }

  return { data, error: null };
}

export async function updateUserProfile(
  userId: string,
  patch: Partial<{
    full_name: string;
    avatar_url: string | null;
    theme_preference: ThemePreference;
    reduced_motion: boolean;
  }>,
): Promise<ServiceResult<UserProfile>> {
  const { client, error } = getClientOrError();
  if (!client) return { data: null, error };

  const { data, error: updateError } = await client
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select("*")
    .single();

  if (updateError) {
    return { data: null, error: updateError.message };
  }

  if (patch.full_name) {
    await client.auth.updateUser({ data: { full_name: patch.full_name } });
  }

  return { data, error: null };
}
