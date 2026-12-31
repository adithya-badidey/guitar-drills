/** Follows the page as you play it, and decides what was read right. */
import type { Note, Score } from './notation';

const WINDOW = 0.24;
/** A slide's arrival is known a little late, so a miss waits this much longer, in seconds. */
const GRACE = 0.15;
const PERFECT = 0.07;
/** A note is held if it rings until this much of its length has gone: hands need time to move. */
const HELD = 0.8;
/** What a note let go too soon is worth. */
const SHORT = 0.5;
/** A pickup that loses notes early is asked for this much of what it can follow. */
const TRUST = 0.8;
/** How long a string may still ring into a rest, in seconds. */
const SPILL = 0.35;
/** A string that starts again this soon never really stopped, in seconds. */
const BLINK = 0.15;
/** Only notes this long are checked, in quarter notes: shorter ones are over too soon to tell. */
const CHECKED = 1;
/** Health, out of 100. Reading six notes in ten keeps you on your feet for most of a page. */
const HEAL = 6;
const HEAL_PERFECT = 8;
const HURT = 12;
/** Every wrong note costs this much, so a strum costs it for each string that isn't written. */
const HURT_WRONG = 6;
/** Notes this close together, in seconds, are one stroke of the hand. */
const STRUM = 0.1;
/** The dance floor: a few good notes bring someone on, and a miss costs one or two. */
export const DANCERS = 19;
const JOINS = 0.6;
const LEAVES = 1.5;
const LEAVES_WRONG = 0.5;

export interface Try {
  state: 'open' | 'hit' | 'miss';
  /** seconds early (negative) or late */
  off: number;
  perfect: boolean;
  /** read right first time, with no help */
  clean: boolean;
  wrongs: number;
  /** health already lost to wrong notes here, which a miss doesn't take again */
  paid: number;
  /** health it gave back when it was hit */
  healed: number;
  helped: boolean;
  readonly got: Set<number>;
  /** when it began to ring and when it stopped, in quarter notes; none if never, or not yet */
  from: number | null;
  until: number | null;
  /** how it was held, once that's decided and announced */
  held: Hold | null;
}
/** `ringing`: too soon to say. `over`: it rang on into a rest. */
export type Hold = 'ringing' | 'full' | 'short' | 'over';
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
  /** the note it was counted against, whether it spoiled it, and the health it cost */
  readonly index: number;
  readonly spoils: boolean;
  readonly cost: number;
}

export class Reader {
  readonly tries: Try[];
  readonly strays: Stray[] = [];
  score = 0;
  streak = 0;
  hp = 100;
  /** how full the dance floor is, 0 to 19 */
  dancers = 0;
  longest = 0;
  /** the note being waited for, when the page waits */
  cursor = 0;
  /** the last note hit, and when, in seconds */
  private last: { note: Note; at: number } | null = null;

