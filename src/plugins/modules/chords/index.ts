import type { Module, SoundContext } from '../../../core/plugin';
import { stepOffset, type ChordView, type EventOf } from '../../../core/events';
import { mod, pitchClass } from '../../../core/theory';

export interface ChordSettings {
  /** 'comp' follows the genre's rhythm; 'hold' sustains each chord */
  readonly style: 'comp' | 'hold';
}

/** Comping rhythms per genre, in 2- and 3-beat cells. Each new chord lands on the beat (FR-27). */
const COMP: Record<string, { grid: number; cells: Record<2 | 3, string> }> = {
  rock: { grid: 4, cells: { 2: 'X.....x.', 3: 'X.....x...x.' } },
  funk: { grid: 4, cells: { 2: 'X..x..x.', 3: 'X..x..x...x.' } },
  'bossa nova': { grid: 4, cells: { 2: 'x..x..x.', 3: 'x..x..x...x.' } },
  swing: { grid: 3, cells: { 2: 'X....x', 3: 'X....x...' } },
  'neo-soul': { grid: 4, cells: { 2: 'X.....x.', 3: 'X.....x...x.' } },
};

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** Root in C3 to B3, with the chord's tones stacked above it. */
export function chordMidis(c: ChordView): number[] {
  let previous = -1;
  return c.notes.map((n) => {
    let semis = mod(pitchClass(n.note) - c.rootPc, 12);
    while (semis <= previous) semis += 12;
    previous = semis;
    return 48 + c.rootPc + semis;
  });
}

export function chordSound({ engine, channel, events, settings }: SoundContext<ChordSettings>) {
  let bar: EventOf<'bar'> | null = null;
  let chord: EventOf<'chord'> | null = null;
  let comp: string | null = null;
  let grid = 4;
  let playing = true;
  /** a held chord the band's stop cut short, or hid: it sounds again when the band is back */
  let owed = false;

  const hit = (at: number, length: number, v: number) => {
    if (!chord) return;
    for (const m of chordMidis(chord.data.chord)) {
      engine.tone(channel, {
        at,
        duration: length,
        frequency: mtof(m),
        gain: 0.11 * v,
        wave: 'triangle',
        filter: { type: 'lowpass', frequency: 2200 },
        attack: 0.006,
        release: 0.08,
      });
      engine.tone(channel, {
        at,
        duration: length,
        frequency: mtof(m) * 2,
        gain: 0.035 * v,
        attack: 0.006,
        release: 0.08,
      });
    }
  };

  const offs = [
    events.ahead(['bar'], (e) => {
      bar = e;
      const pattern = settings().style === 'comp' ? COMP[e.data.genre] : undefined;
      grid = pattern?.grid ?? 4;
      if (e.data.resting) {
        engine.cancelAfter(channel, e.at);
        owed = true;
      }
      comp = pattern ? e.data.meter.groups.map((g) => pattern.cells[g as 2 | 3]).join('') : null;
    }),
    events.ahead(['chord'], (e) => {
      chord = e;
      if (!playing || bar?.data.resting) return;
      owed = false;
      if (!comp) hit(e.at, (e.duration ?? 2) - 0.05, 0.8);
    }),
    events.ahead(['beat'], (e) => {
      if (!bar || !chord || !playing || bar.data.resting) return;
      if (!comp) {
        if (owed) hit(e.at, chord.at + (chord.duration ?? 2) - e.at - 0.05, 0.8);
        owed = false;
        return;
      }
      const beatLength = e.duration ?? 0.5;
      const start = (e.data.number - 1) * grid;
      for (let step = 0; step < grid; step++) {
        const v = { X: 1, x: 0.7, o: 0.35 }[comp[start + step] ?? '.'];
        if (!v) continue;
        let next = start + step + 1;
        while (next < comp.length && comp[next] === '.') next++;
        const length = Math.min(beatLength * 2, ((next - start - step) / grid) * beatLength * 0.85);
        hit(e.at + stepOffset(step, grid, bar.data.swing) * beatLength, length, v);
      }
    }),
    events.ahead(['cancel'], (e) => {
      if (e.types === 'all' || e.types.includes('chord')) engine.cancelAfter(channel, e.at);
    }),
    events.ahead(['drill'], (e) => {
      chord = null;
      owed = false;
      playing = e.data.view.backing.includes('chords');
    }),
  ];
  return { dispose: () => offs.forEach((off) => off()) };
}

export const chords: Module<ChordSettings> = {
  kind: 'module',
  id: 'chords',
  title: 'Chords',
  settings: { version: 1, defaults: { style: 'comp' } },
  sound: chordSound,
};
