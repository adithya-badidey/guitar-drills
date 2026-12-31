/** Writes a new page of music at a level's difficulty: reading only counts on music you don't know. */
import type { Level } from './levels';
import { METERS, parseChords, parsePitch, parseScore, type Score } from './notation';

/** Two halves, each ending at home. */
const BARS = 16;
const HALF = BARS / 2;

/** `need` says how much practice a note wants, from 0 (solid) to 1. */
export function freshPage(
  level: Level,
  need: (midi: number) => number,
  rng: () => number = Math.random,
): Score {
  const pick = <T>(list: readonly T[], weight: (item: T, i: number) => number): T => {
    const weights = list.map(weight);
    let at = rng() * weights.reduce((a, b) => a + b, 0);
    return list.find((_, i) => (at -= weights[i]!) < 0) ?? list.at(-1)!;
  };
  const pool = level.pool.map((text) => ({
    text,
    midis: text.split('+').map((p) => parsePitch(p).midi),
  }));
  const home = pool.find((p) => p.text === level.home)!;
  const names = level.chords.trim().split(/\s+/);
  // Each half ends on the level's last chord.
  const half = [...names.slice(0, HALF - 1), names.at(-1)!].join(' ');
  const plan = `${half} ${half}`;
  const { bar } = METERS[level.meter];
  const chords = parseChords(plan);
  let last = pool.indexOf(home);
  let repeats = 0;
  let previous = '';
  let hold = '';
  const next = (strong: boolean, chord: readonly number[]): string => {
    const chosen = pick(pool, (p, i) => {
      const leap = Math.abs(i - last);
      // Mostly steps, some skips, few leaps, and no note over and over.
      const near = leap === 0 ? (repeats ? 0.05 : 0.5) : ([0, 3, 1.6, 0.8, 0.5][leap] ?? 0.15);
      const fits = p.midis.every((m) => chord.includes(m % 12)) ? (strong ? 4 : 1.3) : 1;
      return near * fits * (0.5 + 2.5 * Math.max(...p.midis.map(need)));
    });
    const at = pool.indexOf(chosen);
    repeats = at === last ? repeats + 1 : 0;
    last = at;
    return chosen.text;
  };
  const bars = Array.from({ length: BARS }, (_, n) => {
    if (n % HALF === HALF - 1) {
      last = pool.indexOf(home);
      return home.text + (bar === 4 ? 'w' : 'h.');
    }
    const { root, third, fifth } = chords[n]![0]!;
    // Never the same rhythm three bars running.
    const rhythm = pick(level.rhythms, (r) =>
      r === previous && r === hold ? 0 : r === previous ? 0.6 : 1,
    );
    hold = previous;
    previous = rhythm;
    let tie = '';
    return rhythm
      .split(' ')
      .map((length, i) => {
        if (length.startsWith('r')) return length;
        const pitch = tie || next(i === 0, [root, third, fifth]);
        tie = length.endsWith('~') ? pitch : '';
        return pitch + length;
      })
      .join(' ');
  });
  return parseScore({ ...level, music: bars.join(' | '), chords: plan });
}
