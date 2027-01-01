import { describe, expect, it } from 'vitest';
import { EventBus, type ChordView, type ControllerEvent } from '../../../core/events';
import { meter } from '../../../core/model';
import { createFakeAudioEngine } from '../../../platform/fake-audio';
import { note, chordOf, chordSymbol, pitchClass } from '../../../core/theory';
import { chordSound } from './index';

const view = (root: string, q: string): ChordView => {
  const c = chordOf(note(root), q);
  return {
    symbol: chordSymbol(c),
    numeral: '',
    rootPc: pitchClass(c.root),
    notes: c.notes,
    targets: [],
    scale: null,
    scaleName: null,
    outside: false,
  };
};

describe('chords (FR-27)', () => {
  it('sounds every chord change on the downbeat of its bar', () => {
    const engine = createFakeAudioEngine();
    const bus = new EventBus({ now: () => 0 });
    chordSound({
      engine,
      channel: engine.channel('chords'),
      events: bus,
      settings: () => ({ style: 'comp' }),
    });
    const beat = 60 / 120;
    const events: ControllerEvent[] = [];
    const changes = [view('D', 'm7'), view('G', '7'), view('C', 'maj7')];
    changes.forEach((chord, i) => {
      const at = 1 + i * 4 * beat;
      events.push({
        type: 'bar',
        at,
        duration: 4 * beat,
        data: {
          number: i + 1,
          meter: meter(4),
          tempo: 120,
          swing: { amount: 0.5, unit: 8 },
          genre: 'funk',
          resting: false,
        },
      });
      events.push({ type: 'chord', at, duration: 4 * beat, data: { chord, index: i, of: 3 } });
      for (let n = 0; n < 4; n++)
        events.push({
          type: 'beat',
          at: at + n * beat,
          duration: beat,
          data: { number: n + 1, bar: i + 1, groupStart: false, downbeat: n === 0 },
        });
    });
    events.forEach((e) => bus.publish(e));
    changes.forEach((_, i) => {
      const at = 1 + i * 4 * beat;
      expect(engine.sounds.some((s) => Math.abs(s.spec.at - at) < 1e-6)).toBe(true);
    });
  });

  it('stops a held chord while the band rests, and sounds it again after', () => {
    const engine = createFakeAudioEngine();
    const channel = engine.channel('chords');
    const cuts: number[] = [];
    const cancelAfter = engine.cancelAfter.bind(engine);
    engine.cancelAfter = (ch, at) => {
      cuts.push(at);
      cancelAfter(ch, at);
    };
    const bus = new EventBus({ now: () => 0 });
    chordSound({ engine, channel, events: bus, settings: () => ({ style: 'hold' }) });
    // One chord for four 2-second bars; the band rests in the third.
    for (let b = 0; b < 4; b++) {
      const at = 1 + b * 2;
      bus.publish({
        type: 'bar',
        at,
        duration: 2,
        data: {
          number: b + 1,
          meter: meter(4),
          tempo: 120,
          swing: { amount: 0.5, unit: 8 },
          genre: 'swing',
          resting: b === 2,
        },
      });
      if (b === 0)
        bus.publish({
          type: 'chord',
          at,
          duration: 8,
          data: { chord: view('F', '7'), index: 0, of: 1 },
        });
      for (let n = 0; n < 4; n++)
        bus.publish({
          type: 'beat',
          at: at + n * 0.5,
          duration: 0.5,
          data: { number: n + 1, bar: b + 1, groupStart: false, downbeat: n === 0 },
        });
    }
    expect(cuts).toEqual([5]);
    expect([...new Set(engine.sounds.map((s) => s.spec.at))]).toEqual([1, 7]);
  });
});
