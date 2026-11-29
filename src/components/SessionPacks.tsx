"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** Save / recall mixer snapshot + sleep timer as a named pack. */
export function SessionPacks({ className }: { className?: string }) {
  const sounds = useAppStore((s) => s.sounds);
  const sleepTimerMinutes = useAppStore((s) => s.sleepTimerMinutes);
  const sessionPacks = useAppStore((s) => s.sessionPacks);
  const saveSessionPack = useAppStore((s) => s.saveSessionPack);
  const applySessionPack = useAppStore((s) => s.applySessionPack);
  const removeSessionPack = useAppStore((s) => s.removeSessionPack);
  const [name, setName] = useState("");

  const save = () => {
    const label = name.trim() || `Pack ${sessionPacks.length + 1}`;
    saveSessionPack({
      name: label,
      timerMinutes: sleepTimerMinutes,
      layers: Object.fromEntries(
        sounds.filter((s) => s.active).map((s) => [s.id, s.volume])
      ),
    });
    setName("");
  };

  return (
    <section className={cn("space-y-3", className)}>
      <div>
        <h2 className="text-sm font-medium text-quietide-soft">Session packs</h2>
        <p className="text-xs text-quietide-muted">Save current mix + timer</p>
      </div>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name this pack"
          className="min-w-0 flex-1 rounded-xl border border-quietide bg-quietide-card px-3 py-2 text-sm text-quietide-soft placeholder:text-quietide-muted"
        />
        <Button size="sm" variant="secondary" onClick={save}>
          Save
        </Button>
      </div>
      {sessionPacks.length === 0 ? (
        <p className="text-xs text-quietide-muted">No packs yet.</p>
      ) : (
        <ul className="space-y-2">
          {sessionPacks.map((p) => (
            <li
              key={p.id}
              className="glass-card flex items-center gap-2 rounded-xl px-3 py-2"
            >
              <button
                type="button"
                onClick={() => applySessionPack(p.id)}
                className="min-w-0 flex-1 text-left text-sm text-quietide-soft"
              >
                {p.name}
                <span className="ml-2 text-xs text-quietide-muted">
                  {p.timerMinutes ? `${p.timerMinutes}m` : "no timer"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeSessionPack(p.id)}
                className="text-xs text-quietide-muted hover:text-red-300"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
