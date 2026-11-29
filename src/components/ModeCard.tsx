"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { ModeArt } from "@/components/brand/ModeArt";

interface ModeCardProps {
  title: string;
  description: string;
  href: string;
  icon: "sleep" | "relax" | "focus" | "sos" | "guided" | "breathe";
  className?: string;
}

const artMap: Record<string, "sleep" | "focus" | "breathe" | "guided" | "sos"> = {
  sleep: "sleep",
  guided: "guided",
  breathe: "breathe",
  relax: "breathe",
  focus: "focus",
  sos: "sos",
};

const wells: Record<string, string> = {
  sleep: "from-indigo-500/30 via-violet-500/15 to-transparent",
  guided: "from-violet-500/30 via-fuchsia-500/10 to-transparent",
  breathe: "from-sky-500/30 via-cyan-500/10 to-transparent",
  focus: "from-blue-500/30 via-indigo-500/10 to-transparent",
  relax: "from-sky-500/30 via-cyan-500/10 to-transparent",
  sos: "from-teal-500/30 via-emerald-500/10 to-transparent",
};

export function ModeCard({ title, description, href, icon, className }: ModeCardProps) {
  const art = artMap[icon] ?? "breathe";
  const well = wells[icon] ?? wells.relax;

  return (
    <Link
      href={href}
      className={cn(
        "glass-card group relative flex flex-col gap-4 overflow-hidden rounded-3xl p-5 transition-all duration-300",
        "hover:border-quietide-primary/30 hover:shadow-xl hover:shadow-quietide-primary/10 active:scale-[0.99]",
        className
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-80 blur-2xl transition-opacity group-hover:opacity-100",
          well
        )}
        aria-hidden
      />
      <div className="relative">
        <ModeArt id={art} />
      </div>
      <div className="relative">
        <h3 className="text-lg font-semibold tracking-tight text-quietide-soft">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-quietide-muted">{description}</p>
      </div>
    </Link>
  );
}
