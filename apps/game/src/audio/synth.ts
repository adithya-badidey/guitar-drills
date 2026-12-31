/** A small 16-bit style synth: simple waves and noise, through a short, dark echo. */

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

/**
 * How slowly a released note fades (seconds to about a third). It is long because the
 * pickup often reports a note as over while the string is still ringing.
 */
const RING_OUT = 0.7;

export class Synth {
  readonly ctx = new AudioContext({ latencyHint: 'interactive' });
  private readonly dry = this.ctx.createGain();
  private readonly echo = this.ctx.createGain();
  private readonly noiseBuffer: AudioBuffer;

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
  high(at: number, midi: number, streak: number): void {
    [0, 7, 12].forEach((up, i) =>
      this.tone({
        at: at + i * 0.045,
        midi: 72 + (midi % 12) + up + (i === 2 && streak >= 3 ? 4 : 0),
        length: 0.16,
        gain: 0.07,
        wave: 'square',
        cutoff: 4500,
        echo: 0.5,
      }),
    );
  }
  mid(at: number): void {
    this.tone({ at, midi: 67, length: 0.12, gain: 0.07, wave: 'square', cutoff: 2500 });
  }
  miss(at: number): void {
    this.tone({ at, midi: 48, glideTo: 30, length: 0.28, gain: 0.22, wave: 'triangle' });
    this.noise(at, 0.2, 0.12, 'lowpass', 900);
  }
  coin(at: number): void {
    this.tone({ at, midi: 95, length: 0.05, gain: 0.018, wave: 'square' });
    this.tone({ at: at + 0.045, midi: 100, length: 0.12, gain: 0.018, wave: 'square', echo: 0.4 });
  }
  blip(): void {
    this.tone({ at: this.ctx.currentTime, midi: 84, length: 0.05, gain: 0.05, wave: 'square' });
  }
  /**
   * Your guitar's voice. It rings like a string: a quick drop from the pluck, then a
   * long, slow fade, until it is released.
   */
  lead(when: number, midi: number, velocity: number): LeadVoice {
    const { ctx } = this;
    const at = Math.max(when, ctx.currentTime);
    const peak = 0.05 + (velocity / 127) * 0.12;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(peak, at + 0.005);
    out.gain.setTargetAtTime(peak * 0.7, at + 0.005, 0.12);
    out.gain.setTargetAtTime(0.0001, at + 0.5, 3.5);
    // Letting go is a separate stage, so it can be taken back when a slide carries on.
    const hand = ctx.createGain();
    out.connect(hand);
    this.route(hand, 0.3);
    const oscillators = (
      [
        ['sawtooth', 1, 2600],
        ['square', 0.5, 1800],
      ] as const
    ).map(([wave, level, cutoff]) => {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(mtof(midi), at);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(f).connect(g).connect(out);
      osc.start(at);
      osc.stop(at + 14);
      return osc;
    });
    oscillators[0]!.onended = () => hand.disconnect();
    return {
      to: (pitch) =>
        oscillators.forEach((o) =>
          o.frequency.setTargetAtTime(mtof(pitch), ctx.currentTime, 0.012),
        ),
      hold: () => {
        hand.gain.cancelScheduledValues(ctx.currentTime);
        hand.gain.setTargetAtTime(1, ctx.currentTime, 0.005);
        oscillators.forEach((o) => o.stop(at + 14));
      },
      release: (delay = 0, tail = RING_OUT) => {
        const from = ctx.currentTime + delay;
        hand.gain.cancelScheduledValues(from);
        hand.gain.setTargetAtTime(0, from, tail);
        oscillators.forEach((o) => o.stop(from + tail * 7));
      },
    };
  }
  stick(at: number, strong: boolean): void {
    this.tone({ at, midi: strong ? 91 : 84, length: 0.05, gain: 0.2, wave: 'square' });
  }

  // --- The kit ---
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
