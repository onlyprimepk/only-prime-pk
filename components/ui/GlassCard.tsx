import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  strong?: boolean;
  interactive?: boolean;
}

export function GlassCard({
  className,
  glow = false,
  strong = false,
  interactive = false,
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-200",
        glow ? "glass-card-glow" : strong ? "glass-panel" : "glass-card",
        interactive &&
          "hover:border-blue-400/45 hover:-translate-y-0.5 hover:shadow-card-glow",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
