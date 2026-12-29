"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "cta" | "glass" | "ghost" | "danger" | "icon";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "btn-prime text-white border border-blue-300/25 hover:brightness-110 active:scale-[0.98]",
  cta: "btn-cta-cyan text-white border border-cyan-200/35 hover:brightness-110 active:scale-[0.98]",
  glass:
    "glass-card text-ink hover:border-blue-400/50 hover:bg-surface-hover active:scale-[0.98]",
  ghost:
    "bg-transparent text-ink-muted hover:text-ink hover:bg-white/5 border border-transparent",
  danger:
    "bg-rose-500/18 text-rose-200 border border-rose-400/35 hover:bg-rose-500/30 active:scale-[0.98]",
  icon: "glass-card text-ink-muted hover:text-ink hover:border-blue-400/45 p-2 aspect-square",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5 rounded-xl",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-sm font-semibold gap-2.5 rounded-full",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:opacity-55 disabled:pointer-events-none select-none",
          variantClasses[variant],
          variant !== "icon" && sizeClasses[size],
          variant === "icon" && "rounded-xl",
          className,
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);

Button.displayName = "Button";
