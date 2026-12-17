import type { Module, SoundContext } from '../../../core/plugin';
import { stepOffset, type EventOf } from '../../../core/events';

/** A bass line that follows the drums and the harmony (FR-28): its notes land with the kick. */
const LINES: Record<string, { grid: number; cells: Record<2 | 3, string> }> = {
  rock: { grid: 4, cells: { 2: 'R.......', 3: 'R.......5...' } },
  'half-time': { grid: 4, cells: { 2: 'R.....R.', 3: 'R.....R.....' } },
  funk: { grid: 4, cells: { 2: 'R..R..O.', 3: 'R..R..O...5.' } },
  'bossa nova': { grid: 4, cells: { 2: 'R..5R..5', 3: 'R..5R..5R..5' } },
  'neo-soul': { grid: 4, cells: { 2: 'R.....5.', 3: 'R.....5...R.' } },
  ballad: { grid: 3, cells: { 2: 'R.....', 3: 'R.....5..' } },
  // Swing walks: root, then chord tones, then a half step into the next bar.
  swing: { grid: 3, cells: { 2: 'R..3..', 3: 'R..5..A..' } },
};

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** E1 to D♯2. */
const bassMidi = (pc: number) => 28 + ((pc - 4 + 12) % 12);

export function bassSound({ engine, channel, events }: SoundContext<Record<string, never>>) {
  let bar: EventOf<'bar'> | null = null;
  let rootPc = 0;
  let thirdSemis = 4;
  let line: string | null = null;
  let grid = 4;
  let playing = false;

  const offs = [
    events.ahead(['drill'], (e) => {
      rootPc = e.data.view.keyPc;
      const third = e.data.view.notes.find((n) => n.degree.endsWith('3'));
      thirdSemis = third?.degree === '♭3' ? 3 : 4;
      playing = ['chords', 'chords and drone', 'bass and drums'].includes(e.data.view.backing);
    }),
    events.ahead(['chord'], (e) => {
      rootPc = e.data.chord.rootPc;
      thirdSemis = e.data.chord.notes[1]?.degree === '♭3' ? 3 : 4;
    }),
    events.ahead(['bar'], (e) => {
      bar = e;
      const pattern = LINES[e.data.genre];
      grid = pattern?.grid ?? 4;
      line =
        pattern && playing && !e.data.resting
          ? e.data.meter.groups.map((g) => pattern.cells[g as 2 | 3]).join('')
          : null;
    }),
    events.ahead(['beat'], (e) => {
      if (!line || !bar) return;
      const beatLength = e.duration ?? 0.5;
      const start = (e.data.number - 1) * grid;
      for (let step = 0; step < grid; step++) {
        const c = line[start + step];
        if (!c || c === '.') continue;
        const interval = { R: 0, '5': 7, '3': thirdSemis, O: 12, A: -1 }[c] ?? 0;
        let next = start + step + 1;
        while (next < line.length && line[next] === '.') next++;
        const length = ((next - start - step) / grid) * beatLength * 0.85;
        const at = e.at + stepOffset(step, grid, bar.data.swing) * beatLength;
        const f = mtof(bassMidi(rootPc) + interval);
        engine.tone(channel, {
          at,
          duration: length,
          frequency: f,
          gain: 0.45,
          wave: 'triangle',
          filter: { type: 'lowpass', frequency: 700 },
          attack: 0.01,
          release: 0.06,
        });
        engine.tone(channel, {
          at,
          duration: length,
          frequency: f,
          gain: 0.25,
          attack: 0.01,
          release: 0.06,
        });
      }
    }),
    events.ahead(['cancel'], (e) => {
      if (e.types === 'all' || e.types.includes('beat')) engine.cancelAfter(channel, e.at);
    }),
  ];
  return { dispose: () => offs.forEach((off) => off()) };
}

export const bass: Module = { kind: 'module', id: 'bass', title: 'Bass', sound: bassSound };
