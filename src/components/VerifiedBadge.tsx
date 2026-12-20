"use client";

import { cn } from "@/lib/utils";

/**
 * Instagram-style scalloped verification seal in emerald green.
 */
export function VerifiedBadge({
  size = 16,
  showLabel = false,
  label = "Verified",
  className,
}: {
  size?: number;
  showLabel?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      title={label}
      className={cn(
        "inline-flex items-center gap-1 select-none",
        showLabel &&
          "rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-200/80",
        className
      )}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-label={label}
        className="shrink-0 drop-shadow-[0_1px_2px_rgba(16,185,129,0.3)]"
      >
        <path
          d="M12 1.75L14.48 3.63L17.56 3.16L18.78 6.03L21.55 7.45L20.89 10.49L22.5 13.15L20.43 15.48L20.66 18.59L17.66 19.52L16.05 22.17L13.06 21.3L10.31 22.72L8.11 20.51L5.01 20.56L4.27 17.52L1.75 15.72L2.81 12.79L1.5 9.95L3.88 7.93L4.04 4.82L7.12 4.35L9.06 1.9L12 1.75Z"
          fill="#10B981"
        />
        <path
          d="M8.7 12.3L10.95 14.55L15.65 9.55"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showLabel && <span>{label}</span>}
    </span>
  );
}
