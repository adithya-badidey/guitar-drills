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

/** `clap` is the crowd; the moves are soft, under the music. The Hush is the danger. */
export type Fx =
  | 'clap'
  | 'cheer'
  | 'ovation'
  | 'gasp'
  | 'wrong'
  | 'flip'
  | 'slide'
  | 'kick'
  | 'shimmy'
  | 'glide'
  | 'twirl'
  | 'windmill'
  | 'solo'
  | 'hush'
  | 'boss'
  | 'page'
  | 'alarm'
  | 'clear'
  | 'out'
  | 'star';

export const INSTRUMENTS = ['click', 'drums', 'chords', 'bass', 'violin', 'horn'] as const;
export type Instrument = (typeof INSTRUMENTS)[number];
interface Bus {
  readonly dry: AudioNode;
  readonly echo: AudioNode;
}

export class Synth {
  readonly ctx = new AudioContext({ latencyHint: 'interactive' });
  private readonly dry = this.ctx.createGain();
  private readonly echo = this.ctx.createGain();
  /** the game's effects, with their own volume */
  private readonly effects = this.ctx.createGain();
  private silent = false;
  /** the band, but not the beat, with its own volume and way into the echo */
  private readonly players = this.ctx.createGain();
  private readonly playersEcho = this.ctx.createGain();
  /** a volume for each of the band, before the band's own; the click has one to itself */
  private readonly mixer = Object.fromEntries(
    INSTRUMENTS.map((who) => {
      const [dry, echo] = [this.ctx.createGain(), this.ctx.createGain()];
      dry.connect(who === 'click' ? this.dry : this.players);
      echo.connect(who === 'click' ? this.echo : this.playersEcho);
      return [who, { dry, echo }];
    }),
  ) as unknown as Record<Instrument, Bus>;
  /** where new sounds go */
  private into: Bus = { dry: this.dry, echo: this.echo };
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
    this.players.connect(this.dry);
    this.playersEcho.connect(this.echo);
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
    node.connect(this.into.dry);
    if (!echo) return;
    const send = this.ctx.createGain();
    send.gain.value = echo;
    node.connect(send).connect(this.into.echo);
  }

  /** Plays something through one instrument's volume. */
  private as(who: Instrument, play: () => void): void {
    const before = this.into;
    this.into = this.mixer[who];
    play();
    this.into = before;
  }
  /** How loud one of the band is, from 0 to 10. */
  setLevel(who: Instrument, level: number): void {
    const { dry, echo } = this.mixer[who];
    for (const { gain } of [dry, echo] as GainNode[])
      gain.setTargetAtTime((level / 7) ** 1.5, this.ctx.currentTime, 0.02);
  }
  /** How loud the band is, from 0 to 10. The click stays. */
  setBand(level: number): void {
    for (const { gain } of [this.players, this.playersEcho])
      gain.setTargetAtTime((level / 7) ** 1.5, this.ctx.currentTime, 0.02);
  }

  // --- Effects, each easy to tell apart without looking ---
  /** How loud the game's effects are, from 0 to 10. */
  setEffects(level: number): void {
    this.silent = level === 0;
    this.effects.gain.setTargetAtTime((level / 7) ** 1.5, this.ctx.currentTime, 0.02);
  }

  /** Plays an effect now. `size` is how big the crowd's answer is. */
  fx(name: Fx, size = 1): void {
    // The volume only takes hold once something passes through it, so off means off here.
    if (this.silent) return;
    const at = this.ctx.currentTime;
    const zap = (
      after: number,
      midi: number,
      to: number,
      length: number,
      gain: number,
      wave: OscillatorType = 'triangle',
    ) => this.tone({ at: at + after, midi, glideTo: to, length, gain, wave });
    const hiss = (
      after: number,
      length: number,
      gain: number,
      type: BiquadFilterType,
      frequency: number,
    ) => this.noise(at + after, length, gain, type, frequency);
    /** Hands coming together, each a little different, over some seconds. */
    const hands = (count: number, over: number, gain: number) => {
      for (let i = 0; i < count; i++)
        hiss(
          0.04 + Math.random() * over,
          0.035,
          gain * (0.5 + Math.random() / 2),
          'bandpass',
          1100 + Math.random() * 1300,
        );
    };
    /** Voices, up and over. */
    const voices = (count: number, midi: number, gain: number, length = 0.5) => {
      for (let i = 0; i < count; i++) {
        const m = midi + Math.random() * 9;
        zap(Math.random() * 0.12, m, m + 4, length, gain, 'sawtooth');
      }
    };
    this.into = { dry: this.effects, echo: this.echo };
    switch (name) {
      case 'clap':
        hands(3 + size * 2, 0.16, 0.32);
        break;
      case 'cheer':
        hands(26, 0.9, 0.24);
        voices(4, 64, 0.022);
        break;
      case 'ovation':
        hands(110, 2.6, 0.24);
        voices(6, 62, 0.024, 0.9);
        zap(0.5, 88, 100, 0.3, 0.03, 'sine');
        zap(0.85, 100, 86, 0.35, 0.03, 'sine');
        break;
      case 'gasp':
        hiss(0, 0.22, 0.16, 'bandpass', 1500);
        voices(4, 57, 0.016, 0.22);
        break;
      case 'wrong':
        zap(0, 45, 42, 0.14, 0.16);
        break;
      case 'flip':
        zap(0, 62, 84, 0.2, 0.07);
        break;
      case 'slide':
        hiss(0, 0.28, 0.12, 'highpass', 3000);
        break;
      case 'kick':
        hiss(0, 0.1, 0.18, 'bandpass', 900);
        zap(0.08, 50, 40, 0.07, 0.16);
        break;
      case 'shimmy':
        for (let i = 0; i < 4; i++) hiss(i * 0.05, 0.035, 0.14, 'highpass', 5500);
        break;
      case 'glide':
        zap(0, 76, 69, 0.22, 0.05, 'sine');
        hiss(0, 0.2, 0.08, 'bandpass', 2600);
        break;
      case 'twirl':
        for (let i = 0; i < 4; i++) zap(i * 0.05, 84 + i * 3, 84 + i * 3, 0.09, 0.045, 'sine');
        break;
      case 'windmill':
        for (let i = 0; i < 3; i++) hiss(i * 0.13, 0.11, 0.15, 'bandpass', 800 + i * 350);
        break;
      case 'solo':
        for (let i = 0; i < 3; i++) hiss(i * 0.1, 0.05, 0.1, 'highpass', 4200);
        break;
      case 'hush':
        // Wind, and a low breath under it.
        hiss(0, 0.5, 0.28, 'lowpass', 420);
        zap(0, 45, 36, 0.9, 0.16, 'sine');
        zap(0.1, 51, 40, 0.8, 0.07, 'sine');
        break;
      case 'boss':
        // One for each monster: a creeping organ, a howl, and something wet.
        if (size === 1)
          [57, 56, 57, 51].forEach((m, k) => {
            zap(k * 0.13, m, m, k === 3 ? 0.7 : 0.11, 0.1, 'square');
            zap(k * 0.13, m - 12, m - 12, k === 3 ? 0.7 : 0.11, 0.1, 'sawtooth');
          });
        else if (size === 2) {
          zap(0, 57, 69, 0.35, 0.14, 'triangle');
          zap(0.33, 69, 68, 0.45, 0.14, 'triangle');
          zap(0.76, 68, 58, 0.4, 0.12, 'triangle');
        } else
          for (let k = 0; k < 5; k++) zap(k * 0.13, 34 + (k % 2) * 5, 48 + k, 0.11, 0.2, 'sine');
        break;
      case 'page':
        hiss(0, 0.14, 0.12, 'highpass', 5000);
        break;
      case 'alarm':
        for (const t of [0, 0.22]) zap(t, 40, 30, 0.14, 0.4, 'sine');
        break;
      case 'clear':
        [67, 72, 76, 79].forEach((m, i) =>
          zap(i * 0.11, m, m, i === 3 ? 0.7 : 0.12, 0.12, 'square'),
        );
        [64, 67].forEach((m) => zap(0.33, m, m, 0.7, 0.07, 'square'));
        break;
      case 'out':
        [67, 63, 60, 55].forEach((m, i) =>
          zap(i * 0.17, m, m - (i === 3 ? 7 : 1), i === 3 ? 0.6 : 0.18, 0.12),
        );
        break;
      case 'star':
        zap(0, 88, 88, 0.07, 0.1, 'square');
        zap(0.06, 95, 95, 0.3, 0.1, 'square');
    }
    this.into = { dry: this.dry, echo: this.echo };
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
    this.as('click', () => {
      this.tone({
        at,
        midi: strong ? 95 : 88,
        length: 0.06,
        gain: strong ? 0.2 : 0.14,
        wave: 'square',
        cutoff: 7000,
      });
      this.noise(at, 0.025, strong ? 0.22 : 0.15, 'highpass', 4000);
    });
  }
  kick(at: number, v = 1): void {
    this.as('drums', () =>
      this.tone({
        at,
        midi: 50,
        glideTo: 26,
        length: 0.2,
        gain: 0.55 * v,
        wave: 'sine',
        attack: 0.002,
      }),
    );
  }
  hat(at: number, v = 1): void {
    this.as('drums', () => this.noise(at, 0.05, 0.1 * v, 'highpass', 7000));
  }
  ride(at: number, v = 1): void {
    this.as('drums', () => {
      this.noise(at, 0.32, 0.07 * v, 'bandpass', 7200, 0.1);
      this.tone({ at, midi: 101, length: 0.12, gain: 0.008 * v, wave: 'square' });
    });
  }
  brush(at: number, v = 1): void {
    this.as('drums', () => this.noise(at, 0.13, 0.13 * v, 'bandpass', 2200, 0.25));
  }
  bass(at: number, midi: number, length: number): void {
    this.as('bass', () => {
      this.tone({ at, midi, length, gain: 0.28, wave: 'triangle', cutoff: 900, attack: 0.008 });
    });
  }
  keys(at: number, midi: number, length: number, v = 1): void {
    this.as('chords', () => {
      this.tone({ at, midi, length, gain: 0.05 * v, wave: 'triangle', cutoff: 2600, echo: 0.3 });
      this.tone({
        at,
        midi: midi + 12,
        length: length * 0.5,
        gain: 0.016 * v,
        wave: 'sine',
        echo: 0.2,
      });
    });
  }
  violin(at: number, midi: number, length: number): void {
    this.bowed('violin', at, midi, length, {
      wave: 'sawtooth',
      gain: 0.1,
      cutoff: 2800,
      attack: 0.05,
    });
  }
  horn(at: number, midi: number, length: number): void {
    this.bowed('horn', at, midi, length, {
      wave: 'square',
      gain: 0.055,
      cutoff: 900,
      attack: 0.07,
    });
  }
  /** A note that holds its level, with a little vibrato once it's settled. */
  private bowed(
    who: Instrument,
    when: number,
    midi: number,
    length: number,
    v: { wave: OscillatorType; gain: number; cutoff: number; attack: number },
  ): void {
    const { ctx } = this;
    const at = Math.max(when, ctx.currentTime);
    const end = at + Math.max(length, v.attack + 0.06);
    const osc = ctx.createOscillator();
    osc.type = v.wave;
    osc.frequency.value = mtof(midi);
    const wobble = ctx.createOscillator();
    wobble.frequency.value = 5.4;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(14, at + 0.4);
    wobble.connect(depth).connect(osc.detune);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = v.cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(v.gain, at + v.attack);
    g.gain.setValueAtTime(v.gain, end - 0.05);
    g.gain.linearRampToValueAtTime(0.0001, end + 0.06);
    osc.connect(f).connect(g);
    this.as(who, () => this.route(g, 0.3));
    for (const o of [osc, wobble]) {
      o.start(at);
      o.stop(end + 0.08);
    }
    osc.onended = () => g.disconnect();
  }
}
