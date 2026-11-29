"use client";

import { useEffect, useState } from "react";
import {
  BINAURAL_PRESETS,
  binauralEngine,
  type BinauralPresetId,
  type OutputMode,
} from "@/lib/binaural";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

interface BinauralPickerProps {
  live: boolean;
  className?: string;
}

export function BinauralPicker({ live, className }: BinauralPickerProps) {
  const plusUnlocked = useAppStore((s) => s.plusUnlocked);
  const [activeId, setActiveId] = useState<BinauralPresetId | null>(null);
  const [volume, setVolume] = useState(0.75);
  const [showPro, setShowPro] = useState(false);
  const [beatHz, setBeatHz] = useState(10);
  const [carrierHz, setCarrierHz] = useState(220);
  const [custom, setCustom] = useState(false);
  const [output, setOutput] = useState<OutputMode>("stereo");

  useEffect(() => {
    if (!live) {
      binauralEngine.stop();
      return;
    }
    if (custom) {
      binauralEngine.set(true, beatHz, carrierHz, volume, output);
      return () => binauralEngine.stop();
    }
    if (!activeId) {
      binauralEngine.stop();
      return;
    }
    const p = BINAURAL_PRESETS.find((x) => x.id === activeId);
    if (!p) return;
    binauralEngine.set(true, p.beatHz, p.carrierHz, volume, output);
    return () => binauralEngine.stop();
  }, [live, activeId, volume, custom, beatHz, carrierHz, output]);

  useEffect(() => () => binauralEngine.stop(), []);

  const visible = BINAURAL_PRESETS.filter((p) => !p.plus || plusUnlocked);
  const active = activeId || custom;

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-quietide-soft">Binaural tone</h2>
          <p className="text-xs text-quietide-muted">
            {output === "stereo"
              ? "Stereo · best with headphones"
              : "Speaker · works on phone / browser"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {active && (
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setCustom(false);
              }}
              className="text-xs text-quietide-muted hover:text-quietide-soft"
            >
              Off
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowPro((v) => !v)}
            className="text-xs text-quietide-primary hover:underline"
          >
            {showPro ? "Hide pro" : "Fine-tune"}
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {(["stereo", "speaker"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setOutput(m)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs transition-colors",
              output === m
                ? "bg-quietide-primary text-white"
                : "bg-quietide-card text-quietide-muted"
            )}
          >
            {m === "stereo" ? "Headphones" : "Speaker / phone"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {visible.map((p) => {
          const on = !custom && activeId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setCustom(false);
                setActiveId(on ? null : p.id);
                if (!on) {
                  setBeatHz(p.beatHz);
                  setCarrierHz(p.carrierHz);
                }
              }}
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

      {!plusUnlocked && (
        <p className="text-[11px] text-quietide-muted">
          Extra tones: Quietide Plus in Settings (local unlock for now).
        </p>
      )}

      {showPro && (
        <div className="glass-card space-y-3 rounded-2xl p-4">
          <p className="text-xs font-medium text-quietide-soft">Carrier & beat</p>
          <label className="flex items-center gap-3 text-xs text-quietide-muted">
            <span className="w-16 shrink-0">Beat Hz</span>
            <input
              type="range"
              min={1}
              max={40}
              step={0.5}
              value={beatHz}
              onChange={(e) => {
                setBeatHz(Number(e.target.value));
                setCustom(true);
                setActiveId(null);
              }}
              className="h-1.5 w-full accent-quietide-primary"
            />
            <span className="w-10 tabular-nums text-quietide-soft">{beatHz}</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-quietide-muted">
            <span className="w-16 shrink-0">Carrier</span>
            <input
              type="range"
              min={100}
              max={600}
              step={5}
              value={carrierHz}
              onChange={(e) => {
                setCarrierHz(Number(e.target.value));
                setCustom(true);
                setActiveId(null);
              }}
              className="h-1.5 w-full accent-quietide-primary"
            />
            <span className="w-10 tabular-nums text-quietide-soft">{carrierHz}</span>
          </label>
          <p className="text-[11px] text-quietide-muted">
            Headphones = true binaural. Speaker = pulsed tone on one channel.
          </p>
        </div>
      )}

      {active && (
        <label className="flex items-center gap-3 text-xs text-quietide-muted">
          <span className="w-12 shrink-0">Level</span>
          <input
            type="range"
            min={0.15}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-1.5 w-full accent-quietide-primary"
          />
          <span className="w-8 tabular-nums text-quietide-soft">{Math.round(volume * 100)}</span>
        </label>
      )}
    </section>
  );
}
