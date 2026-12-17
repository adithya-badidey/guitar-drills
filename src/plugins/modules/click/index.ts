import type { Module, SoundContext } from '../../../core/plugin';
import type { Swing } from '../../../core/model';
import Panel from './Panel.svelte';

export interface ClickSettings {
  /** clicks per beat: 1 = beats, 2 = 8ths, 3 = triplets, 4 = 16ths */
  readonly subdivision: 1 | 2 | 3 | 4;
  /** click only on beats 2 and 4 (FR-29) */
  readonly twoAndFour: boolean;
  readonly accent: boolean;
}

export function clickSound({ engine, channel, events, settings }: SoundContext<ClickSettings>) {
  let swing: Swing = { amount: 0.5, unit: 8 };
  let resting = false;
  const offBeats = [
    events.ahead(['bar'], (e) => {
      resting = e.data.resting;
      swing = e.data.swing;
    }),
    events.ahead(['beat'], (e) => {
      if (resting) return;
      const s = settings();
      const length = e.duration ?? 0.5;
      if (!s.twoAndFour || e.data.number % 2 === 0) {
        const frequency =
          s.accent && e.data.downbeat ? 1568 : s.accent && e.data.groupStart ? 1175 : 880;
        engine.tone(channel, {
          at: e.at,
          duration: 0.05,
          frequency,
          gain: e.data.downbeat ? 0.7 : 0.5,
          wave: 'triangle',
        });
      }
      for (let i = 1; i < s.subdivision; i++) {
        let offset = (i / s.subdivision) * length;
        if (s.subdivision === 2 && swing.unit === 8) offset = swing.amount * length;
        engine.tone(channel, {
          at: e.at + offset,
          duration: 0.03,
          frequency: 660,
          gain: 0.25,
          wave: 'triangle',
        });
      }
    }),
    // The count-in always clicks every beat, whatever the click is set to.
    events.ahead(['count'], (e) =>
      engine.tone(channel, {
        at: e.at,
        duration: 0.05,
        frequency: e.data.downbeat ? 1568 : 1175,
        gain: 0.7,
        wave: 'triangle',
      }),
    ),
    events.ahead(['cancel'], (e) => engine.cancelAfter(channel, e.at)),
  ];
  return { dispose: () => offBeats.forEach((off) => off()) };
}

export const click: Module<ClickSettings> = {
  kind: 'module',
  id: 'click',
  title: 'Click',
  settings: { version: 1, defaults: { subdivision: 1, twoAndFour: false, accent: true } },
  panel: Panel,
  sound: clickSound,
};
