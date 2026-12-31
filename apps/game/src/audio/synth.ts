/** A small 16-bit style synth: simple waves and noise, through a short, dark echo. */

import { PRESETS, soundOf, type Patch, type Wave } from './patch';

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

interface Voice {
  at: number;
  midi: number;
  length: number;
  gain: number;
  wave: OscillatorType;
  cutoff?: number;
  attack?: number;
  echo?: number;
  glideTo?: number;
}

export interface LeadVoice {
  /** moves the pitch, for slides and bends */
  to(midi: number): void;
  /** lets the note ring out after a delay, in seconds; a small `tail` cuts it short */
  release(delay?: number, tail?: number): void;
  /** takes back a release, because the string is still going */
  hold(): void;
}

/** How loud each effect is next to the rest: the beat and your guitar come first. */
const MIX: Partial<Record<Fx, number>> = {
  shot: 1.4,
  boom: 0.45,
  swing: 1.4,
  flip: 1.7,
  slide: 0.7,
  roll: 2.2,
  spin: 2.2,
  stomp: 0.55,
  barrage: 2.2,
  cart: 1.7,
  boss: 1.3,
  power: 1.8,
  alarm: 1.5,
  chase: 0.9,
};

export type Fx =
  | 'shot'
  | 'boom'
  | 'swing'
  | 'flip'
  | 'slide'
  | 'roll'
  | 'dash'
  | 'spin'
  | 'stomp'
  | 'barrage'
  | 'hurt'
  | 'wrong'
  | 'cart'
  | 'chase'
  | 'boss'
  | 'wreck'
  | 'power'
  | 'page'
  | 'alarm'
  | 'clear'
  | 'out'
  | 'star';

export class Synth {
  readonly ctx = new AudioContext({ latencyHint: 'interactive' });
  private readonly dry = this.ctx.createGain();
  private readonly echo = this.ctx.createGain();
  /** the game's effects, with their own volume */
  private readonly effects = this.ctx.createGain();
  private silent = false;
  /** where new sounds go */
  private into = this.dry;
  private readonly noiseBuffer: AudioBuffer;
  // The guitar's own path. Every note has its own oscillators, filter and grit, so
  // chords stay clear; they meet here, at the volume, on the way out and to the echo.
  private readonly leadVolume = this.ctx.createGain();
  private readonly leadEcho = this.ctx.createGain();
  private readonly scope = this.ctx.createAnalyser();
  private readonly ringing = new Set<{ filter: BiquadFilterNode; grit: WaveShaperNode }>();
  private gritCurve: Float32Array<ArrayBuffer> | null = null;
  private readonly shapes: Partial<Record<Wave, PeriodicWave>>;
  private patch: Patch = PRESETS[0]![1];

  constructor() {
    const { ctx } = this;
    const out = ctx.createDynamicsCompressor();
    out.connect(ctx.destination);
    this.dry.gain.value = 0.8;
    this.dry.connect(out);
    this.effects.connect(this.dry);
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = 0.144;
    const dark = ctx.createBiquadFilter();
    dark.type = 'lowpass';
    dark.frequency.value = 2400;
    const back = ctx.createGain();
    back.gain.value = 0.38;
    this.echo.connect(delay);
    delay.connect(dark);
    dark.connect(back);
    back.connect(delay);
    dark.connect(this.dry);
    this.leadVolume.connect(this.dry);
    this.leadVolume.connect(this.leadEcho).connect(this.echo);
    this.leadVolume.connect(this.scope);
    this.scope.fftSize = 1024;
    // Built from harmonics: a narrow pulse, and organ pipes.
    const wave = (level: (n: number) => number) =>
      ctx.createPeriodicWave(
        new Float32Array(33),
        Float32Array.from({ length: 33 }, (_, n) => (n ? level(n) : 0)),
      );
    const pipes: Record<number, number> = { 1: 1, 2: 0.7, 3: 0.5, 4: 0.4, 6: 0.25, 8: 0.2 };
    this.shapes = {
      pulse: wave((n) => (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.2)),
      organ: wave((n) => pipes[n] ?? 0),
    };
    this.setPatch(this.patch);
    this.noiseBuffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    // Held samples make the noise crunchy, like a low-rate drum sample.
    let held = 0;
    for (let i = 0; i < data.length; i++) {
      if (i % 3 === 0) held = Math.random() * 2 - 1;
      data[i] = held;
    }
  }

