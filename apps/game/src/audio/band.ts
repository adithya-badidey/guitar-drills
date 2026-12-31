/**
 * The band, scheduled a little ahead of the clock. Everyone plays from the first note: the
 * beat loud and plain, chords, bass, a violin written against your tune, and a horn in
 * harmony with every note of it.
 */
import { chordAt, type Part } from '../score/counterpoint';
import type { Score } from '../score/notation';
import type { Synth } from './synth';

const AHEAD = 0.2;
/** Beats further apart than this, in seconds, get a soft tick halfway. */
const FAR = 0.75;
export const keysNote = (pc: number) => 48 + ((pc + 12) % 12);

/** Plays one note of a part. */
export function playPart(synth: Synth, p: Part, at: number, spb: number): void {
  if (p.who === 'bass') synth.bass(at, p.midi, p.beats * spb * 0.95);
  else if (p.who === 'violin') synth.violin(at, p.midi, p.beats * spb * 0.96);
  else synth.horn(at, p.midi, p.beats * spb * 0.94);
}

export class Band {
  /** in half beats (eighth notes) */
  private next: number;
  /** quarter notes counted before the music starts */
  readonly countIn: number;

  /** `zero` is the audio time of beat 0, and `spb` seconds to a quarter note. */
  constructor(
    private readonly synth: Synth,
    private readonly score: Score,
    private readonly parts: readonly Part[],
    readonly spb: number,
    readonly zero: number,
  ) {
    this.countIn = Band.countIn(score);
    this.next = -this.countIn * 2;
  }
  static countIn({ meter }: Score): number {
    return meter.bar === 3 && meter.pulse === 1.5 ? 6 : meter.bar;
  }

  /** No more music, once the lights are out. */
  stop(): void {
    this.next = Infinity;
  }

  tick(): void {
    const until = this.synth.ctx.currentTime + AHEAD;
    while (this.next <= this.score.beats * 2 && this.zero + (this.next / 2) * this.spb < until)
      this.step(this.next++ / 2);
  }

  private step(beat: number): void {
    const { synth, score, spb } = this;
    const { bar, pulse } = score.meter;
    const at = this.zero + beat * spb;
    const onPulse = Number.isInteger(beat / pulse);
    if (beat < 0) {
      if (onPulse) synth.click(at, (beat + this.countIn) % bar === 0);
      else if (pulse * spb > FAR) synth.hat(at, 0.8);
      return;
    }
    const inBar = beat % bar;
    const chord = chordAt(score, Math.min(beat, score.beats - 0.01));
    if (beat === score.beats) {
      synth.kick(at);
      synth.ride(at, 1.4);
      return;
    }
    const chords = score.chords[Math.floor(beat / bar)]!.length;
    if (onPulse) {
      synth.click(at, inBar === 0);
      synth.kick(at, inBar === 0 ? 0.8 : 0.45);
    } else if (pulse * spb > FAR) synth.hat(at, 0.8);
    if (inBar % (bar / chords) === 0)
      for (const pc of [chord.root, chord.third, chord.fifth])
        synth.keys(at, keysNote(pc), (spb * bar) / chords, 0.9);
    for (const p of this.parts) if (Math.abs(p.beat - beat) < 0.01) playPart(synth, p, at, spb);
    const back = bar === 4 ? inBar % 2 === 1 : pulse === 1.5 ? inBar === 1.5 : inBar > 0 && onPulse;
    if (back) synth.brush(at, bar === 3 && pulse === 1 ? 0.7 : 1.3);
    if (!onPulse && pulse * spb <= FAR) synth.hat(at, 0.5);
  }
}
