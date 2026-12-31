/**
 * Writes parts for the band around your tune, by the old rules of counterpoint: move when
 * the tune rests and rest when it moves, go the other way, agree on the strong beats, and
 * never follow it in parallel fifths or octaves. Fresh each time, and never your own note.
 */
import { inKey, type Score, type Triad } from './notation';

export type Player = 'drums' | 'bass' | 'violin' | 'horn';
/** In the order they join, and how many notes it takes to bring each in. */
export const PLAYERS: readonly (readonly [Player, number])[] = [
  ['drums', 0],
  ['bass', 3],
  ['violin', 7],
  ['horn', 12],
];
export const joins = (who: Player): number => PLAYERS.find(([p]) => p === who)![1];

export interface Part {
  readonly who: Player;
  readonly beat: number;
  readonly beats: number;
  readonly midi: number;
}

const LETTERS = [0, 2, 4, 5, 7, 9, 11];
const mod = (n: number) => ((n % 12) + 12) % 12;
const tones = (c: Triad) => [c.root, c.third, c.fifth];

/** The key's notes, bent to fit a chord from outside it. */
export function scaleFor(sharps: number, chord: Triad): number[] {
  const key = LETTERS.map((pc, letter) => mod(pc + inKey(letter, sharps)));
  const odd = tones(chord).filter((pc) => !key.includes(pc));
  const kept = key.filter(
    (pc) => tones(chord).includes(pc) || !odd.some((o) => mod(o - pc) === 1 || mod(pc - o) === 1),
  );
  return [...new Set([...kept, ...tones(chord)])];
}
export function chordAt(score: Score, beat: number): Triad {
  const { bar } = score.meter;
  const n = Math.min(score.bars - 1, Math.floor(beat / bar + 1e-6));
  const chords = score.chords[n]!;
  const at = Math.floor(((beat - n * bar) / bar) * chords.length + 1e-6);
  return chords[Math.min(chords.length - 1, at)]!;
}
/** Your tune's top note at a beat, or null in a rest. */
export function tuneAt(score: Score, beat: number): number | null {
  const n = score.notes.find((x) => x.beat <= beat + 1e-6 && beat + 1e-6 < x.beat + x.beats);
  return n ? Math.max(...n.pitches.map((p) => p.midi)) : null;
}
/** Thirds, sixths, fifths and octaves agree; the rest want to move on. */
export const agrees = (a: number, b: number): boolean => [0, 3, 4, 7, 8, 9].includes(mod(a - b));

const BUSY: Record<number, readonly (readonly number[])[]> = {
  2: [
    [1, 0.5, 0.5],
    [0.5, 0.5, 1],
    [1, 1],
    [0.5, 0.5, 0.5, 0.5],
  ],
  3: [
    [1, 1, 1],
    [1.5, 0.5, 1],
    [1, 0.5, 0.5, 1],
  ],
  1.5: [
    [0.5, 0.5, 0.5],
    [1, 0.5],
  ],
};

export function arrange(score: Score, rng: () => number = Math.random): Part[] {
  const { bar, pulse } = score.meter;
  const all = score.notes.flatMap((n) => n.pitches.map((p) => p.midi));
  const middle = all.reduce((a, b) => a + b, 0) / all.length;
  // Clear above the tune, where it can be heard and can't be mistaken for it.
  const low = Math.round(Math.max(64, Math.min(76, middle + 7)));
  return [
    ...sing(score, 'violin', low, low + 14, rng),
    ...inner(score, rng),
    ...walk(score, bar, pulse),
  ];
}

