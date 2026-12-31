/** Engraves sheet music in pixels: six to a staff space, three to a step. */
import { signature, type Mark, type Pitch, type Score } from '../score/notation';
import { drawText } from './font';

export const INK = '#2a1c3c';
export const PAPER = '#f4e8c8';
export const STEP = 3;
/** Height of one row of music, and how far down it the bottom line is. */
export const ROW_H = 57;
export const ROW_BASE = 34;
export const MUSIC_X = 54;
export const MUSIC_W = 196;
/** Bars in a row. */
export const PER_ROW = 2;
/** Room for a bar line, and for a sharp after it. */
const BAR_GAP = 11;

const CLEF = `......##...
.....####..
....##.##..
....#...#..
....#...#..
....#...#..
....#..##..
....#..##..
....#.##...
....####...
....###....
...###.....
..####.....
.###.#.....
.##..#.....
###..#.....
##...#.....
##..####...
##.######..
##.##.#.##.
##.#..#..##
##.#..#..##
##.##.#..##
.##...##.##
.###..##.#.
..###.####.
...######..
......##...
......##...
.......#...
..##...#...
.####..#...
.####..#...
.###..##...
..#####....`.split('\n');
const SIGNS = {
  '#': ['.#.#.', '.#.##', '####.', '.#.#.', '.####', '##.#.', '.#.#.'],
  b: ['#....', '#....', '#....', '#.##.', '##..#', '#..#.', '###..'],
  n: ['#....', '#..#.', '####.', '#..#.', '#..#.', '####.', '#..#.', '...#.'],
};
const FULL = ['..####.', '.######', '#######', '######.', '.####..'];
const HOLLOW = ['..####.', '.##..##', '##...##', '##..##.', '.####..'];
const WHOLE = ['..#####..', '.##..###.', '##...####', '.##...##.', '..#####..'];
const QUARTER_REST = `.#...
.##..
..##.
.###.
###..
.##..
..##.
.####
##...
##...
.##..`.split('\n');
const EIGHTH_REST = ['##..#', '##.##', '.###.', '...#.', '..##.', '..#..', '.##..', '.#...'];

export function drawBits(
  g: CanvasRenderingContext2D,
  rows: readonly string[],
  x: number,
  y: number,
  color: string,
): void {
  g.fillStyle = color;
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) if (row[dx] === '#') g.fillRect(x + dx, y + dy, 1, 1);
  });
}

/** Five lines and a clef. `base` is the bottom line's y. */
export function drawStaff(
  g: CanvasRenderingContext2D,
  x: number,
  base: number,
  w: number,
  sharps = 0,
): void {
  g.fillStyle = '#a08c80';
  for (let i = 0; i < 5; i++) g.fillRect(x, base - i * 6, w, 1);
  drawBits(g, CLEF, x + 2, base - 28, INK);
  signature(sharps).forEach((step, i) => {
    const sign = sharps > 0 ? '#' : 'b';
    drawBits(g, SIGNS[sign], x + 16 + i * 6, base - step * STEP - (sharps > 0 ? 3 : 5), INK);
  });
}

function ledgers(g: CanvasRenderingContext2D, x: number, base: number, step: number): void {
  g.fillStyle = '#806c68';
  for (let s = -2; s >= step; s -= 2) g.fillRect(x - 5, base - s * STEP, 11, 1);
  for (let s = 10; s <= step; s += 2) g.fillRect(x - 5, base - s * STEP, 11, 1);
}
const stemUp = (steps: readonly number[]) => steps.reduce((a, b) => a + b, 0) / steps.length < 4;

/** A lone note, for lessons and lists. */
export const drawNote = (
  g: CanvasRenderingContext2D,
  x: number,
  base: number,
  p: Pitch,
  color = INK,
): void => drawChord(g, x, base, [p], 'q', false, color);

/** Notes struck together, with a stem and a flag if their length has one. */
export function drawChord(
  g: CanvasRenderingContext2D,
  x: number,
  base: number,
  pitches: readonly Pitch[],
  value: Mark['value'],
  dotted: boolean,
  color = INK,
): void {
  const signs = pitches.map((p) => (p.alter > 0 ? '#' : p.alter < 0 ? 'b' : null));
  drawHeads(g, x, base, pitches, signs, value, color);
  const steps = pitches.map((p) => p.step);
  g.fillStyle = color;
  if (dotted) for (const st of steps) g.fillRect(x + 6, base - st * STEP - (st % 2 ? 1 : 4), 2, 2);
  if (value === 'w') return;
  const high = base - Math.max(...steps) * STEP;
  const low = base - Math.min(...steps) * STEP;
  const up = stemUp(steps);
  if (up) g.fillRect(x + 3, high - 17, 1, low - high + 17);
  else g.fillRect(x - 3, high, 1, low - high + 17);
  if (value === 'e')
    for (let i = 0; i < 7; i++)
      g.fillRect((up ? x + 4 : x - 2) + (i >> 1), up ? high - 17 + i : low + 16 - i, 1, 2);
}
function drawHeads(
  g: CanvasRenderingContext2D,
  x: number,
  base: number,
  pitches: readonly Pitch[],
  signs: Mark['accidentals'],
  value: Mark['value'],
  color: string,
): void {
  pitches.forEach((p, i) => {
    const y = base - p.step * STEP;
    ledgers(g, x, base, p.step);
    if (value === 'w') drawBits(g, WHOLE, x - 4, y - 2, color);
    else drawBits(g, value === 'h' ? HOLLOW : FULL, x - 3, y - 2, color);
    const sign = signs[i];
    if (sign) drawBits(g, SIGNS[sign], x - 9, y - (sign === 'b' ? 5 : 3), color);
  });
}

