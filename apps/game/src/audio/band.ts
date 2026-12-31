/** The backing band: a slow swing with walking bass, scheduled a little ahead of the clock. */
import { segmentAt, type Chart } from '../game/chart';
import type { Synth } from './synth';

const AHEAD = 0.2;
const SWING = 2 / 3;
export const COUNT_IN = 4;

const bassNote = (pc: number) => 28 + ((pc - 4 + 12) % 12);
const keysNote = (pc: number) => 55 + ((pc - 7 + 12) % 12);

export class Band {
  private next = -COUNT_IN;

  /** `zero` is the audio time of beat 0. */
  constructor(
    private readonly synth: Synth,
    private readonly chart: Chart,
    readonly zero: number,
  ) {}

  get spb(): number {
    return 60 / this.chart.tempo;
  }

  tick(): void {
    const until = this.synth.ctx.currentTime + AHEAD;
    while (this.next <= this.chart.beats && this.zero + this.next * this.spb < until)
      this.beat(this.next++);
  }

  private beat(b: number): void {
    const { synth, chart, spb } = this;
    const at = this.zero + b * spb;
    if (b < 0) {
      synth.stick(at, b === -COUNT_IN);
      return;
    }
    if (b === chart.beats) {
      const last = chart.segments.at(-1)!;
      synth.kick(at);
      synth.ride(at, 1.6);
      synth.bass(at, bassNote(last.root), 1.8);
      for (const pc of [...last.guide, ...last.plain]) synth.keys(at, keysNote(pc), 2.4, 1.2);
      return;
    }
    const s = segmentAt(chart, b);
    const inBar = b % 4;
    const inSegment = b - s.beat;
    // Ride "ding, ding-a", hi-hat on 2 and 4, a light kick on 1 and 3.
    synth.ride(at, inBar % 2 ? 1 : 0.8);
    if (inBar % 2) {
      synth.ride(at + SWING * spb, 0.7);
      synth.hat(at);
    } else synth.kick(at, inBar === 0 ? 0.6 : 0.35);
    if (inBar === 3 && b % 16 === 15) synth.brush(at + SWING * spb, 1);

    // Bass walks root, 3rd, 5th, then a half step into the next root.
    const root = bassNote(s.root);
    const third = root + ((s.guide[0]! - s.root + 12) % 12);
    const following = chart.segments[s.index + 1] ?? s;
    const left = s.beats - inSegment;
    const walk =
      left === 1
        ? bassNote(following.root) - 1
        : [root, third, root + 7, root + 12][inSegment % 4]!;
    synth.bass(at, walk, spb * 0.92);

    // Soft chords, off the landing beat, so your note is the one you hear there.
    if (inBar === 1)
      for (const pc of [...s.guide, s.plain[1]!])
        synth.keys(at + SWING * spb, keysNote(pc), spb * 1.3);
  }
}
