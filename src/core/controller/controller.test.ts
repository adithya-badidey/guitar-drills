import { describe, expect, it } from 'vitest';
import type { ControllerEvent } from '../events';
import type { HarmonyWhat } from '../model';
import type { CurriculumPlugIn } from '../plugin';
import { createController, type ControllerOptions, type PracticeSettings } from './controller';

const modesOfC: HarmonyWhat[] = [1, 2, 3, 4, 5, 6, 7].map((mode) => ({
  kind: 'mode',
  parent: 'major',
  parentKey: 'C',
  mode,
}));

const curriculum: CurriculumPlugIn = {
  kind: 'curriculum',
  id: 'test',
  title: 'Test',
  lessons: [
    {
      id: 'modes',
      title: 'Modes of C',
      summary: '',
      formats: [{ pools: { 'harmony.what': { options: modesOfC, order: 'in order' } } }],
    },
    {
      id: 'keys',
      title: 'All keys',
      summary: '',
      formats: [
        {
          pools: {
            'harmony.what': {
              options: [
                { kind: 'scale', scale: 'dorian' },
                { kind: 'scale', scale: 'lydian' },
              ],
              order: 'random',
            },
            'rhythm.tempo': { options: [90], order: 'random' },
          },
        },
      ],
    },
    {
      id: 'short',
      title: 'Three keys',
      summary: '',
      drills: 3,
      formats: [
        {
          pools: {
            'harmony.what': { options: [{ kind: 'scale', scale: 'dorian' }], order: 'random' },
            'harmony.key': { options: [0, 2, 4], order: 'in order' },
            'rhythm.tempo': { options: [90, 120], order: 'random' },
          },
        },
      ],
    },
    {
      id: 'chords',
      title: 'Chords',
      summary: '',
      formats: [
        {
          pools: {
            'harmony.what': { options: [{ kind: 'scale', scale: 'ionian' }], order: 'random' },
            backing: { options: ['chords'], order: 'random' },
            'harmony.progression': { options: ['I-vi-ii-V'], order: 'random' },
            'rhythm.tempo': { options: [90], order: 'random' },
          },
        },
      ],
    },
  ],
};

function seeded(seed = 1) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };
}

/** A controller on a fake clock, ticking every 25 ms, recording every event with the time it was sent. */
function rig(practice: Partial<PracticeSettings> = {}, extra: Partial<ControllerOptions> = {}) {
  let now = 0;
  const controller = createController({
    clock: { now: () => now },
    rng: seeded(3),
    curricula: [curriculum],
    ...extra,
  });
  controller.lesson('keys');
  controller.practice({ drillLength: 60, whenTimeUp: 'deal', musicalTime: 'synced', ...practice });
  const log: { sentAt: number; event: ControllerEvent }[] = [];
  controller.events.ahead(
    ['session', 'drill', 'next', 'bar', 'beat', 'cancel', 'chord', 'pass', 'count'],
    (event) => log.push({ sentAt: now, event }),
  );
  return {
    controller,
    log,
    get now() {
      return now;
    },
    /** advance the clock to `until`, ticking every `step` seconds */
    run(until: number, step = 0.025) {
      while (now + step <= until + 1e-9) {
        now += step;
        controller.tick();
      }
    },
    jump(to: number) {
      now = to;
      controller.tick();
    },
    of<K extends ControllerEvent['type']>(type: K) {
      return log
        .filter((l) => l.event.type === type)
        .map((l) => l.event as Extract<ControllerEvent, { type: K }>);
    },
  };
}

const bar = (60 / 90) * 4; // 90 bpm in 4/4