  /**
   * `spb`: seconds to a quarter note. `waits`: no clock, the page waits for you.
   * `follows`: how long the pickup can follow a note, in seconds, or null if not known.
   */
  constructor(
    readonly page: Score,
    readonly spb: number,
    readonly waits: boolean,
    readonly follows: number | null = null,
  ) {
    this.tries = page.notes.map(() => ({
      state: 'open',
      off: 0,
      perfect: false,
      clean: true,
      wrongs: 0,
      paid: 0,
      healed: 0,
      helped: false,
      got: new Set(),
      from: null,
      until: null,
      held: null,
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

  /** `at`: when it was played, in seconds by any clock, to tell a strum from single notes. */
  play(midi: number, beat: number, at = beat * this.spb): Heard | null {
    const { notes } = this.page;
    const wants = (n: Note) => n.pitches.some((p) => p.midi === midi);
    // The rest of a strum belongs to the note it hit, never to the next one.
    const { last } = this;
    if (last && at - last.at < STRUM)
      return wants(last.note) ? null : this.wrong(last.note, midi, beat, true);
    if (this.waits) {
      const n = notes[this.cursor];
      if (!n) return null;
      return wants(n) ? this.right(n, midi, 0, at) : this.wrong(n, midi, n.beat, true);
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
    if (best) return this.right(best, midi, (beat - best.beat) * this.spb, at);
    const due = nearest !== null && Math.abs(beat - nearest.beat) <= this.reach(nearest);
    // A note that's still ringing may speak again.
    if (!due && last && wants(last.note)) return null;
    const against = nearest ?? last?.note;
    return against ? this.wrong(against, midi, beat, due) : null;
  }

  private right(n: Note, midi: number, off: number, at: number): Heard {
    const t = this.tries[n.index]!;
    t.got.add(midi);
    if (n.pitches.some((p) => !t.got.has(p.midi))) return { kind: 'part', note: n };
    t.state = 'hit';
    this.last = { note: n, at };
    this.cursor = n.index + 1;
    t.off = off;
    t.from = n.beat + off / this.spb;
    // With wrong notes around it, it wasn't read: it's marked, but earns nothing.
    if (!t.clean) {
      this.streak = 0;
      return { kind: 'hit', note: n, perfect: false };
    }
    t.perfect = Math.abs(off) <= PERFECT;
    this.streak++;
    this.longest = Math.max(this.longest, this.streak);
    this.dancers = Math.min(DANCERS, this.dancers < 1 ? 1 : this.dancers + JOINS);
    this.score += (t.perfect ? 150 : 100) * this.times;
    const { hp } = this;
    this.hp = Math.min(100, hp + (t.perfect ? HEAL_PERFECT : HEAL));
    t.healed = this.hp - hp;
    return { kind: 'hit', note: n, perfect: t.perfect };
  }

  /** `spoils`: it was played in place of this note, or along with it. */
  private wrong(n: Note, midi: number, beat: number, spoils: boolean): Heard {
    const t = this.tries[n.index]!;
    const early = n.pitches.some((p) => p.midi === midi);
    if (spoils && !early) {
      // What it gave when it was hit goes back.
      this.hp -= t.healed;
      t.healed = 0;
    }
    let cost = early ? 0 : HURT_WRONG;
    // A page that waits hurts once a note, and never fatally: there's time to look for it.
    if (this.waits) cost = t.wrongs ? 0 : Math.max(0, Math.min(HURT, this.hp - HEAL));
    if (spoils && !early) {
      t.wrongs++;
      t.clean = false;
      t.perfect = false;
      t.paid += cost;
    }
    if (!early) {
      this.streak = 0;
      this.dancers = Math.max(0, this.dancers - LEAVES_WRONG);
    }
    this.hp = Math.max(0, this.hp - cost);
    this.strays.push({ beat, midi, index: n.index, spoils: spoils && !early, cost });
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
    const at = this.strays.findLastIndex((s) => s.midi === midi && s.index === index);
    if (this.down || t.state !== 'open' || at < 0) return;
    const [stray] = this.strays.splice(at, 1);
    this.hp = Math.min(100, this.hp + stray!.cost);
    if (!stray!.spoils) return;
    t.wrongs--;
    t.paid -= stray!.cost;
    t.clean = !t.wrongs && !t.helped;
  }

  /** A string stopped, or with null, turned out to be still ringing. */
  release(index: number, beat: number | null): void {
    const t = this.tries[index];
    if (t?.state === 'hit') t.until = beat;
  }
  /** Whether a note's length counts here. */
  private checks(n: Note): boolean {
    return !this.waits && !!this.follows && n.beats >= CHECKED;
  }
  /** How a note is being held, or null if that isn't checked. */
  hold(n: Note, now: number): Hold | null {
    const t = this.tries[n.index]!;
    if (!this.checks(n) || t.state !== 'hit' || t.from === null) return null;
    const until = Math.min(t.until ?? now, now);
    const end = n.beat + n.beats;
    const next = this.page.notes[n.index + 1];
    const rest = next && next.beat > end + 1e-6;
    if (rest && until > end + SPILL / this.spb) return 'over';
    // From the written beat, so a late start isn't punished twice.
    const enough = until >= n.beat + n.beats * HELD - 1e-6;
    if (enough || until - t.from >= (this.follows! * TRUST) / this.spb) return 'full';
    return t.until !== null && now - t.until > BLINK / this.spb ? 'short' : 'ringing';
  }
  /** Holds decided since last asked, each told once. Holding well earns points. */
  holds(now: number): { note: Note; hold: Hold }[] {
    return this.page.notes.flatMap((note) => {
      const t = this.tries[note.index]!;
      const hold = t.held ? null : this.hold(note, now);
      if (!hold || hold === 'ringing') return [];
      t.held = hold;
      if (hold === 'full') this.score += 50 * this.times;
      return [{ note, hold }];
    });
  }
  /** Of the notes checked, how many were held right, by length, longest first. */
  held(): { beats: number; right: number; of: number }[] {
    const found = new Map<number, { beats: number; right: number; of: number }>();
    for (const n of this.page.notes) {
      const hold = this.hold(n, Infinity);
      if (!hold) continue;
      const f = found.get(n.beats) ?? { beats: n.beats, right: 0, of: 0 };
      f.of++;
      if (hold === 'full') f.right++;
      found.set(n.beats, f);
    }
    return [...found.values()].sort((a, b) => b.beats - a.beats);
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
      this.hp = Math.max(0, this.hp - Math.max(0, HURT - t.paid));
      this.dancers = Math.max(0, this.dancers - LEAVES);
      return true;
    });
  }

  /** The lights are out: the page is over. */
  get down(): boolean {
    return this.hp <= 0;
  }
  /** The score multiplier: up one every eight notes in a row, to four. */
  get times(): number {
    return Math.min(4, 1 + Math.floor(this.streak / 8));
  }
  /**
   * How much is read so far, 0 to 100. Only clean notes count: right, with no wrong ones.
   * A note whose length is checked is worth half when it's hit, and the rest once it's held.
   */
  get percent(): number {
    let read = 0;
    for (const n of this.page.notes) {
      const t = this.tries[n.index]!;
      if (t.state !== 'hit' || !t.clean) continue;
      read += this.checks(n) && t.held !== 'full' && t.held !== 'over' ? SHORT : 1;
    }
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
