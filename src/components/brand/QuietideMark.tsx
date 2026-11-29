"use client";

import { cn } from "@/lib/utils";

/** Vector Quietide mark — crescent + tide (not competitor S-wave). */
export function QuietideMark({
  className,
  size = 48,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <circle cx="32" cy="32" r="30" fill="rgb(var(--q-primary) / 0.12)" />
      <path
        d="M40 14c-14 2.5-24 15-24 29 0 8 3.5 15 9 20C12.5 59 4 47 4 32 4 16.5 17 5 32 5c2 0 4 .2 5.5.5C37.2 10 37.2 12 40 14z"
        fill="url(#qm-c)"
      />
      <path
        d="M12 42c8-5 14-3 20 1s12 5.5 22 1.5"
        stroke="url(#qm-w)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <defs>
        <linearGradient id="qm-c" x1="8" y1="8" x2="44" y2="56">
          <stop stopColor="#8EB0FF" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id="qm-w" x1="12" y1="42" x2="54" y2="42">
          <stop stopColor="#6B8CFF" />
          <stop offset="1" stopColor="#67E8F9" />
        </linearGradient>
      </defs>
    </svg>
  );
}
