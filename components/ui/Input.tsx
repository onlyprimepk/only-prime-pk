"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
  leftIcon?: React.ReactNode;
  allowPasswordToggle?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      leftIcon,
      type = "text",
      allowPasswordToggle = false,
      id,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-ink-muted"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 text-ink-subtle flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            aria-invalid={Boolean(error)}
            className={cn(
              "h-11 w-full rounded-xl border bg-slate-950/55 px-3.5 text-sm text-ink placeholder:text-ink-subtle backdrop-blur-md transition focus:border-blue-400/70 focus:outline-none focus:ring-2 focus:ring-blue-500/25",
              error
                ? "border-rose-400/60 focus:border-rose-400 focus:ring-rose-500/25"
                : "border-white/15 hover:border-blue-400/35",
              Boolean(leftIcon) && "pl-10",
              isPassword && allowPasswordToggle && "pr-11",
              "data-[theme=light]:bg-white/80",
              className,
            )}
            {...props}
          />
          {isPassword && allowPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 text-ink-subtle hover:text-ink transition p-1"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
        {error && <p className="text-xs text-rose-300">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";
