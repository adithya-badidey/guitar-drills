import type { Module, SoundContext } from '../../../core/plugin';

/** Count-down beeps for the last 3 seconds, and a chime at each drill change (FR-30). */
export function cueSound({ engine, channel, events }: SoundContext<Record<string, never>>) {
  const offs = [
    events.ahead(['drill'], (e) => {
      // A new or re-sent drill replaces everything this module had scheduled: cancel, then send again.
      engine.cancelAfter(channel, e.at);
      if (e.data.number > 1 && e.data.running) {
        engine.tone(channel, {
          at: e.at,
          duration: 0.25,
          frequency: 1319,
          gain: 0.5,
          wave: 'triangle',
        });
        engine.tone(channel, {
          at: e.at + 0.14,
          duration: 0.4,
          frequency: 1760,
          gain: 0.5,
          wave: 'triangle',
        });
      }
      if (!e.data.running || e.duration === null) return;
      for (const s of [3, 2, 1]) {
        if (e.duration >= s + 0.5) {
          engine.tone(channel, {
            at: e.at + e.duration - s,
            duration: 0.08,
            frequency: 988,
            gain: 0.45,
            wave: 'triangle',
          });
        }
      }
    }),
    events.ahead(['cancel'], (e) => {
      if (e.types === 'all' || e.types.includes('drill')) engine.cancelAfter(channel, e.at);
    }),
  ];
  return { dispose: () => offs.forEach((off) => off()) };
}

export const cues: Module = { kind: 'module', id: 'cues', title: 'Cues', sound: cueSound };
