/**
 * Public Supabase configuration accessor.
 * Never read or expose SUPABASE_SERVICE_ROLE_KEY here.
 */
export function getPublicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  const isPlaceholder =
    url.includes("YOUR_PROJECT_REF") ||
    anonKey.includes("YOUR_SUPABASE_ANON_KEY");

  const configured = Boolean(url && anonKey && !isPlaceholder && url.startsWith("http"));

  return {
    url: configured ? url : "",
    anonKey: configured ? anonKey : "",
    configured,
    siteUrl:
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"),
  };
}

export function isSupabaseConfigured(): boolean {
  return getPublicSupabaseEnv().configured;
}
