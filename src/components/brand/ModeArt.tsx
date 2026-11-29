"use client";

import { cn } from "@/lib/utils";

type ModeArtId = "sleep" | "focus" | "breathe" | "guided" | "sos";

/** Compact illustrated tiles for home / cards — Quietide visual language. */
export function ModeArt({ id, className }: { id: ModeArtId; className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={cn("h-14 w-14", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`ma-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6B8CFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id={`mg-${id}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#8EB0FF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#06080E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="80" height="80" rx="20" fill={`url(#mg-${id})`} />
      {id === "sleep" && (
        <>
          <path
            d="M52 22c-12 2-20 12-20 24 0 6 2.5 12 7 16-10-2-17-11-17-21 0-13 11-23 24-23 1.5 0 3 .2 4 .5-0.3 1.2-0.3 2.4 2 3.5z"
            fill={`url(#ma-${id})`}
          />
          <circle cx="58" cy="28" r="2" fill="#E2E8F0" opacity="0.7" />
          <circle cx="48" cy="18" r="1.2" fill="#E2E8F0" opacity="0.5" />
        </>
      )}
      {id === "focus" && (
        <>
          <circle cx="40" cy="40" r="18" stroke={`url(#ma-${id})`} strokeWidth="3" fill="none" />
          <circle cx="40" cy="40" r="8" fill={`url(#ma-${id})`} opacity="0.85" />
          <circle cx="40" cy="40" r="3" fill="#0B0F1A" />
        </>
      )}
      {id === "breathe" && (
        <>
          <ellipse cx="40" cy="40" rx="22" ry="14" stroke={`url(#ma-${id})`} strokeWidth="2.5" fill="none" opacity="0.5" />
          <ellipse cx="40" cy="40" rx="14" ry="9" stroke={`url(#ma-${id})`} strokeWidth="2.5" fill="none" opacity="0.75" />
          <ellipse cx="40" cy="40" rx="6" ry="4" fill={`url(#ma-${id})`} />
        </>
      )}
      {id === "guided" && (
        <>
          <path
            d="M40 18l4 12h12l-10 8 4 12-10-7-10 7 4-12-10-8h12z"
            fill={`url(#ma-${id})`}
            opacity="0.9"
          />
        </>
      )}
      {id === "sos" && (
        <>
          <path
            d="M20 42c6-10 14-10 20 0s14 10 20 0"
            stroke={`url(#ma-${id})`}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M24 50c5-7 11-7 16 0s11 7 16 0"
            stroke={`url(#ma-${id})`}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
        </>
      )}
    </svg>
  );
}
