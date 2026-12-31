import { describe, expect, it } from 'vitest';
import { buildChart } from './chart';
import { MIN_VELOCITY } from '../input/strings';
import { Run } from './run';

// At 60 bpm a beat is a second, so offsets read as seconds.
const run = () => new Run(buildChart('C', 60, 2));
const at = (beat: number, midi: number, velocity = 90) => ({ beat, midi, velocity });
const F = 65,
  C = 60,
  D = 62,
  E = 64,
  B = 71,
  CS = 61;

describe('the chart', () => {
  it('spells the ii–V–I and its guide tones in any key', () => {
    const names = (key: string) =>
      buildChart(key, 80, 1).segments.map((s) => `${s.symbol}: ${s.guideNames.join(' ')}`);
    expect(names('C')).toEqual(['Dm7: F C', 'G7: B F', 'Cmaj7: E B']);
    expect(names('Eb')).toEqual(['Fm7: A♭ E♭', 'B♭7: D A♭', 'E♭maj7: G D']);
  });
});

describe('note names', () => {
  it('follow the key', () => {
    expect(buildChart('Gb', 80, 1).names[11]).toBe('C♭');
    expect(buildChart('E', 80, 1).names[8]).toBe('G♯');
    expect(buildChart('F', 80, 1).names[1]).toBe('D♭');
  });
});

describe('landings', () => {
  it('takes the high road on a 3rd or 7th, the middle on root or 5th, the low road otherwise', () => {
    for (const [midi, route] of [
      [F, 'high'],
      [C, 'high'],
      [D, 'mid'],
      [E, 'low'],
      [CS, 'low'],
    ] as const) {
      const r = run();
      r.play(at(0.02, midi));
      expect(r.advance(0.5)[0]!.route).toBe(route);
    }
  });

  it('drops you when nothing is played in time', () => {
    const r = run();
    r.play(at(0.4, F));
    expect(r.advance(0.5)[0]).toMatchObject({ route: 'low', off: null, grade: 'miss' });
  });

  it('judges the note nearest the beat, so an approach note does no harm', () => {
    const r = run();
    r.play(at(-0.14, E));
    r.play(at(0.01, F));
    expect(r.advance(0.5)[0]).toMatchObject({ route: 'high', grade: 'perfect' });
  });

  it('counts a double stop once, by its best note', () => {
    const r = run();
    r.play(at(0.0, D));
    r.play(at(0.03, F));
    expect(r.advance(0.5)[0]!.route).toBe('high');
  });

  it('ignores very quiet notes, which are likely to be stray triggers', () => {
    const r = run();
    expect(r.play(at(0, F, MIN_VELOCITY - 1))).toBeNull();
    expect(r.advance(0.5)[0]!.route).toBe('low');
  });

  it('judges an early landing against the chord that is coming', () => {
    const r = run();
    // B is the 3rd of G7, which arrives on beat 4.
    expect(r.play(at(3.9, B))).toMatchObject({ tone: 'guide' });
    expect(r.advance(4.5)[1]).toMatchObject({ route: 'high', grade: 'good' });
  });

  it('waits for the window to close, and settles each landing once', () => {
    const r = run();
    expect(r.advance(0.2)).toEqual([]);
    expect(r.advance(0.3)).toHaveLength(1);
    expect(r.advance(3)).toEqual([]);
  });
});

describe('slides and bends', () => {
  it('judges where a slide arrives, not the frets it passes', () => {
    const r = run();
    r.play({ ...at(-0.13, D), id: 1 });
    r.glide(1, 63, -0.07);
    r.glide(1, E, 0.0);
    r.glide(1, F, 0.07);
    expect(r.advance(0.5)[0]).toMatchObject({ route: 'high', grade: 'good' });
  });

  it('counts a slide that starts on the beat, and waits for it to arrive', () => {
    const r = run();
    r.play({ ...at(0.01, D), id: 1 });
    r.glide(1, 63, 0.12);
    r.glide(1, E, 0.22);
    expect(r.advance(0.3)).toEqual([]);
    r.glide(1, F, 0.31);
    expect(r.advance(0.5)[0]).toMatchObject({ route: 'high', grade: 'perfect' });
  });

  it('keeps a landing you held before sliding away', () => {
    const r = run();
    r.play({ ...at(0, F), id: 1 });
    r.glide(1, 66, 0.2);
    r.glide(1, 67, 0.24);
    expect(r.advance(0.6)[0]).toMatchObject({ route: 'high', grade: 'perfect' });
  });

  it('follows a bend up to the 3rd, but ignores vibrato', () => {
    const r = run();
    r.play({ ...at(0, 63), id: 1 });
    for (const [beat, midi] of [
      [0.03, 63.5],
      [0.06, 64.1],
      [0.09, 64.9],
      [0.12, 65],
    ] as const)
      r.glide(1, midi, beat);
    expect(r.advance(0.5)[0]!.route).toBe('high');
    r.play({ ...at(4, B), id: 2 });
    r.glide(2, B + 0.5, 4.05);
    r.glide(2, B - 0.4, 4.1);
    expect(r.advance(4.5)[0]!.route).toBe('high');
  });
});

describe('scoring', () => {
  it('multiplies after three high landings in a row, and starts again after a miss', () => {
    const r = run();
    [F, B, E].forEach((midi, i) => {
      r.play(at([0, 4, 8][i]!, midi));
      r.advance([0, 4, 8][i]! + 0.5);
    });
    expect(r.multiplier).toBe(2);
    r.advance(16.5);
    expect(r.multiplier).toBe(1);
    expect(r.bestCombo).toBe(3);
  });

  it('gives one coin per half beat at most, and none for outside notes', () => {
    const r = run();
    expect(r.play(at(1.0, F))!.coin).toBe(true);
    expect(r.play(at(1.2, D))!.coin).toBe(false);
    expect(r.play(at(1.6, CS))!.coin).toBe(false);
    expect(r.play(at(1.7, D))!.coin).toBe(true);
  });

  it('names the chord that needs work', () => {
    const r = run();
    r.play(at(0, F));
    r.play(at(4, B));
    r.advance(100);
    const s = r.summary();
    expect(s).toMatchObject({ total: 6, high: 2, rank: 'D' });
    expect(s.weakest.symbol).toBe('Cmaj7');
  });
});
