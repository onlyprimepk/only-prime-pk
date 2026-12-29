import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "blue" | "violet" | "cyan" | "emerald" | "amber" | "rose";

const toneMap: Record<BadgeTone, string> = {
  blue: "bg-blue-500/18 text-blue-200 border-blue-400/35",
  violet: "bg-violet-500/18 text-violet-200 border-violet-400/35",
  cyan: "bg-cyan-500/18 text-cyan-200 border-cyan-400/35",
  emerald: "bg-emerald-500/18 text-emerald-200 border-emerald-400/35",
  amber: "bg-amber-500/18 text-amber-200 border-amber-400/35",
  rose: "bg-rose-500/18 text-rose-200 border-rose-400/35",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "blue", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        toneMap[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
