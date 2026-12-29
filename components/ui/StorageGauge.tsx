"use client";

import { motion } from "framer-motion";

interface StorageGaugeProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
}

export function StorageGauge({
  percent,
  size = 112,
  strokeWidth = 10,
}: StorageGaugeProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Storage usage ${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90 drop-shadow-[0_0_16px_rgba(34,211,238,0.4)]">
        <defs>
          <linearGradient id="storageGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#storageGaugeGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="absolute font-display text-lg font-extrabold text-ink">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}
