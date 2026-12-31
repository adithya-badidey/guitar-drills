/**
 * The backing: scheduled a little ahead of the clock. The beat is always there, loud and
 * plain. The rest grows with your streak, so reading well is what builds the music.
 */
import type { Score, Triad } from '../score/notation';
import type { Synth } from './synth';

const AHEAD = 0.2;
/** Beats further apart than this, in seconds, get a soft tick halfway. */
const FAR = 0.75;
const bassNote = (pc: number) => 28 + ((pc - 4 + 12) % 12);
const keysNote = (pc: number) => 48 + ((pc + 12) % 12);

export class Band {
  /** in half beats (eighth notes) */
  private next: number;
  /** quarter notes counted before the music starts */
  readonly countIn: number;

  /** `zero` is the audio time of beat 0, and `spb` seconds to a quarter note. */
  constructor(
    private readonly synth: Synth,
    private readonly score: Score,
    readonly spb: number,
    readonly zero: number,
    private readonly streak: () => number,
  ) {
    this.countIn = Band.countIn(score);
    this.next = -this.countIn * 2;
  }
  static countIn({ meter }: Score): number {
    return meter.bar === 3 && meter.pulse === 1.5 ? 6 : meter.bar;
  }

  /** No more music, after a knockout. */
  stop(): void {
    this.next = Infinity;
  }

  tick(): void {
    const until = this.synth.ctx.currentTime + AHEAD;
    while (this.next <= this.score.beats * 2 && this.zero + (this.next / 2) * this.spb < until)
      this.step(this.next++ / 2);
  }

  private chordAt(beat: number): Triad {
    const { bar } = this.score.meter;
    const n = Math.min(this.score.bars - 1, Math.floor(beat / bar));
    const chords = this.score.chords[n]!;
    return chords[
      Math.min(chords.length - 1, Math.floor(((beat - n * bar) / bar) * chords.length))
    ]!;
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
    const chord = this.chordAt(Math.min(beat, score.beats - 0.01));
    if (beat === score.beats) {
      synth.kick(at);
      synth.ride(at, 1.4);
      synth.bass(at, bassNote(chord.root), 1.4);
      return;
    }
    const chords = score.chords[Math.floor(beat / bar)]!.length;
    const change = inBar % (bar / chords) === 0;
    if (onPulse) {
      synth.click(at, inBar === 0);
      synth.kick(at, inBar === 0 ? 0.8 : 0.45);
    } else if (pulse * spb > FAR) synth.hat(at, 0.8);
    if (change)
      for (const pc of [chord.root, chord.third, chord.fifth])
        synth.keys(at, keysNote(pc), (spb * bar) / chords, 0.9);
    const streak = this.streak();
    if (streak >= 4) {
      if (change) synth.bass(at, bassNote(chord.root), spb * pulse * 0.9);
      else if (bar === 4 ? inBar === 2 : pulse === 1.5 && inBar === 1.5)
        synth.bass(at, bassNote(chord.fifth), spb * pulse * 0.9);
      else if (bar === 4 && inBar === 3.5) synth.bass(at, bassNote(chord.root), spb * 0.4);
    }
    if (streak >= 8) {
      const back =
        bar === 4 ? inBar % 2 === 1 : pulse === 1.5 ? inBar === 1.5 : inBar > 0 && onPulse;
      if (back) synth.brush(at, bar === 3 && pulse === 1 ? 0.7 : 1.3);
    }
    if (streak >= 16) {
      if (!onPulse && pulse * spb <= FAR) synth.hat(at, 0.5);
      const notes = [chord.root, chord.fifth, chord.third, chord.fifth];
      synth.tone({
        at,
        midi: keysNote(notes[Math.round(inBar * 2) % 4]!) + 24,
        length: spb * 0.4,
        gain: 0.022,
        wave: 'square',
        cutoff: 2400,
        echo: 0.4,
      });
    }
  }
}
