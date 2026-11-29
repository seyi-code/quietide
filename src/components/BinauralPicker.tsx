"use client";

import { useEffect, useRef, useState } from "react";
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

const PREVIEW_MS = 4000;

export function BinauralPicker({ live, className }: BinauralPickerProps) {
  const plusUnlocked = useAppStore((s) => s.plusUnlocked);
  const [activeId, setActiveId] = useState<BinauralPresetId | null>(null);
  const [volume, setVolume] = useState(0.85);
  const [showPro, setShowPro] = useState(false);
  const [beatHz, setBeatHz] = useState(10);
  const [carrierHz, setCarrierHz] = useState(220);
  const [custom, setCustom] = useState(false);
  const [output, setOutput] = useState<OutputMode>("speaker");
  const [previewing, setPreviewing] = useState(false);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPreviewTimer = () => {
    if (previewTimer.current) {
      clearTimeout(previewTimer.current);
      previewTimer.current = null;
    }
  };

  // Session running → continuous tone. Idle → optional short preview only.
  useEffect(() => {
    if (live) {
      clearPreviewTimer();
      setPreviewing(false);
      if (custom) {
        binauralEngine.set(true, beatHz, carrierHz, volume, output);
      } else if (activeId) {
        const p = BINAURAL_PRESETS.find((x) => x.id === activeId);
        if (p) binauralEngine.set(true, p.beatHz, p.carrierHz, volume, output);
        else binauralEngine.stop();
      } else {
        binauralEngine.stop();
      }
      return () => {
        if (!live) binauralEngine.stop();
      };
    }

    // not live
    if (!previewing) {
      binauralEngine.stop();
      return;
    }
    if (custom) {
      binauralEngine.set(true, beatHz, carrierHz, volume, output);
    } else if (activeId) {
      const p = BINAURAL_PRESETS.find((x) => x.id === activeId);
      if (p) binauralEngine.set(true, p.beatHz, p.carrierHz, volume, output);
    }
    return () => {
      /* keep until timer ends or selection changes */
    };
  }, [live, activeId, volume, custom, beatHz, carrierHz, output, previewing]);

  useEffect(() => () => {
    clearPreviewTimer();
    binauralEngine.stop();
  }, []);

  const startPreview = () => {
    if (live) return;
    clearPreviewTimer();
    setPreviewing(true);
    previewTimer.current = setTimeout(() => {
      setPreviewing(false);
      binauralEngine.stop();
      previewTimer.current = null;
    }, PREVIEW_MS);
  };

  const selectPreset = (id: BinauralPresetId) => {
    const on = !custom && activeId === id;
    if (on) {
      setActiveId(null);
      setCustom(false);
      setPreviewing(false);
      clearPreviewTimer();
      binauralEngine.stop();
      return;
    }
    const p = BINAURAL_PRESETS.find((x) => x.id === id);
    setCustom(false);
    setActiveId(id);
    if (p) {
      setBeatHz(p.beatHz);
      setCarrierHz(p.carrierHz);
    }
    startPreview();
  };

  const visible = BINAURAL_PRESETS.filter((p) => !p.plus || plusUnlocked);
  const active = activeId || custom;

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-quietide-soft">Binaural tone</h2>
          <p className="text-xs text-quietide-muted">
            {live
              ? output === "stereo"
                ? "Playing · headphones"
                : "Playing · speaker pulse"
              : previewing
              ? "Preview · stops in a few seconds"
              : "Tap a tone to preview · Start Sleep to keep it"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {active && (
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setCustom(false);
                setPreviewing(false);
                clearPreviewTimer();
                binauralEngine.stop();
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
        {(["speaker", "stereo"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setOutput(m);
              if (active) startPreview();
            }}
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
              onClick={() => selectPreset(p.id)}
              aria-pressed={on}
              className={cn(
                "rounded-2xl border p-3 text-left transition-all active:scale-[0.98]",
                on
                  ? "border-quietide-primary bg-quietide-primary/20 ring-2 ring-quietide-primary/50"
                  : "glass-card border-transparent hover:border-quietide-primary/20"
              )}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-lg" aria-hidden>
                  {p.emoji}
                </span>
                {on && (
                  <span className="rounded-full bg-quietide-primary px-1.5 py-0.5 text-[10px] font-medium text-white">
                    On
                  </span>
                )}
              </div>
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
                startPreview();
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
                startPreview();
              }}
              className="h-1.5 w-full accent-quietide-primary"
            />
            <span className="w-10 tabular-nums text-quietide-soft">{carrierHz}</span>
          </label>
          <p className="text-[11px] text-quietide-muted">
            Speaker = pulsing volume. Headphones = left/right pitch offset.
          </p>
        </div>
      )}

      {active && (
        <label className="flex items-center gap-3 text-xs text-quietide-muted">
          <span className="w-12 shrink-0">Level</span>
          <input
            type="range"
            min={0.2}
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
