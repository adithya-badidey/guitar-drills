import { describe, expect, it } from 'vitest';
import { pageClock } from './connect';
import { MIN_VELOCITY, placeOf, StringTracker, type Gesture } from './strings';

type Raw = readonly [time: number, status: number, a: number, b: number];
function track(messages: readonly Raw[], range = 2) {
  const out: Gesture[] = [];
  const tracker = new StringTracker((g) => out.push(g));
  tracker.bendRange = range;
  for (const [time, ...data] of messages) tracker.message(data, time);
  return {
    tracker,
    picks: out.filter((g) => g.type === 'pick'),
    ghosts: out.filter((g) => g.type === 'ghost'),
    moves: out.filter((g) => g.type === 'move'),
  };
}
const bend = (time: number, semitones: number, range: number): Raw => {
  const v = Math.min(16383, Math.round((semitones / range) * 8192) + 8192);
  return [time, 0xe0, v & 0x7f, v >> 7];
};

describe('single notes', () => {
  it('finds the string and fret from the channel', () => {
    expect(track([[5, 0x90, 64, 80]]).picks[0]).toMatchObject({ string: 1, fret: 0, time: 5 });
    expect(track([[0, 0x95, 43, 80]]).picks[0]).toMatchObject({ string: 6, fret: 3 });
    expect(placeOf(0, 40)).toBeNull();
  });

  it('takes the softest note that counts from the player', () => {
    const heard = (softest: number) => {
      const out: string[] = [];
      const tracker = new StringTracker((g) => out.push(g.type));
      tracker.softest = softest;
      tracker.message([0x90, 64, 30], 0);
      return out;
    };
    expect([heard(30), heard(31), heard(0)]).toEqual([['pick'], ['ghost'], ['pick']]);
  });
  it('reports stray quiet notes, and a pluck heard twice, as ghosts', () => {
    const quiet = track([[0, 0x90, 64, MIN_VELOCITY - 1]]);
    expect(quiet.picks).toEqual([]);
    expect(quiet.ghosts).toMatchObject([{ midi: 64, string: 1, fret: 0, why: 'quiet' }]);
    const twice = track([
      [0, 0x92, 57, 21],
      [32, 0x82, 57, 0],
      [34, 0x92, 57, 88],
    ]);
    expect(twice.picks).toHaveLength(1);
    expect(twice.ghosts).toMatchObject([{ midi: 57, why: 'double' }]);
  });

  it('keeps plucked notes apart: after a gap, louder, or on another string', () => {
    expect(
      track([
        [0, 0x90, 64, 80],
        [100, 0x80, 64, 0],
        [140, 0x90, 65, 70],
      ]).picks,
    ).toHaveLength(2);
    expect(
      track([
        [0, 0x90, 64, 50],
        [100, 0x80, 64, 0],
        [101, 0x90, 65, 90],
      ]).picks,
    ).toHaveLength(2);
    expect(
      track([
        [0, 0x90, 64, 80],
        [50, 0x91, 60, 70],
      ]).picks,
    ).toHaveLength(2);
  });
});

describe('slides', () => {
  it('follows a real slide, recorded from the pickup, as one note', () => {
    const recorded: Raw[] = [
      [0, 0x90, 69, 68],
      [3, 0x80, 68, 0],
      [44, 0x90, 70, 66],
      [46, 0x80, 69, 0],
      [102, 0x90, 71, 64],
      [105, 0x80, 70, 0],
      [189, 0x90, 72, 57],
      [192, 0x80, 71, 0],
      [276, 0x90, 73, 55],
      [279, 0x80, 72, 0],
      [334, 0x90, 74, 54],
      [337, 0x80, 73, 0],
      [406, 0x90, 75, 51],
      [409, 0x80, 74, 0],
      [464, 0x90, 76, 48],
      [467, 0x80, 75, 0],
      [522, 0x90, 77, 47],
      [525, 0x80, 76, 0],
      [1324, 0x80, 77, 0],
    ];
    const { picks, moves } = track(recorded);
    expect(picks).toHaveLength(1);
    expect(picks[0]).toMatchObject({ midi: 69, string: 1, fret: 5 });
    expect(moves.at(-1)).toMatchObject({ midi: 77, fret: 13, technique: 'slide' });
  });

  it('calls one step, or a trill, legato', () => {
    const trill = track([
      [0, 0x90, 64, 80],
      [60, 0x80, 64, 0],
      [60, 0x90, 65, 60],
      [120, 0x80, 65, 0],
      [120, 0x90, 64, 55],
    ]);
    expect(trill.picks).toHaveLength(1);
    expect(trill.moves.map((m) => m.technique)).toEqual(['legato', 'legato']);
  });
});

describe('endings', () => {
  it('says when a string stops, once', () => {
    const out: Gesture[] = [];
    const tracker = new StringTracker((g) => out.push(g));
    tracker.message([0x90, 64, 80], 0);
    tracker.message([0x80, 60, 0], 50);
    tracker.message([0x80, 64, 0], 900);
    tracker.message([0x90, 64, 0], 901);
    expect(out.filter((g) => g.type === 'end')).toEqual([{ type: 'end', id: 1, time: 900 }]);
  });
});

describe('bends', () => {
  it('follows a bend and its release, in semitones', () => {
    for (const range of [2, 12]) {
      const { moves, tracker } = track(
        [[0, 0x90, 67, 80], ...[0.5, 1, 1.5, 2, 1, 0].map((s, i) => bend(50 + i * 30, s, range))],
        range,
      );
      expect(tracker.bendsSeen).toBe(true);
      moves.forEach((m, i) => expect(m.midi).toBeCloseTo(67 + [0.5, 1, 1.5, 2, 1, 0][i]!, 1));
      expect(new Set(moves.map((m) => m.technique))).toEqual(new Set(['bend']));
    }
  });

  it('ignores a string that is slightly out of tune', () => {
    expect(track([[0, 0x90, 67, 80], bend(20, 0.2, 2), bend(60, -0.15, 2)]).moves).toEqual([]);
  });

  it('learns the bend range when the pickup announces it', () => {
    const { tracker } = track([
      [0, 0xb0, 101, 0],
      [0, 0xb0, 100, 0],
      [0, 0xb0, 6, 12],
    ]);
    expect(tracker.bendRange).toBe(12);
  });
});

describe('the clock of MIDI messages', () => {
  it("is the page's, whatever the browser counts from", () => {
    const chrome = pageClock();
    expect([chrome(5000, 5003), chrome(0, 6000)]).toEqual([5000, 6000]);
    const firefox = pageClock();
    const boot = 1_484_000_000;
    // The first arrives 9 ms late, the next 2: from then on, times are right to 2 ms.
    expect(firefox(boot + 1000, 1009)).toBe(1009);
    expect(firefox(boot + 2000, 2002)).toBe(2002);
    expect(firefox(boot + 3000, 3040)).toBe(3002);
    // An hour asleep, which only one clock counted.
    expect(firefox(boot + 4000, 3_604_000)).toBe(3_604_000);
  });
});
