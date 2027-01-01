import type { AudioChannel, AudioEngine, Module, SoundContext } from '../../../core/plugin';
import { stepOffset, type EventOf } from '../../../core/events';
import { barPattern, VELOCITY, type Pattern, type Voice } from './patterns';
import Panel from './Panel.svelte';

export interface DrumSettings {
  /** random timing, in milliseconds */
  readonly looseness: number;
  /** a tom fill every 8 bars */
  readonly fills: boolean;
}

type Hit = (engine: AudioEngine, ch: AudioChannel, at: number, v: number) => void;

/** The kit, synthesised on the shared engine (ported from the first app). */
export const KIT: Record<Voice | 'tom' | 'crash', Hit> = {
  kick: (e, ch, at, v) =>
    e.tone(ch, { at, duration: 0.38, frequency: 140, endFrequency: 42, gain: 0.95 * v }),
  snare: (e, ch, at, v) => {
    e.noise(ch, {
      at,
      duration: 0.2,
      gain: 0.5 * v,
      filter: { type: 'bandpass', frequency: 1800, q: 0.7 },
    });
    e.tone(ch, {
      at,
      duration: 0.1,
      frequency: 220,
      endFrequency: 160,
      gain: 0.3 * v,
      wave: 'triangle',
    });
  },
  hat: (e, ch, at, v) =>
    e.noise(ch, {
      at,
      duration: 0.05,
      gain: 0.22 * v,
      filter: { type: 'highpass', frequency: 7000 },
    }),
  ride: (e, ch, at, v) =>
    e.noise(ch, {
      at,
      duration: 0.6,
      gain: 0.13 * v,
      filter: { type: 'bandpass', frequency: 6500, q: 1.2 },
    }),
  rim: (e, ch, at, v) => {
    e.tone(ch, { at, duration: 0.04, frequency: 1700, gain: 0.28 * v, wave: 'triangle' });
    e.noise(ch, {
      at,
      duration: 0.02,
      gain: 0.15 * v,
      filter: { type: 'highpass', frequency: 3000 },
    });
  },
  foot: (e, ch, at, v) =>
    e.noise(ch, {
      at,
      duration: 0.04,
      gain: 0.16 * v,
      filter: { type: 'bandpass', frequency: 9000, q: 1 },
    }),
  tom: (e, ch, at, v) => {
    e.tone(ch, { at, duration: 0.32, frequency: 225, endFrequency: 150, gain: 0.75 * v });
    e.noise(ch, {
      at,
      duration: 0.05,
      gain: 0.12 * v,
      filter: { type: 'bandpass', frequency: 900, q: 1 },
    });
  },
  crash: (e, ch, at, v) =>
    e.noise(ch, {
      at,
      duration: 1.6,
      gain: 0.16 * v,
      filter: { type: 'highpass', frequency: 4500 },
    }),
};

export function drumSound({ engine, channel, events, settings }: SoundContext<DrumSettings>) {
  let bar: EventOf<'bar'> | null = null;
  let pattern: Pattern | null = null;
  let drillNumber = 0;
  let crashOn: number | null = null;
  const loose = () => ((Math.random() - 0.5) * settings().looseness) / 1000;

  const offs = [
    events.ahead(['drill'], (e) => {
      // Only a running drill counts: one shown early, during a count-in, is sent again at bar 1.
      if (!e.data.running) return;
      if (e.data.number > drillNumber && drillNumber > 0) crashOn = e.at;
      drillNumber = e.data.number;
    }),
    events.ahead(['bar'], (e) => {
      bar = e;
      pattern = barPattern(e.data.genre, e.data.meter.groups);
      if (pattern && crashOn !== null && Math.abs(crashOn - e.at) < 1e-6)
        KIT.crash(engine, channel, e.at, 0.8);
      crashOn = null;
    }),
    events.ahead(['beat'], (e) => {
      if (!bar || !pattern || bar.data.resting) return;
      const beats = bar.data.meter.beats;
      const beatLength = e.duration ?? 60 / bar.data.tempo;
      const fill = settings().fills && bar.data.number % 8 === 0 && e.data.number === beats;
      for (let step = 0; step < pattern.grid; step++) {
        const at = e.at + stepOffset(step, pattern.grid, bar.data.swing) * beatLength;
        const index = (e.data.number - 1) * pattern.grid + step;
        if (fill) {
          if (step % 2 === 0 || pattern.grid === 3) KIT.tom(engine, channel, at + loose(), 0.8);
          continue;
        }
        for (const [voice, steps] of Object.entries(pattern.voices) as [Voice, string][]) {
          const v = VELOCITY[steps[index] ?? '.'];
          if (v) KIT[voice](engine, channel, Math.max(e.at, at + (step ? loose() : 0)), v);
        }
      }
    }),
    events.ahead(['cancel'], (e) => {
      if (e.types === 'all' || e.types.includes('beat')) engine.cancelAfter(channel, e.at);
    }),
  ];
  return { dispose: () => offs.forEach((off) => off()) };
}

export const drums: Module<DrumSettings> = {
  kind: 'module',
  id: 'drums',
  title: 'Drums',
  settings: { version: 1, defaults: { looseness: 6, fills: true } },
  panel: Panel,
  sound: drumSound,
};
