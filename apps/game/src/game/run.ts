/**
 * One run of a level: takes the notes you play and decides every landing.
 * It knows nothing about sound or drawing, so tests are exact.
 */
import { segmentAt, type Chart, type Segment } from './chart';

/** High road: a 3rd or 7th. Middle: the root or 5th. Low: anything else, or nothing in time. */
export type Route = 'high' | 'mid' | 'low';
export type Tone = 'guide' | 'chord' | 'scale' | 'outside';

export interface Played {
  readonly midi: number;
  readonly velocity: number;
  /** when it was heard, in beats */
  readonly beat: number;
}

export interface Landing {
  readonly segment: Segment;
  readonly route: Route;
  /** seconds from the beat: negative is early; null when no chord tone came */
  readonly off: number | null;
  readonly grade: 'perfect' | 'good' | 'ok' | 'miss';
  readonly points: number;
}

/** How far from the beat a landing still counts, in seconds. */
export const EARLY = 0.15;
export const LATE = 0.26;
/** Notes this close together count as played together, such as a double stop. */
const TOGETHER = 0.045;
/** Quieter notes are likely to be stray triggers from the pickup. */
export const MIN_VELOCITY = 12;

const RANK: Record<Route, number> = { high: 2, mid: 1, low: 0 };

export function toneOn(segment: Segment, scale: ReadonlySet<number>, midi: number): Tone {
  const pc = ((midi % 12) + 12) % 12;
  if (segment.guide.includes(pc)) return 'guide';
  if (segment.plain.includes(pc)) return 'chord';
  return scale.has(pc) ? 'scale' : 'outside';
}

export class Run {
  score = 0;
  combo = 0;
  bestCombo = 0;
  coins = 0;
  /** settled landings, one per segment */
  readonly landings: Landing[] = [];
  private readonly notes: Played[] = [];
  private lastCoinSlot = -Infinity;

  constructor(readonly chart: Chart) {}

  private get spb(): number {
    return 60 / this.chart.tempo;
  }

  /** The landing a note at this beat would count towards, if any. */
  private target(beat: number): Segment | undefined {
    return this.chart.segments.find((s) => {
      const off = (beat - s.beat) * this.spb;
      return off >= -EARLY && off <= LATE;
    });
  }

  /** Takes a note. Returns what it was, and whether it earned a coin; null for a stray one. */
  play(note: Played): { tone: Tone; coin: boolean; landing: Segment | null } | null {
    if (note.velocity < MIN_VELOCITY) return null;
    this.notes.push(note);
    const landing = this.target(note.beat) ?? null;
    const tone = toneOn(landing ?? segmentAt(this.chart, note.beat), this.chart.scale, note.midi);
    // One coin per half beat at most, so playing more notes isn't better than choosing them.
    const slot = Math.floor(note.beat * 2);
    const inLevel = note.beat >= -EARLY / this.spb && note.beat < this.chart.beats;
    const coin = inLevel && tone !== 'outside' && slot !== this.lastCoinSlot;
    if (coin) {
      this.lastCoinSlot = slot;
      this.coins += 1;
      this.score += 10;
    }
    return { tone, coin, landing };
  }

  /** How a landing stands with the notes so far. */
  judge(segment: Segment): { route: Route; off: number | null } {
    const inWindow = this.notes
      .map((n) => ({ midi: n.midi, off: (n.beat - segment.beat) * this.spb }))
      .filter((n) => n.off >= -EARLY && n.off <= LATE);
    if (!inWindow.length) return { route: 'low', off: null };
    // The note nearest the beat is the landing; notes struck with it count as one.
    const nearest = inWindow.reduce((a, b) => (Math.abs(b.off) < Math.abs(a.off) ? b : a));
    let best: { route: Route; off: number | null } = { route: 'low', off: null };
    for (const n of inWindow) {
      if (Math.abs(n.off - nearest.off) > TOGETHER) continue;
      const tone = toneOn(segment, this.chart.scale, n.midi);
      const route: Route = tone === 'guide' ? 'high' : tone === 'chord' ? 'mid' : 'low';
      if (route !== 'low' && RANK[route] > RANK[best.route]) best = { route, off: n.off };
    }
    return best;
  }

  /** Settles every landing whose window has closed, and returns the new ones. */
  advance(beat: number): Landing[] {
    const settled: Landing[] = [];
    for (;;) {
      const segment = this.chart.segments[this.landings.length];
      if (!segment || (beat - segment.beat) * this.spb <= LATE) break;
      const { route, off } = this.judge(segment);
      const far = off === null ? Infinity : Math.abs(off);
      const grade =
        route === 'low' ? 'miss' : far <= 0.06 ? 'perfect' : far <= 0.12 ? 'good' : 'ok';
      this.combo = route === 'high' ? this.combo + 1 : route === 'mid' ? this.combo : 0;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const base = { high: 300, mid: 100, low: 0 }[route];
      const bonus = { perfect: 200, good: 100, ok: 0, miss: 0 }[grade];
      const points = (base + bonus) * this.multiplier;
      this.score += points;
      const landing: Landing = { segment, route, off, grade, points };
      this.landings.push(landing);
      settled.push(landing);
    }
    return settled;
  }

  /** x2 after 3 high landings in a row, x3 after 6, x4 after 9. */
  get multiplier(): number {
    return Math.min(4, 1 + Math.floor(this.combo / 3));
  }

  summary() {
    const total = this.landings.length || 1;
    const high = this.landings.filter((l) => l.route === 'high').length;
    const offs = this.landings.flatMap((l) => (l.off === null ? [] : [l.off * 1000]));
    const average = offs.length ? offs.reduce((a, b) => a + b, 0) / offs.length : null;
    const chords = [...new Set(this.chart.segments.map((s) => s.symbol))].map((symbol) => {
      const mine = this.landings.filter((l) => l.segment.symbol === symbol);
      return {
        symbol,
        high: mine.filter((l) => l.route === 'high').length,
        of: mine.length,
        guideNames: this.chart.segments.find((s) => s.symbol === symbol)!.guideNames,
      };
    });
    const weakest = chords.reduce((a, b) => (b.high / (b.of || 1) < a.high / (a.of || 1) ? b : a));
    const share = high / total;
    const rank =
      share >= 0.95 ? 'S' : share >= 0.8 ? 'A' : share >= 0.6 ? 'B' : share >= 0.35 ? 'C' : 'D';
    return { total: this.landings.length, high, average, chords, weakest, rank };
  }
}