  get latency(): number {
    return (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0);
  }

  tone(v: Voice): void {
    const { ctx } = this;
    const at = Math.max(v.at, ctx.currentTime);
    const osc = ctx.createOscillator();
    osc.type = v.wave;
    osc.frequency.setValueAtTime(mtof(v.midi), at);
    if (v.glideTo !== undefined)
      osc.frequency.exponentialRampToValueAtTime(mtof(v.glideTo), at + v.length);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(v.gain, at + (v.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, at + v.length);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = v.cutoff ?? 5000;
    osc.connect(f).connect(g);
    this.route(g, v.echo ?? 0);
    osc.start(at);
    osc.stop(at + v.length + 0.02);
    osc.onended = () => g.disconnect();
  }

  noise(
    when: number,
    length: number,
    gain: number,
    type: BiquadFilterType,
    frequency: number,
    echo = 0,
  ): void {
    const { ctx } = this;
    const at = Math.max(when, ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(f).connect(g);
    this.route(g, echo);
    src.start(at, Math.random() * 0.1);
    src.stop(at + length + 0.02);
    src.onended = () => g.disconnect();
  }

  private route(node: GainNode, echo: number): void {
    node.connect(this.into);
    if (!echo) return;
    const send = this.ctx.createGain();
    send.gain.value = echo;
    node.connect(send).connect(this.echo);
  }

  // --- Effects, each easy to tell apart without looking ---
  /** How loud the game's effects are, from 0 to 10. */
  setEffects(level: number): void {
    this.silent = level === 0;
    this.effects.gain.setTargetAtTime((level / 7) ** 1.5, this.ctx.currentTime, 0.02);
  }

  /** Plays an effect now. `size` is a note's length in beats, or a weapon's power. */
  fx(name: Fx, size = 1): void {
    // The volume only takes hold once something passes through it, so off means off here.
    if (this.silent) return;
    const at = this.ctx.currentTime;
    const mix = MIX[name] ?? 1;
    const zap = (
      after: number,
      midi: number,
      to: number,
      length: number,
      gain: number,
      wave: OscillatorType = 'square',
    ) => this.tone({ at: at + after, midi, glideTo: to, length, gain: gain * mix, wave });
    const hiss = (
      after: number,
      length: number,
      gain: number,
      type: BiquadFilterType,
      frequency: number,
    ) => this.noise(at + after, length, gain * mix, type, frequency);
    this.into = this.effects;
    switch (name) {
      case 'shot':
        for (let i = 0; i < size; i++) {
          hiss(i * 0.045, 0.07, 0.3, 'bandpass', 2400);
          zap(i * 0.045, 84, 48, 0.09, 0.1);
        }
        break;
      case 'boom':
        hiss(0.03, 0.18 + size * 0.14, 0.55, 'lowpass', 900);
        hiss(0.03, 0.07, 0.25, 'bandpass', 1800);
        zap(0.03, 46, 22, 0.2 + size * 0.07, 0.4, 'sine');
        // The Ink squeals as it goes.
        zap(0.06, 92, 68, 0.12, 0.05);
        break;
      case 'swing':
        hiss(0, 0.09, 0.3, 'bandpass', 900);
        hiss(0.06, 0.1, 0.35, 'bandpass', 2000);
        break;
      case 'flip':
        zap(0, 60, 86, 0.22, 0.09, 'triangle');
        break;
      case 'slide':
        hiss(0, 0.32, 0.28, 'highpass', 3000);
        break;
      case 'roll':
        for (let i = 0; i < 3; i++) zap(i * 0.05, 52 + i * 5, 46, 0.05, 0.12, 'triangle');
        break;
      case 'dash':
        hiss(0, 0.16, 0.3, 'bandpass', 3600);
        zap(0, 72, 96, 0.1, 0.05);
        break;
      case 'spin':
        for (let i = 0; i < 4; i++) zap(i * 0.055, 70 + i * 4, 82 + i * 4, 0.05, 0.08);
        break;
      case 'stomp':
        zap(0, 55, 28, 0.13, 0.4, 'sine');
        hiss(0, 0.06, 0.25, 'lowpass', 1400);
        break;
      case 'barrage':
        for (let i = 0; i < 6; i++) hiss(i * 0.07, 0.05, 0.22, 'bandpass', 2200 + (i % 2) * 700);
        break;
      case 'hurt':
        zap(0, 64, 34, 0.3, 0.2);
        hiss(0, 0.16, 0.35, 'lowpass', 1100);
        break;
      case 'wrong':
        zap(0, 45, 42, 0.14, 0.13);
        break;
      case 'cart':
        for (let i = 0; i < 4; i++) {
          zap(i * 0.11, 88 - (i % 2) * 5, 86 - (i % 2) * 5, 0.08, 0.06);
          hiss(i * 0.11, 0.05, 0.2, 'bandpass', 3200);
        }
        break;
      case 'chase':
        zap(0, 38, 29, 0.6, 0.22, 'sawtooth');
        zap(0.05, 45, 33, 0.55, 0.14, 'sawtooth');
        hiss(0, 0.45, 0.25, 'lowpass', 500);
        break;
      case 'boss':
        for (let i = 0; i < 3; i++) {
          zap(i * 0.17, 41 - i * 3, 40 - i * 3, 0.17, 0.2, 'sawtooth');
          hiss(i * 0.17, 0.12, 0.3, 'lowpass', 700);
        }
        break;
      case 'wreck':
        for (let i = 0; i < (size > 5 ? 8 : 3); i++) {
          hiss(i * 0.09, 0.4, 0.45, 'lowpass', 500 + (i % 3) * 350);
          zap(i * 0.09, 44 - i, 22, 0.3, 0.3, 'sine');
        }
        break;
      case 'power':
        [60, 64, 67, 72, 76].forEach((m, i) => zap(i * 0.05, m + 12, m + 12, 0.1, 0.09));
        break;
      case 'page':
        hiss(0, 0.14, 0.12, 'highpass', 5000);
        break;
      case 'alarm':
        for (const t of [0, 0.14]) zap(t, 81, 81, 0.08, 0.1);
        break;
      case 'clear':
        [67, 72, 76, 79].forEach((m, i) => zap(i * 0.11, m, m, i === 3 ? 0.7 : 0.12, 0.12));
        [64, 67].forEach((m) => zap(0.33, m, m, 0.7, 0.07));
        break;
      case 'out':
        [67, 63, 60, 55].forEach((m, i) =>
          zap(i * 0.17, m, m - (i === 3 ? 7 : 1), i === 3 ? 0.6 : 0.18, 0.12, 'triangle'),
        );
        break;
      case 'star':
        zap(0, 88, 88, 0.07, 0.1);
        zap(0.06, 95, 95, 0.3, 0.1);
    }
    this.into = this.dry;
  }
  blip(): void {
    this.tone({ at: this.ctx.currentTime, midi: 84, length: 0.05, gain: 0.05, wave: 'square' });
  }
  /** Changes the guitar's sound, including notes that are already ringing. */
  setPatch(patch: Patch): void {
    this.patch = patch;
    const p = soundOf(patch);
    const now = this.ctx.currentTime;
    this.leadVolume.gain.setTargetAtTime(p.volume, now, 0.02);
    this.leadEcho.gain.setTargetAtTime(p.echo, now, 0.02);
    this.gritCurve = p.drive
      ? Float32Array.from(
          { length: 2049 },
          (_, i) => Math.tanh(p.drive * (i / 1024 - 1)) / p.drive ** 0.6,
        )
      : null;
    for (const { filter: f, grit } of this.ringing) {
      grit.curve = this.gritCurve;
      f.frequency.cancelScheduledValues(now);
      f.frequency.setTargetAtTime(p.cutoff, now, 0.03);
      f.Q.setTargetAtTime(p.q, now, 0.03);
    }
  }

  /** The guitar's sound wave right now, from -1 to 1, for drawing. */
  wave(into: Float32Array<ArrayBuffer>): void {
    this.scope.getFloatTimeDomainData(into);
  }

  /** Your guitar's voice: rings like a string, slowly fading, until it is released. */
  lead(when: number, midi: number, velocity: number): LeadVoice {
    const { ctx } = this;
    const { wave, octave } = this.patch;
    const p = soundOf(this.patch);
    const shift = octave * 12;
    const at = Math.max(when, ctx.currentTime);
    const end = at + 14;
    const peak = 0.05 + (velocity / 127) * 0.12;
    const full = at + p.attack;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(peak, full);
    out.gain.setTargetAtTime(peak * 0.7, full, 0.12);
    out.gain.setTargetAtTime(0.0001, full + 0.4, p.fade);
    // Letting go is a separate stage, so it can be taken back when a slide carries on.
    const hand = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = p.q;
    f.frequency.setValueAtTime(Math.min(18000, p.cutoff * p.sweep), at);
    f.frequency.setTargetAtTime(p.cutoff, full, 0.16);
    const grit = ctx.createWaveShaper();
    grit.curve = this.gritCurve;
    f.connect(out).connect(hand).connect(grit).connect(this.leadVolume);
    const voice = { filter: f, grit };
    this.ringing.add(voice);
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 5.5;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, at);
    depth.gain.setTargetAtTime(p.vibrato, at + 0.2, 0.2);
    vibrato.connect(depth);
    const oscillators = [-1, 1].map((side) => {
      const osc = ctx.createOscillator();
      const shape = this.shapes[wave];
      if (shape) osc.setPeriodicWave(shape);
      else osc.type = wave === 'saw' ? 'sawtooth' : (wave as OscillatorType);
      osc.frequency.setValueAtTime(mtof(midi + shift), at);
      osc.detune.value = side * p.detune;
      depth.connect(osc.detune);
      const g = ctx.createGain();
      g.gain.value = 0.6 * p.level;
      osc.connect(g).connect(f);
      return osc;
    });
    const all = [...oscillators, vibrato];
    for (const o of all) {
      o.start(at);
      o.stop(end);
    }
    oscillators[0]!.onended = () => {
      grit.disconnect();
      this.ringing.delete(voice);
    };
    return {
      to: (pitch) =>
        oscillators.forEach((o) =>
          o.frequency.setTargetAtTime(mtof(pitch + shift), ctx.currentTime, 0.012),
        ),
      hold: () => {
        hand.gain.cancelScheduledValues(ctx.currentTime);
        hand.gain.setTargetAtTime(1, ctx.currentTime, 0.005);
        all.forEach((o) => o.stop(end));
      },
      // The pickup often reports a note as over while the string still rings, so by
      // default it rings out rather than stopping.
      release: (delay = 0, tail = p.ringOut) => {
        const from = ctx.currentTime + delay;
        hand.gain.cancelScheduledValues(from);
        hand.gain.setTargetAtTime(0, from, tail);
        all.forEach((o) => o.stop(Math.min(end, from + tail * 7)));
      },
    };
  }
  stick(at: number, strong: boolean): void {
    this.tone({ at, midi: strong ? 91 : 84, length: 0.05, gain: 0.2, wave: 'square' });
  }

  // --- The kit ---
  /** The beat itself: high and hard, so it cuts through whatever else is playing. */
  click(at: number, strong: boolean): void {
    this.tone({
      at,
      midi: strong ? 95 : 88,
      length: 0.06,
      gain: strong ? 0.2 : 0.14,
      wave: 'square',
      cutoff: 7000,
    });
    this.noise(at, 0.025, strong ? 0.22 : 0.15, 'highpass', 4000);
  }
  kick(at: number, v = 1): void {
    this.tone({
      at,
      midi: 50,
      glideTo: 26,
      length: 0.2,
      gain: 0.55 * v,
      wave: 'sine',
      attack: 0.002,
    });
  }
  hat(at: number, v = 1): void {
    this.noise(at, 0.05, 0.1 * v, 'highpass', 7000);
  }
  ride(at: number, v = 1): void {
    this.noise(at, 0.32, 0.07 * v, 'bandpass', 7200, 0.1);
    this.tone({ at, midi: 101, length: 0.12, gain: 0.008 * v, wave: 'square' });
  }
  brush(at: number, v = 1): void {
    this.noise(at, 0.13, 0.13 * v, 'bandpass', 2200, 0.25);
  }
  bass(at: number, midi: number, length: number): void {
    this.tone({ at, midi, length, gain: 0.38, wave: 'triangle', cutoff: 900, attack: 0.008 });
  }
  keys(at: number, midi: number, length: number, v = 1): void {
    this.tone({ at, midi, length, gain: 0.05 * v, wave: 'triangle', cutoff: 2600, echo: 0.3 });
    this.tone({
      at,
      midi: midi + 12,
      length: length * 0.5,
      gain: 0.016 * v,
      wave: 'sine',
      echo: 0.2,
    });
  }
}
