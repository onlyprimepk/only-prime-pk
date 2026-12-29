"use client";

import { useState } from "react";
import { signInWithOAuth } from "@/services/auth.service";
import { useToast } from "@/components/ui/Toast";
import type { OAuthProvider } from "@/types";
import { Loader2 } from "lucide-react";

interface OAuthButtonsProps {
  nextPath?: string;
  size?: "md" | "lg";
  disabled?: boolean;
}

export function OAuthButtons({
  nextPath = "/dashboard",
  size = "md",
  disabled = false,
}: OAuthButtonsProps) {
  const toast = useToast();
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);

  const handleOAuth = async (provider: OAuthProvider) => {
    setLoadingProvider(provider);
    const { error } = await signInWithOAuth(provider, nextPath);
    if (error) {
      setLoadingProvider(null);
      toast.push({
        type: "error",
        title: `${provider[0]?.toUpperCase()}${provider.slice(1)} sign-in failed`,
        description: error,
      });
    }
  };

  const btnSize = size === "lg" ? "h-12 w-12" : "h-11 w-11";

  return (
    <div className="flex items-center justify-center gap-4">
      {/* Google */}
      <button
        type="button"
        disabled={disabled || loadingProvider !== null}
        onClick={() => void handleOAuth("google")}
        aria-label="Continue with Google"
        className={`${btnSize} glass-card flex items-center justify-center rounded-full border-white/20 bg-white/95 hover:scale-105 hover:shadow-glow-blue transition disabled:opacity-50`}
      >
        {loadingProvider === "google" ? (
          <Loader2 className="h-5 w-5 animate-spin text-slate-700" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
            />
            <path
              fill="#34A853"
              d="M3.5 7.4l3.2 2.3C7.6 7.5 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4c-3.7 0-6.9 2.1-8.5 5z"
            />
            <path
              fill="#FBBC05"
              d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1.1-3.4 1.1-3.8 0-5.2-2.5-5.5-3.8l-3.2 2.5c1.6 3.1 4.8 5.1 8.7 5.1z"
            />
            <path
              fill="#4285F4"
              d="M21.6 14.3c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.1-1 2-1.9 2.6l3 2.5c1.7-1.6 3-4.1 3-7.7z"
            />
          </svg>
        )}
      </button>

      {/* GitHub */}
      <button
        type="button"
        disabled={disabled || loadingProvider !== null}
        onClick={() => void handleOAuth("github")}
        aria-label="Continue with GitHub"
        className={`${btnSize} flex items-center justify-center rounded-full border border-white/25 bg-[#161b22] text-white hover:scale-105 hover:border-blue-400/60 hover:shadow-glow-violet transition disabled:opacity-50`}
      >
        {loadingProvider === "github" ? (
          <Loader2 className="h-5 w-5 animate-spin text-white" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.9-2.78.62-3.37-1.22-3.37-1.22-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
          </svg>
        )}
      </button>

      {/* Facebook */}
      <button
        type="button"
        disabled={disabled || loadingProvider !== null}
        onClick={() => void handleOAuth("facebook")}
        aria-label="Continue with Facebook"
        className={`${btnSize} flex items-center justify-center rounded-full border border-blue-300/30 bg-[#1877F2] text-white hover:scale-105 hover:shadow-glow-blue transition disabled:opacity-50`}
      >
        {loadingProvider === "facebook" ? (
          <Loader2 className="h-5 w-5 animate-spin text-white" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1C16.5 3.1 15.5 3 14.3 3c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z" />
          </svg>
        )}
      </button>
    </div>
  );
}