function sing(score: Score, who: Player, low: number, high: number, rng: () => number): Part[] {
  const { bar, pulse } = score.meter;
  const span = bar === 4 ? 2 : pulse === 1.5 ? 1.5 : 3;
  const parts: Part[] = [];
  let before: { midi: number; tune: number | null } | null = null;
  for (let start = 0; start < score.beats - 1e-6; start += span) {
    const moves = score.notes.filter((n) => n.beat >= start - 1e-6 && n.beat < start + span - 1e-6);
    const last = start + span >= score.beats - 1e-6;
    const shapes = BUSY[span]!;
    const shape = last
      ? [span]
      : moves.length <= 1
        ? shapes[Math.floor(rng() * shapes.length)]!
        : moves.length === 2 && span === 2 && rng() < 0.5
          ? [1, 1]
          : [span];
    let beat = start;
    shape.forEach((beats, i) => {
      const chord = chordAt(score, beat);
      const strong = i === 0;
      const tune = tuneAt(score, beat);
      const scale = strong || last ? tones(chord) : scaleFor(score.sharps, chord);
      let best = low;
      let least = Infinity;
      for (let midi = low; midi <= high; midi++) {
        if (!scale.includes(mod(midi))) continue;
        const step = before ? midi - before.midi : 0;
        const size = Math.abs(step);
        let cost = before ? (size === 0 ? 4 : size <= 2 ? 0 : size <= 4 ? 2 : size) : 0;
        if (tune !== null) {
          if (mod(midi - tune) === 0) cost += 12;
          if (!agrees(midi, tune)) cost += strong ? 30 : 5;
          const was = before?.tune ?? null;
          if (before && was !== null && tune !== was && step !== 0) {
            // The other way is best; the same way in fifths or octaves is not allowed.
            if (Math.sign(step) === Math.sign(tune - was)) {
              cost += 2;
              const gap = mod(midi - tune);
              if ((gap === 0 || gap === 7) && gap === mod(before.midi - was)) cost += 200;
            }
          }
        }
        cost += rng() * 1.5;
        if (cost < least) [best, least] = [midi, cost];
      }
      parts.push({ who, beat, beats, midi: best });
      before = { midi: best, tune };
      beat += beats;
    });
  }
  return parts;
}
/** One long, quiet note to each chord, moving as little as it can. */
function inner(score: Score, rng: () => number): Part[] {
  const parts: Part[] = [];
  let last = 60 + Math.floor(rng() * 5);
  score.chords.forEach((chords, n) => {
    const beats = score.meter.bar / chords.length;
    chords.forEach((chord, i) => {
      const beat = n * score.meter.bar + i * beats;
      const tune = tuneAt(score, beat);
      let best = last;
      let least = Infinity;
      for (let midi = 55; midi <= 69; midi++) {
        if (!tones(chord).includes(mod(midi))) continue;
        const cost = Math.abs(midi - last) + (tune !== null && mod(midi - tune) === 0 ? 5 : 0);
        if (cost < least) [best, least] = [midi, cost];
      }
      parts.push({ who: 'horn', beat, beats, midi: best });
      last = best;
    });
  });
  return parts;
}
/** The root on every change, a fifth in between, and a step into the next root. */
function walk(score: Score, bar: number, pulse: number): Part[] {
  const bass = (pc: number) => 28 + mod(pc - 4);
  const parts: Part[] = [];
  const beats = bar === 4 ? [0, 2, 3] : pulse === 1.5 ? [0, 1.5] : [0, 2];
  const last = score.beats - bar;
  for (let start = 0; start < score.beats; start += bar)
    beats.forEach((at, i) => {
      const beat = start + at;
      if (start === last && at) return;
      const chord = chordAt(score, beat);
      const next = bass(chordAt(score, start + bar).root);
      let midi = bass(at && chord === chordAt(score, start) ? chord.fifth : chord.root);
      if (i === beats.length - 1 && at && pulse === 1) {
        const scale = scaleFor(score.sharps, chord);
        const from = parts.at(-1)!.midi;
        const near = [-2, -1, 1, 2].map((d) => next + d).filter((m) => scale.includes(mod(m)));
        midi = near.sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0] ?? midi;
      }
      parts.push({
        who: 'bass',
        beat,
        beats: start === last ? bar : (beats[i + 1] ?? bar) - at,
        midi,
      });
    });
  return parts;
}