describe('dealing', () => {
  it('deals a first drill from the lesson pools', () => {
    const { controller } = rig();
    const { drill, view } = controller.state.get();
    expect(drill.lesson).toBe('keys');
    expect(['Dorian', 'Lydian'].some((s) => view.title.endsWith(s))).toBe(true);
  });

  it('deals the modes of C in order, the key following the mode', () => {
    const { controller } = rig();
    controller.lesson('modes');
    const titles = [controller.state.get().view.title];
    for (let i = 0; i < 7; i++) {
      controller.transport('deal');
      titles.push(controller.state.get().view.title);
    }
    expect(titles.slice(1)).toEqual([
      'D Dorian',
      'E Phrygian',
      'F Lydian',
      'G Mixolydian',
      'A Aeolian',
      'B Locrian',
      'C Ionian',
    ]);
  });

  it('refuses a value outside its pool, and explains why', () => {
    const { controller } = rig();
    controller.set('rhythm.tempo', 200);
    expect(controller.state.get().notice).toMatch(/isn't in its pool/);
  });
});

describe('a drill changes on the bar line (FR-13, FR-14)', () => {
  it('announces up next 10 s before time is up, and starts it on the next bar line', () => {
    const r = rig();
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(start + 75);
    const next = r.of('next')[0]!;
    expect(next.at).toBeCloseTo(start + 50, 1);
    const changes = r
      .of('drill')
      .filter((d) => d.data.running)
      .slice(1);
    expect(changes.length).toBeGreaterThan(0);
    const changeAt = changes[0]!.at;
    // On a bar line: a whole number of bars after the start, and the first bar line after time up.
    const bars = (changeAt - start) / bar;
    expect(Math.abs(bars - Math.round(bars))).toBeLessThan(1e-6);
    expect(changeAt).toBeGreaterThanOrEqual(start + 60);
    expect(changeAt - (start + 60)).toBeLessThan(bar);
    expect(changes[0]!.data.drill).toEqual(next.data.drill);
    // the bar sent at that moment is bar 1 of the new drill
    const firstBar = r.of('bar').find((b) => Math.abs(b.at - changeAt) < 1e-9)!;
    expect(firstBar.data.number).toBe(1);
  });

  it('starts a hand-dealt drill on the next bar line (Q-56)', () => {
    const r = rig();
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(20);
    r.controller.transport('deal');
    r.run(25);
    const change = r.of('drill').filter((d) => d.data.running)[1]!;
    const bars = (change.at - start) / bar;
    expect(Math.abs(bars - Math.round(bars))).toBeLessThan(1e-6);
    expect(change.at).toBeGreaterThan(20);
    expect(change.at - 20).toBeLessThanOrEqual(bar + 0.1);
  });

  it('changes at exactly time up when musical time is off', () => {
    const r = rig({ musicalTime: 'off' });
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(70);
    const change = r.of('drill').filter((d) => d.data.running)[1]!;
    expect(change.at).toBeCloseTo(start + 60, 6);
    expect(r.of('beat')).toHaveLength(0);
  });

  it('sends every musical event at least 50 ms ahead, on the grid (QR-1, QR-2)', () => {
    const r = rig();
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(130);
    const beats = r.log.filter((l) => l.event.type === 'beat');
    expect(beats.length).toBeGreaterThan(150);
    for (const { sentAt, event } of beats) {
      expect(event.at - sentAt).toBeGreaterThanOrEqual(0.05);
      const n = (event.at - start) / (60 / 90);
      expect(Math.abs(n - Math.round(n)) * (60 / 90)).toBeLessThan(0.001);
    }
  });
});

describe('the transport (FR-6, Section 6.1)', () => {
  it('stops when time is up, if set to stop; reset keeps the drill, however often', () => {
    const r = rig({ whenTimeUp: 'stop' });
    r.controller.transport('start');
    r.run(61);
    expect(r.controller.state.get().transport).toBe('time up');
    const beatsAfter = r.of('beat').filter((b) => b.at > 60.2);
    expect(beatsAfter).toHaveLength(0);
    const before = r.controller.state.get().drill;
    r.controller.transport('reset');
    expect(r.controller.state.get().transport).toBe('ready');
    expect(r.controller.state.get().drill).toEqual(before);
    r.controller.transport('reset');
    r.controller.transport('reset');
    expect(r.controller.state.get().drill).toEqual(before);
  });

  it('reset while playing goes back to bar 1 of the same drill and keeps playing', () => {
    const r = rig();
    r.controller.transport('start');
    const before = r.controller.state.get().drill;
    r.run(20);
    r.controller.transport('deal');
    r.controller.transport('reset');
    const state = r.controller.state.get();
    expect(state.transport).toBe('running');
    expect(state.drill).toEqual(before);
    expect(state.waiting).toBeNull();
    const drill = r.of('drill').at(-1)!;
    expect(drill.at).toBeCloseTo(20.1, 6);
    expect(drill.duration).toBeCloseTo(60, 6);
    r.run(21);
    const first = r.of('beat').find((b) => b.at > 20)!;
    expect(first.at).toBeCloseTo(20.1, 6);
    expect(first.data).toMatchObject({ number: 1, bar: 1 });
  });

  it('reset while paused goes back to the start, ready for Start', () => {
    const r = rig();
    r.controller.transport('start');
    r.run(20);
    r.controller.transport('pause');
    r.controller.transport('reset');
    expect(r.controller.state.get().transport).toBe('ready');
    r.controller.transport('start');
    r.run(21);
    const first = r.of('beat').find((b) => b.at > 20)!;
    expect(first.data).toMatchObject({ number: 1, bar: 1 });
    expect(r.of('drill').at(-1)!.duration).toBeCloseTo(60, 6);
  });

  it('counts in before bar 1 on Start, and again on Reset while playing', () => {
    const r = rig({ countIn: 1 });
    r.controller.transport('start');
    const counts = r.of('count');
    expect(counts.map((c) => c.data.beat)).toEqual([1, 2, 3, 4]);
    expect(counts[0]!.at).toBeCloseTo(0.1, 6);
    const begin = 0.1 + bar;
    expect(r.of('drill').at(-1)!.at).toBeCloseTo(begin, 6);
    r.run(5);
    const first = r.of('beat')[0]!;
    expect(first.at).toBeCloseTo(begin, 6);
    expect(first.data).toMatchObject({ number: 1, bar: 1 });

    r.run(30);
    r.controller.transport('reset');
    const again = r.of('count').filter((c) => c.at > 30);
    expect(again).toHaveLength(4);
    expect(again[0]!.at).toBeCloseTo(30.1, 6);
    r.run(35);
    const restart = r.of('beat').find((b) => b.at > 30)!;
    expect(restart.at).toBeCloseTo(30.1 + bar, 6);
    expect(restart.data).toMatchObject({ number: 1, bar: 1 });
    // the timer only starts counting at bar 1
    expect(r.of('drill').at(-1)!.duration).toBeCloseTo(60, 6);
  });

  it('counts in again between drills, with the band silent, unless switched off', () => {
    const between = (on: boolean) => {
      const r = rig({ countIn: 1, countInBetween: on });
      r.controller.transport('start');
      r.run(80);
      const second = r.of('drill').filter((d) => d.data.running)[1]!;
      const counts = r.of('count').filter((c) => c.at > 10);
      const beats = r.of('beat').filter((b) => b.at > second.at - 2 * bar && b.at < second.at);
      return { r, second, counts, beats };
    };
    const on = between(true);
    expect(on.counts).toHaveLength(4);
    expect(on.second.at).toBeCloseTo(on.counts[0]!.at + bar, 6);
    // no band beats during the count-in
    expect(on.beats.filter((b) => b.at >= on.counts[0]!.at - 1e-6)).toHaveLength(0);
    expect(on.second.duration).toBeCloseTo(60, 6);
    // the displays get the new drill as the count-in starts, its timer held until bar 1
    const shown = on.r.of('drill').find((d) => d.data.number === on.second.data.number)!;
    expect(shown.at).toBeCloseTo(on.counts[0]!.at, 6);
    expect(shown.data.running).toBe(false);
    expect(shown.data.view).toEqual(on.second.data.view);
    const off = between(false);
    expect(off.counts).toHaveLength(0);
  });

  it('pausing during the count-in cancels the rest of it', () => {
    const r = rig({ countIn: 2 });
    r.controller.transport('start');
    r.run(1);
    r.controller.transport('pause');
    const cancel = r.of('cancel').at(-1)!;
    expect(cancel.at).toBeCloseTo(1, 6);
    expect(cancel.types).toBe('all');
    r.run(10);
    expect(r.of('beat')).toHaveLength(0);
  });

  it('pause cancels what was sent; resume sends the drill with the time left (Section 6.4)', () => {
    const r = rig();
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(40);
    r.controller.transport('pause');
    const cancel = r.of('cancel').at(-1)!;
    expect(cancel.at).toBeCloseTo(40, 6);
    expect(cancel.types).toBe('all');
    r.run(55);
    expect(r.of('beat').filter((b) => b.at > 40.2)).toHaveLength(0);
    r.controller.transport('start');
    const resumed = r.of('drill').at(-1)!;
    expect(resumed.at).toBeCloseTo(55.1, 6);
    expect(resumed.duration).toBeCloseTo(60 - (40 - start), 6);
    r.run(56);
    const firstBeat = r.of('beat').find((b) => b.at > 55)!;
    expect(firstBeat.at).toBeCloseTo(55.1, 6);
    expect(firstBeat.data.number).toBe(1);
  });

  it('keeps the music going when paused in "always" mode (Q-58)', () => {
    const r = rig({ musicalTime: 'always' });
    r.controller.transport('start');
    r.run(10);
    r.controller.transport('pause');
    expect(r.of('cancel').at(-1)!.types).toEqual(['drill']);
    r.run(15);
    expect(r.of('beat').filter((b) => b.at > 10.2).length).toBeGreaterThan(5);
  });
});

describe('a lesson with a length', () => {
  it('stops after its last drill, at a bar line, and starts again from drill 1', () => {
    const r = rig();
    r.controller.lesson('short');
    r.controller.pin('rhythm.tempo', true);
    r.controller.set('rhythm.tempo', 90);
    r.controller.transport('start');
    r.run(200);
    const drills = r.of('drill').filter((d) => d.data.running);
    expect(drills.map((d) => [d.data.step, d.data.drill.values['harmony.key']])).toEqual([
      [1, 0],
      [2, 2],
      [3, 4],
    ]);
    const state = r.controller.state.get();
    expect(state.transport).toBe('ready');
    expect(state.progress).toEqual({ step: 1, steps: 3, complete: true });
    expect(state.drill.values['harmony.key']).toBe(0);
    // the last drill ends on a bar line after its 60 s, and nothing sounds after it
    const lastBeat = r.of('beat').at(-1)!;
    const end = r.of('cancel').at(-1)!.at;
    expect(end).toBeGreaterThanOrEqual(drills[2]!.at + 60 - 1e-6);
    expect(
      Math.abs((end - drills[2]!.at) / bar - Math.round((end - drills[2]!.at) / bar)),
    ).toBeLessThan(1e-6);
    expect(lastBeat.at).toBeLessThan(end);

    r.controller.transport('start');
    expect(r.controller.state.get().progress.complete).toBe(false);
    r.run(r.now + 61 + bar);
    expect(r.controller.state.get().progress.step).toBe(2);
  });

  it('counts a new drill as a step, but not a change to the current one', () => {
    const r = rig();
    r.controller.lesson('short');
    r.controller.transport('start');
    r.run(1);
    r.controller.set('rhythm.tempo', 120);
    r.run(5);
    expect(r.controller.state.get().progress.step).toBe(1);
    r.controller.transport('deal');
    r.run(10);
    expect(r.controller.state.get().progress.step).toBe(2);
  });
});

describe('late ticks (Section 6.5)', () => {
  it('skips what it missed and stays on the grid', () => {
    const r = rig();
    r.controller.transport('start');
    const start = r.of('drill')[0]!.at;
    r.run(30);
    const sentBefore = r.of('beat').length;
    r.jump(31.5);
    r.run(33);
    const late = r.log.slice(0).filter((l) => l.event.type === 'beat' && l.sentAt > 31);
    for (const { sentAt, event } of late) expect(event.at).toBeGreaterThanOrEqual(sentAt);
    for (const b of r.of('beat').slice(sentBefore)) {
      const n = (b.at - start) / (60 / 90);
      expect(Math.abs(n - Math.round(n))).toBeLessThan(1e-6);
    }
  });
});

describe('the sounding chord is always sent', () => {
  const twoBarChords = (r: ReturnType<typeof rig>) => {
    r.controller.lesson('chords');
    r.controller.pool('harmony.pace', { options: [2], order: 'random' });
    r.controller.transport('deal');
  };

  it('sends a chord whose change came on a late beat, on the next beat', () => {
    const r = rig();
    twoBarChords(r);
    r.controller.transport('start');
    // the first tick comes 0.3 s late: beat 1, and its chord change, are missed
    r.jump(0.4);
    r.run(2);
    const first = r.of('chord')[0]!;
    const beat = 60 / 90;
    expect(first.data.index).toBe(0);
    expect(first.at).toBeCloseTo(0.1 + beat, 6);
    expect(first.duration).toBeCloseTo(7 * beat, 6);
  });

  it('sends the chord on resume when the bar is partway through it', () => {
    const r = rig();
    twoBarChords(r);
    r.controller.transport('start');
    r.run(0.1 + bar * 1.5);
    r.controller.transport('pause');
    const before = r.of('chord').length;
    r.run(10);
    r.controller.transport('start');
    r.run(11);
    const resumed = r.of('chord').slice(before)[0]!;
    expect(resumed.data.index).toBe(0);
    expect(resumed.at).toBeCloseTo(10.1, 6);
    expect(resumed.duration).toBeCloseTo(bar, 6);
  });
});

describe('saving (Section 7)', () => {
  it('restores the drill you were on, with its pins (Q-59)', () => {
    const r = rig();
    r.controller.pin('harmony.key', true);
    const saved = r.controller.saved();
    const again = createController({
      clock: { now: () => 0 },
      rng: seeded(9),
      curricula: [curriculum],
      saved,
    });
    expect(again.state.get().drill.values).toEqual(r.controller.state.get().drill.values);
    expect(again.state.get().parts['harmony.key']!.pinned).toBe(true);
  });
});

describe('progressions (FR-12, FR-13)', () => {
  it('sends a chord on each chord change, before the beat at the same moment', () => {
    const r = rig();
    r.controller.lesson('chords');
    r.controller.transport('start');
    r.run(12);
    const chords = r.of('chord');
    expect(chords.slice(0, 4).map((c) => c.data.chord.numeral)).toEqual([
      'Imaj7',
      'vi7',
      'ii7',
      'V7',
    ]);
    const first = r.log.findIndex((l) => l.event.type === 'chord');
    expect(r.log[first + 1]!.event.type).toBe('beat');
    expect(r.of('pass')).toHaveLength(2);
  });

  it('waits for the end of the progression when time is up, but not for a hand deal (Q-56)', () => {
    const r = rig();
    r.controller.lesson('chords');
    r.controller.transport('start');
    const start = r.of('drill').at(-1)!.at;
    r.run(80);
    const change = r.of('drill').filter((d) => d.data.running && d.at > start + 1)[0]!;
    const progression = 4 * bar;
    const passes = (change.at - start) / progression;
    expect(Math.abs(passes - Math.round(passes))).toBeLessThan(1e-6);
    expect(change.at).toBeGreaterThanOrEqual(start + 60);

    r.controller.transport('deal');
    const dealtAt = r.now;
    r.run(dealtAt + 4);
    const byHand = r.of('drill').filter((d) => d.data.running && d.at > dealtAt)[0]!;
    expect(byHand.at - dealtAt).toBeLessThanOrEqual(bar + 0.1);
  });

  it('resumes at the start of the bar it paused in, on the chord that was playing (Q-55)', () => {
    const r = rig();
    r.controller.lesson('chords');
    r.controller.transport('start');
    const start = r.of('drill').at(-1)!.at;
    r.run(start + bar * 1.5);
    r.controller.transport('pause');
    r.run(r.now + 2);
    r.controller.transport('start');
    const resumed = r.now;
    r.run(resumed + 0.5);
    const chord = r.of('chord').filter((c) => c.at > resumed)[0]!;
    expect(chord.data.chord.numeral).toBe('vi7');
  });

  it('marks the bars the band rests in, counted from each drill’s bar 1', () => {
    const r = rig({ drillLength: null });
    r.controller.pool('rhythm.gap', { options: [{ play: 3, rest: 1 }], order: 'random' });
    r.controller.transport('deal');
    r.controller.transport('start');
    r.run(30);
    const bars = r.log.flatMap(({ event: e }) => (e.type === 'bar' ? [e.data] : []));
    expect(bars.length).toBeGreaterThan(8);
    for (const b of bars) expect(b.resting).toBe(b.number % 4 === 0);
    // The beats still come, so the timeline never changes.
    expect(r.log.some(({ event: e }) => e.type === 'beat' && e.data.bar === 4)).toBe(true);
  });
});
