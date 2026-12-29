import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showWordmark?: boolean;
}

export function BrandLogo({
  size = "md",
  className,
  showWordmark = true,
}: BrandLogoProps) {
  const iconSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-11 w-11" : "h-8 w-8";
  const textSize =
    size === "sm"
      ? "text-sm"
      : size === "lg"
        ? "text-xl tracking-wide"
        : "text-base tracking-wide";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-amber-400/35 blur-md"
        />
        <svg
          viewBox="0 0 40 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn(iconSize, "relative drop-shadow-[0_2px_10px_rgba(251,191,36,0.55)]")}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pkCrownGrad" x1="0" y1="0" x2="40" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="48%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <path
            d="M4 24L2 8.5L12 15.5L20 4L28 15.5L38 8.5L36 24H4Z"
            fill="url(#pkCrownGrad)"
            stroke="#fef3c7"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="4" y="25.5" width="32" height="3.8" rx="1.9" fill="url(#pkCrownGrad)" />
          <circle cx="20" cy="4" r="2.2" fill="#fef08a" />
          <circle cx="2.5" cy="8" r="1.8" fill="#fde68a" />
          <circle cx="37.5" cy="8" r="1.8" fill="#fde68a" />
        </svg>
      </div>
      {showWordmark && (
        <span className={cn("font-display font-extrabold whitespace-nowrap", textSize)}>
          <span className="text-ink">ONLY PRIME </span>
          <span className="text-gradient-pk">PK</span>
        </span>
      )}
    </div>
  );
}
