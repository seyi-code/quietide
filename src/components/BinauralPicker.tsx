"use client";

import { useEffect, useState } from "react";
import { BINAURAL_PRESETS, binauralEngine, type BinauralPresetId } from "@/lib/binaural";
import { cn } from "@/lib/utils";

interface BinauralPickerProps {
  /** Only generate audio when live (session running) */
  live: boolean;
  className?: string;
}

export function BinauralPicker({ live, className }: BinauralPickerProps) {
  const [activeId, setActiveId] = useState<BinauralPresetId | null>(null);
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    if (!live || !activeId) {
      binauralEngine.stop();
      return;
    }
    const p = BINAURAL_PRESETS.find((x) => x.id === activeId);
    if (!p) return;
    binauralEngine.set(true, p.beatHz, p.carrierHz, volume);
    return () => binauralEngine.stop();
  }, [live, activeId, volume]);

  useEffect(() => () => binauralEngine.stop(), []);

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-quietide-soft">Binaural tone</h2>
          <p className="text-xs text-quietide-muted">Optional · stereo headphones recommended</p>
        </div>
        {activeId && (
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="text-xs text-quietide-muted hover:text-quietide-soft"
          >
            Off
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {BINAURAL_PRESETS.map((p) => {
          const on = activeId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveId(on ? null : p.id)}
              className={cn(
                "glass-card rounded-2xl p-3 text-left transition-all active:scale-[0.98]",
                on
                  ? "border-quietide-primary/40 ring-1 ring-quietide-primary/30"
                  : "hover:border-quietide-primary/20"
              )}
            >
              <span className="text-lg" aria-hidden>
                {p.emoji}
              </span>
              <p className="mt-1 text-sm font-medium text-quietide-soft">{p.label}</p>
              <p className="text-[11px] text-quietide-muted">{p.hint}</p>
            </button>
          );
        })}
      </div>

      {activeId && (
        <label className="flex items-center gap-3 text-xs text-quietide-muted">
          <span className="w-12 shrink-0">Level</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-1.5 w-full accent-quietide-primary"
          />
        </label>
      )}
    </section>
  );
}
