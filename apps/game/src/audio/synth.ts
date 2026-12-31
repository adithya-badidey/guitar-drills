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

export class Synth {
  readonly ctx = new AudioContext({ latencyHint: 'interactive' });
  private readonly dry = this.ctx.createGain();
  private readonly echo = this.ctx.createGain();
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
    node.connect(this.dry);
    if (!echo) return;
    const send = this.ctx.createGain();
    send.gain.value = echo;
    node.connect(send).connect(this.echo);
  }

  // --- Effects, each easy to tell apart without looking ---
  shot(at: number, power: number): void {
    this.noise(at, 0.05 + power * 0.015, 0.1, 'bandpass', 2600);
    this.tone({ at, midi: 76, glideTo: 45, length: 0.08, gain: 0.06, wave: 'square' });
  }
  /** `size` is the note's length in beats: longer notes make bigger bangs. */
  boom(at: number, size: number): void {
    const v = Math.min(1, 0.4 + size * 0.2);
    this.noise(at, 0.12 + size * 0.09, 0.16 * v, 'lowpass', 700 + 300 / size, 0.15);
    this.tone({
      at,
      midi: 40,
      glideTo: 24,
      length: 0.15 + size * 0.05,
      gain: 0.2 * v,
      wave: 'sine',
    });
  }
  miss(at: number): void {
    this.tone({ at, midi: 48, glideTo: 30, length: 0.28, gain: 0.22, wave: 'triangle' });
    this.noise(at, 0.2, 0.12, 'lowpass', 900);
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
