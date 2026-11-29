/**
 * Optional binaural beat generator (stereo).
 * Headphones recommended for the beat effect.
 */

export type BinauralPresetId =
  | "delta-sleep"
  | "theta-calm"
  | "alpha-focus"
  | "beta-work"
  | "gamma-clarity"
  | "solfeggio-528";

export interface BinauralPreset {
  id: BinauralPresetId;
  label: string;
  emoji: string;
  beatHz: number;
  carrierHz: number;
  hint: string;
  /** Requires Quietide Plus local unlock */
  plus?: boolean;
}

export const BINAURAL_PRESETS: BinauralPreset[] = [
  {
    id: "delta-sleep",
    label: "Deep rest",
    emoji: "🌙",
    beatHz: 2,
    carrierHz: 180,
    hint: "Delta · soft drift",
  },
  {
    id: "theta-calm",
    label: "Quiet mind",
    emoji: "🌊",
    beatHz: 6,
    carrierHz: 200,
    hint: "Theta · settle",
  },
  {
    id: "alpha-focus",
    label: "Steady focus",
    emoji: "◎",
    beatHz: 10,
    carrierHz: 220,
    hint: "Alpha · clear",
  },
  {
    id: "beta-work",
    label: "Work pulse",
    emoji: "⚡",
    beatHz: 16,
    carrierHz: 240,
    hint: "Beta · alert",
  },
  {
    id: "gamma-clarity",
    label: "Clarity",
    emoji: "✦",
    beatHz: 40,
    carrierHz: 200,
    hint: "Gamma · Plus",
    plus: true,
  },
  {
    id: "solfeggio-528",
    label: "Soft 528",
    emoji: "◇",
    beatHz: 8,
    carrierHz: 528,
    hint: "Tone stack · Plus",
    plus: true,
  },
];

class BinauralEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private running = false;

  private ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.merger = this.ctx.createChannelMerger(2);
      this.merger.connect(this.master);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  set(enabled: boolean, beatHz: number, carrierHz: number, volume: number) {
    const ctx = this.ensure();
    if (!enabled || volume <= 0) {
      this.stop();
      return;
    }

    const leftF = Math.max(40, Math.min(900, carrierHz));
    const rightF = leftF + Math.max(0.5, Math.min(60, beatHz));
    const vol = Math.max(0, Math.min(0.35, volume * 0.28));

    if (!this.running) {
      this.leftOsc = ctx.createOscillator();
      this.rightOsc = ctx.createOscillator();
      this.leftGain = ctx.createGain();
      this.rightGain = ctx.createGain();
      this.leftOsc.type = "sine";
      this.rightOsc.type = "sine";
      this.leftOsc.frequency.value = leftF;
      this.rightOsc.frequency.value = rightF;
      this.leftGain.gain.value = vol;
      this.rightGain.gain.value = vol;
      this.leftOsc.connect(this.leftGain);
      this.rightOsc.connect(this.rightGain);
      this.leftGain.connect(this.merger!, 0, 0);
      this.rightGain.connect(this.merger!, 0, 1);
      this.leftOsc.start();
      this.rightOsc.start();
      this.running = true;
    } else {
      this.leftOsc!.frequency.setTargetAtTime(leftF, ctx.currentTime, 0.05);
      this.rightOsc!.frequency.setTargetAtTime(rightF, ctx.currentTime, 0.05);
      this.leftGain!.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
      this.rightGain!.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
    }

    this.master!.gain.setTargetAtTime(1, ctx.currentTime, 0.1);
  }

  stop() {
    if (!this.ctx || !this.running) {
      if (this.master) this.master.gain.value = 0;
      return;
    }
    try {
      this.leftOsc?.stop();
      this.rightOsc?.stop();
    } catch {
      /* */
    }
    this.leftOsc = null;
    this.rightOsc = null;
    this.leftGain = null;
    this.rightGain = null;
    this.running = false;
    if (this.master) this.master.gain.value = 0;
  }
}

export const binauralEngine = new BinauralEngine();