export const rowBeats = (s: Score) => s.meter.bar * PER_ROW;
export const rowsOf = (s: Score) => Math.ceil(s.bars / PER_ROW);
/** Where a beat falls across the row it is in. */
export function beatX(s: Score, beat: number, row: number): number {
  const { bar } = s.meter;
  const at = beat - row * rowBeats(s);
  const n = Math.max(0, Math.min(PER_ROW - 1, Math.floor(at / bar + 1e-6)));
  const inBar = at - n * bar;
  // The gap is crossed in the last half beat, so nothing that moves has to jump.
  const crossing = n < PER_ROW - 1 ? Math.max(0, inBar * 2 - bar * 2 + 1) : 0;
  const width = (MUSIC_W - BAR_GAP * (PER_ROW - 1)) / PER_ROW;
  return Math.round(MUSIC_X + n * (width + BAR_GAP) + (inBar / bar) * width + crossing * BAR_GAP);
}

/** A note with a sharp or flat moves over a little, to make room for it. */
const markX = (s: Score, m: Mark, row: number) =>
  beatX(s, m.beat, row) + (m.accidentals.includes('b') ? 5 : m.accidentals.some(Boolean) ? 3 : 0);

/** Draws one row of the page. `color` gives each note's colour by its number. */
export function drawRow(
  g: CanvasRenderingContext2D,
  s: Score,
  row: number,
  top: number,
  color: (note: number) => string,
): void {
  const base = top + ROW_BASE;
  drawStaff(g, 4, base, 248, s.sharps);
  // Twice, a pixel apart, for the heavy figures a time signature has.
  if (row === 0)
    for (const dx of [0, 1]) {
      drawText(g, String(s.meter.top), 35 + dx, base - 21, { color: INK, shadow: null });
      drawText(g, String(s.meter.bottom), 35 + dx, base - 9, { color: INK, shadow: null });
    }
  const from = row * rowBeats(s);
  const to = from + rowBeats(s);
  g.fillStyle = INK;
  g.fillRect(beatX(s, from + s.meter.bar, row) - 12, base - 24, 1, 25);
  g.fillRect(250, base - 24, 1, 25);
  if (row === rowsOf(s) - 1) g.fillRect(247, base - 24, 1, 25);

  const marks = s.marks.filter((m) => m.beat >= from && m.beat < to);
  for (const m of marks) {
    const x = markX(s, m, row);
    if (m.note === null) {
      g.fillStyle = INK;
      if (m.value === 'q') drawBits(g, QUARTER_REST, x - 2, base - 17, INK);
      else if (m.value === 'e') drawBits(g, EIGHTH_REST, x - 2, base - 16, INK);
      else g.fillRect(x - 3, m.value === 'w' ? base - 17 : base - 14, 7, 3);
      if (m.dotted) g.fillRect(x + 5, base - 14, 2, 2);
      continue;
    }
    const c = color(m.note);
    drawHeads(g, x, base, m.pitches, m.accidentals, m.value, c);
    const steps = m.pitches.map((p) => p.step);
    const high = base - Math.max(...steps) * STEP;
    const low = base - Math.min(...steps) * STEP;
    g.fillStyle = c;
    // A dot sits in a space, never on a line.
    if (m.dotted)
      for (const st of steps) g.fillRect(x + 6, base - st * STEP - (st % 2 ? 1 : 4), 2, 2);
    const up = m.beam === null ? stemUp(steps) : beamUp(marks, m.beam);
    if (m.beam === null && m.value !== 'w') {
      if (up) g.fillRect(x + 3, high - 17, 1, low - high + 17);
      else g.fillRect(x - 3, high, 1, low - high + 17);
      if (m.value === 'e')
        for (let i = 0; i < 7; i++)
          g.fillRect((up ? x + 4 : x - 2) + (i >> 1), up ? high - 17 + i : low + 16 - i, 1, 2);
    }
    if (m.tied) {
      const next = marks.find((n) => n.beat > m.beat);
      const x1 = next ? markX(s, next, row) : 250;
      const side = up ? 1 : -1;
      for (let i = x + 2; i <= x1 - 2; i++) {
        const t = (i - x - 2) / (x1 - x - 4);
        const y = (up ? low : high) + side * (4 + Math.round(3 * 4 * t * (1 - t)));
        g.fillRect(i, y, 1, 1);
      }
    }
  }
  for (const id of new Set(marks.map((m) => m.beam))) {
    if (id === null) continue;
    const group = marks.filter((m) => m.beam === id);
    const up = beamUp(marks, id);
    const ys = group.flatMap((m) => m.pitches.map((p) => base - p.step * STEP));
    const y = up ? Math.min(...ys) - 15 : Math.max(...ys) + 15;
    const side = up ? 3 : -3;
    for (const m of group) {
      const own = m.pitches.map((p) => base - p.step * STEP);
      const far = up ? Math.max(...own) : Math.min(...own);
      g.fillStyle = color(m.note!);
      g.fillRect(markX(s, m, row) + side, Math.min(y, far), 1, Math.abs(far - y));
    }
    g.fillStyle = INK;
    const x0 = markX(s, group[0]!, row) + side;
    g.fillRect(x0, up ? y : y - 2, markX(s, group.at(-1)!, row) + side - x0 + 1, 3);
  }
}
const beamUp = (marks: readonly Mark[], id: number) =>
  stemUp(marks.filter((m) => m.beam === id).flatMap((m) => m.pitches.map((p) => p.step)));
