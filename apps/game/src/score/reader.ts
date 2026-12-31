/** Follows the page as you play it, and decides what was read right. */
import type { Note, Score } from './notation';

const WINDOW = 0.24;
/** A slide's arrival is known a little late, so a miss waits this much longer, in seconds. */
const GRACE = 0.15;
const PERFECT = 0.07;
/** Health, out of 100. Reading six notes in ten keeps you on your feet for most of a page. */
const HEAL = 6;
const HEAL_PERFECT = 8;
const HURT = 12;

export interface Try {
  state: 'open' | 'hit' | 'miss';
  /** seconds early (negative) or late */
  off: number;
  perfect: boolean;
  /** read right first time, with no help */
  clean: boolean;
  wrongs: number;
  helped: boolean;
  readonly got: Set<number>;
}
export type Heard =
  | { readonly kind: 'hit'; readonly note: Note; readonly perfect: boolean }
  /** one note of a chord: the rest are still to come */
  | { readonly kind: 'part'; readonly note: Note }
  | {
      readonly kind: 'wrong';
      readonly note: Note;
      /** the right letter in another octave */
      readonly octave: boolean;
      /** which way to go: 1 for up */
      readonly way: number;
    };
/** What you played that wasn't on the page, for drawing. */
export interface Stray {
  readonly beat: number;
  readonly midi: number;
}

export class Reader {
  readonly tries: Try[];
  readonly strays: Stray[] = [];
  score = 0;
  streak = 0;
  hp = 100;
  longest = 0;
  /** the note being waited for, when the page waits */
  cursor = 0;

  /** `spb`: seconds to a quarter note. `waits`: no clock, the page waits for you. */
  constructor(
    readonly page: Score,
    readonly spb: number,
    readonly waits: boolean,
  ) {
    this.tries = page.notes.map(() => ({
      state: 'open',
      off: 0,
      perfect: false,
      clean: true,
      wrongs: 0,
      helped: false,
      got: new Set(),
    }));
  }

  /** How far from its beat a note may be, in quarter notes: less when notes are close. */
  private reach(n: Note): number {
    const { notes } = this.page;
    const gap = Math.min(
      n.beat - (notes[n.index - 1]?.beat ?? -9),
      (notes[n.index + 1]?.beat ?? 1e9) - n.beat,
    );
    return Math.min(WINDOW / this.spb, gap * 0.7);
  }

  play(midi: number, beat: number): Heard | null {
    const { notes } = this.page;
    const wants = (n: Note) => n.pitches.some((p) => p.midi === midi);
    if (this.waits) {
      const n = notes[this.cursor];
      if (!n) return null;
      if (wants(n)) return this.right(n, midi, 0);
      return this.wrong(n, midi, n.beat);
    }
    let best: Note | null = null;
    let nearest: Note | null = null;
    const closer = (n: Note, than: Note | null) =>
      !than || Math.abs(beat - n.beat) < Math.abs(beat - than.beat);
    for (const n of notes) {
      const off = Math.abs(beat - n.beat) * this.spb;
      const t = this.tries[n.index]!;
      // The same string speaking twice is not a mistake.
      if (t.got.has(midi) && off < 0.12) return null;
      if (t.state !== 'open' || off > 0.6) continue;
      if (closer(n, nearest)) nearest = n;
      if (off <= this.reach(n) * this.spb && wants(n) && !t.got.has(midi) && closer(n, best))
        best = n;
    }
    if (best) return this.right(best, midi, (beat - best.beat) * this.spb);
    return nearest ? this.wrong(nearest, midi, beat) : null;
  }

  private right(n: Note, midi: number, off: number): Heard {
    const t = this.tries[n.index]!;
    t.got.add(midi);
    if (n.pitches.some((p) => !t.got.has(p.midi))) return { kind: 'part', note: n };
    t.state = 'hit';
    t.off = off;
    t.perfect = Math.abs(off) <= PERFECT && t.wrongs === 0 && t.clean;
    if (this.waits && !t.clean) this.streak = 0;
    else this.streak++;
    this.longest = Math.max(this.longest, this.streak);
    this.score += (t.perfect ? 150 : 100) * this.times;
    this.cursor = n.index + 1;
    this.hp = Math.min(100, this.hp + (t.perfect ? HEAL_PERFECT : HEAL));
    return { kind: 'hit', note: n, perfect: t.perfect };
  }

  private wrong(n: Note, midi: number, beat: number): Heard {
    const t = this.tries[n.index]!;
    t.wrongs++;
    // A page that waits has no misses, so a wrong note is what hurts, once a note, but never fatally.
    if (this.waits && t.wrongs === 1) this.hp = Math.max(HEAL, this.hp - HURT);
    t.clean = false;
    this.strays.push({ beat, midi });
    const aim = n.pitches.find((p) => !t.got.has(p.midi)) ?? n.pitches[0]!;
    return {
      kind: 'wrong',
      note: n,
      octave: (aim.midi - midi) % 12 === 0,
      way: Math.sign(aim.midi - midi),
    };
  }

  /** Help was shown, so this one doesn't count as read. */
  helped(index: number): void {
    const t = this.tries[index];
    if (t?.state === 'open') {
      t.clean = false;
      t.helped = true;
    }
  }

  /** Takes back a wrong note that turned out to be the start of a slide or bend. */
  forgive(index: number, midi: number): void {
    const t = this.tries[index]!;
    const at = this.strays.findLastIndex((s) => s.midi === midi);
    if (t.state !== 'open' || !t.wrongs || at < 0) return;
    this.strays.splice(at, 1);
    t.wrongs--;
    t.clean = !t.wrongs && !t.helped;
  }

  /** Lets go of notes whose time has passed. */
  advance(beat: number): Note[] {
    if (this.waits || this.down) return [];
    return this.page.notes.filter((n) => {
      const t = this.tries[n.index]!;
      if (t.state !== 'open' || beat < n.beat + this.reach(n) + GRACE / this.spb) return false;
      t.state = 'miss';
      t.clean = false;
      this.streak = 0;
      this.hp = Math.max(0, this.hp - HURT);
      return true;
    });
  }

  /** Knocked out: the page is over. */
  get down(): boolean {
    return this.hp <= 0;
  }
  /** The score multiplier: up one every eight notes in a row, to four. */
  get times(): number {
    return Math.min(4, 1 + Math.floor(this.streak / 8));
  }
  /** How much is read so far, 0 to 100. Walking counts only first tries. */
  get percent(): number {
    const read = this.tries.filter((t) => t.state === 'hit' && (!this.waits || t.clean)).length;
    return Math.floor((100 * read) / this.tries.length);
  }
  /** Notes to look at again, most missed first. */
  trouble(): { midi: number; name: string; count: number }[] {
    const found = new Map<number, { midi: number; name: string; count: number }>();
    for (const n of this.page.notes) {
      const t = this.tries[n.index]!;
      if (t.state === 'hit' && t.clean) continue;
      for (const p of n.pitches) {
        const f = found.get(p.midi) ?? { midi: p.midi, name: p.name, count: 0 };
        f.count++;
        found.set(p.midi, f);
      }
    }
    return [...found.values()].sort((a, b) => b.count - a.count);
  }
  /** Median seconds early or late. */
  get lean(): number {
    const offs = this.tries.filter((t) => t.state === 'hit').map((t) => t.off);
    return offs.sort((a, b) => a - b)[Math.floor(offs.length / 2)] ?? 0;
  }
}
