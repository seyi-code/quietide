/**
 * Binaural / isochronic tone engine.
 * - stereo: classic L/R frequency offset (headphones)
 * - speaker: amplitude-modulated mono tone so the pulse is audible without headphones
 */

export type BinauralPresetId =
  | "delta-sleep"
  | "theta-calm"
  | "alpha-focus"
  | "beta-work"
  | "gamma-clarity"
  | "solfeggio-528";

export type OutputMode = "stereo" | "speaker";

export interface BinauralPreset {
  id: BinauralPresetId;
  label: string;
  emoji: string;
  beatHz: number;
  carrierHz: number;
  hint: string;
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
  private monoOsc: OscillatorNode | null = null;
  private monoGain: OscillatorNode | null = null;
  private monoGainGain: GainNode | null = null;
  private monoCarrierGain: GainNode | null = null;
  private running = false;
  private mode: OutputMode = "stereo";

  private ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private teardownNodes() {
    try {
      this.leftOsc?.stop();
      this.rightOsc?.stop();
      this.monoOsc?.stop();
      this.monoLfo?.stop();
    } catch {
      /* */
    }
    this.leftOsc = null;
    this.rightOsc = null;
    this.leftGain = null;
    this.rightGain = null;
    this.merger = null;
    this.monoOsc = null;
    this.monoLfo = null;
    this.monoLfoGain = null;
    this.monoCarrierGain = null;
    this.running = false;
  }

  /**
   * volume: 0–1 from UI slider. Mapped louder than before so phone speakers work.
   * mode: stereo = true binaural; speaker = isochronic (AM) mono pulse.
   */
  set(
    enabled: boolean,
    beatHz: number,
    carrierHz: number,
    volume: number,
    mode: OutputMode = "stereo"
  ) {
    const ctx = this.ensure();
    if (!enabled || volume <= 0) {
      this.stop();
      return;
    }

    const leftF = Math.max(40, Math.min(900, carrierHz));
    const beat = Math.max(0.5, Math.min(60, beatHz));
    // Was ~0.28 max → now up to ~0.72 so browser/app speakers are usable
    const vol = Math.max(0.02, Math.min(0.72, volume * 0.72));

    if (this.running && this.mode !== mode) {
      this.teardownNodes();
    }
    this.mode = mode;

    if (mode === "speaker") {
      this.setSpeaker(ctx, leftF, beat, vol);
    } else {
      this.setStereo(ctx, leftF, leftF + beat, vol);
    }

    this.master!.gain.setTargetAtTime(1, ctx.currentTime, 0.08);
  }

  private setStereo(ctx: AudioContext, leftF: number, rightF: number, vol: number) {
    if (!this.running) {
      this.merger = ctx.createChannelMerger(2);
      this.merger.connect(this.master!);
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
      this.leftGain.connect(this.merger, 0, 0);
      this.rightGain.connect(this.merger, 0, 1);
      this.leftOsc.start();
      this.rightOsc.start();
      this.running = true;
    } else {
      this.leftOsc!.frequency.setTargetAtTime(leftF, ctx.currentTime, 0.05);
      this.rightOsc!.frequency.setTargetAtTime(rightF, ctx.currentTime, 0.05);
      this.leftGain!.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
      this.rightGain!.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
    }
  }

  /** Isochronic-style AM: carrier × LFO at beat rate — works on mono speakers. */
  private setSpeaker(ctx: AudioContext, carrierF: number, beat: number, vol: number) {
    if (!this.running) {
      this.monoOsc = ctx.createOscillator();
      this.monoLfo = ctx.createOscillator();
      this.monoLfoGain = ctx.createGain();
      this.monoCarrierGain = ctx.createGain();
      this.monoOsc.type = "sine";
      this.monoLfo.type = "sine";
      this.monoOsc.frequency.value = carrierF;
      this.monoLfo.frequency.value = beat;
      // AM depth ~70%
      this.monoLfoGain.gain.value = vol * 0.45;
      this.monoCarrierGain.gain.value = vol * 0.55;
      this.monoLfo.connect(this.monoLfoGain);
      this.monoLfoGain.connect(this.monoCarrierGain.gain);
      this.monoOsc.connect(this.monoCarrierGain);
      this.monoCarrierGain.connect(this.master!);
      this.monoOsc.start();
      this.monoLfo.start();
      this.running = true;
    } else {
      this.monoOsc!.frequency.setTargetAtTime(carrierF, ctx.currentTime, 0.05);
      this.monoLfo!.frequency.setTargetAtTime(beat, ctx.currentTime, 0.05);
      this.monoLfoGain!.gain.setTargetAtTime(vol * 0.45, ctx.currentTime, 0.08);
      this.monoCarrierGain!.gain.setTargetAtTime(vol * 0.55, ctx.currentTime, 0.08);
    }
  }

  stop() {
    if (!this.ctx) return;
    if (this.master) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    window.setTimeout(() => this.teardownNodes(), 120);
  }
}

export const binauralEngine = new BinauralEngine();
