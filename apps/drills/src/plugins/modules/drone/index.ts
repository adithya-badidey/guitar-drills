import type { Module, SoundContext } from '../../../core/plugin';
import type { DrillView } from '../../../core/events';
import { mod, pitchClass } from '../../../core/theory';

export interface DroneSettings {
  /** 'pad' is soft and filtered; 'organ' is brighter */
  readonly voice: 'pad' | 'organ';
}

const mtof = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** The drone's voices: the root loudest, then the 5th, then the 3rd, then the 7th (FR-26). */
export function droneVoices(view: DrillView): { midi: number; gain: number }[] {
  const root = 36 + view.keyPc;
  const semis = new Map(
    view.notes.map((n) => [
      n.degree.replace(/[♭♯]/g, ''),
      mod(pitchClass(n.note) - view.keyPc, 12),
    ]),
  );
  const voices = [
    { midi: root, gain: 0.42 },
    { midi: root + 12, gain: 0.24 },
  ];
  const weights: [string, number][] = [
    ['5', 0.2],
    ['3', 0.15],
    ['7', 0.1],
  ];
  for (const [degree, gain] of weights) {
    const s = semis.get(degree);
    if (s !== undefined) voices.push({ midi: root + 12 + s, gain });
  }
  return voices;
}

export function droneSound({ engine, channel, events, settings }: SoundContext<DroneSettings>) {
  let view: DrillView | null = null;
  let sounding: string | null = null;
  const stop = (at: number) => {
    engine.cancelAfter(channel, at);
    sounding = null;
  };
  const offs = [
    events.ahead(['drill'], (e) => {
      view = e.data.view;
    }),
    events.ahead(['bar'], (e) => {
      if (!view || !view.backing.includes('drone') || e.data.resting) {
        if (sounding) stop(e.at);
        return;
      }
      const key = `${view.keyPc}:${view.notes.map((n) => n.degree).join(' ')}`;
      if (key === sounding) return;
      stop(e.at);
      sounding = key;
      const organ = settings().voice === 'organ';
      for (const v of droneVoices(view)) {
        engine.tone(channel, {
          at: e.at,
          duration: 3600,
          frequency: mtof(v.midi),
          gain: v.gain * 0.5,
          wave: organ ? 'square' : 'sawtooth',
          filter: { type: 'lowpass', frequency: organ ? 1800 : 700, q: 0.7 },
          attack: 0.35,
          release: 1.5,
        });
      }
    }),
    events.ahead(['cancel'], (e) => {
      if (e.types === 'all' || e.types.includes('bar')) stop(e.at);
    }),
  ];
  return { dispose: () => offs.forEach((off) => off()) };
}

export const drone: Module<DroneSettings> = {
  kind: 'module',
  id: 'drone',
  title: 'Drone',
  settings: { version: 1, defaults: { voice: 'pad' } },
  sound: droneSound,
};
