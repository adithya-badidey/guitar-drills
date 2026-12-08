import { describe, expect, it } from 'vitest';
import { EventBus } from './bus';
import type { ControllerEvent } from './span';

const beat = (at: number, number = 1): ControllerEvent => ({
  type: 'beat',
  at,
  duration: 0.5,
  data: { number, bar: 1, groupStart: true, downbeat: number === 1 },
});

describe('EventBus', () => {
  it('delivers ahead at once, and on time after the output latency (Q-49)', () => {
    let now = 0;
    const bus = new EventBus({ now: () => now, latency: () => 0.02 });
    const early: number[] = [];
    const late: number[] = [];
    bus.ahead(['beat'], (e) => early.push(e.at));
    bus.onTime(['beat'], (e) => late.push(e.at));
    bus.publish(beat(1));
    expect(early).toEqual([1]);
    now = 1.01;
    bus.flush();
    expect(late).toEqual([]);
    now = 1.02;
    bus.flush();
    expect(late).toEqual([1]);
  });

  it('cancel drops queued spans of the named types from its time on', () => {
    let now = 0;
    const bus = new EventBus({ now: () => now });
    const seen: string[] = [];
    bus.onTime(['beat', 'cancel'], (e) => seen.push(`${e.type}@${e.at}`));
    bus.publish(beat(1));
    bus.publish(beat(2, 2));
    bus.publish({ type: 'cancel', at: 1.5, types: ['beat'] });
    now = 3;
    bus.flush();
    expect(seen).toEqual(['beat@1', 'cancel@1.5']);
  });

  it('keeps going when a handler throws (FR-17)', () => {
    const errors: unknown[] = [];
    const bus = new EventBus({ now: () => 0, onError: (e) => errors.push(e) });
    const seen: number[] = [];
    bus.ahead(['beat'], () => {
      throw new Error('boom');
    });
    bus.ahead(['beat'], (e) => seen.push(e.at));
    bus.publish(beat(1));
    expect(errors).toHaveLength(1);
    expect(seen).toEqual([1]);
  });

  it('hands a late listener the latest events, so a newly shown panel starts up to date', () => {
    let now = 0;
    const bus = new EventBus({ now: () => now });
    bus.publish(beat(1));
    bus.publish(beat(2, 2));
    now = 3;
    bus.flush();
    const seen: number[] = [];
    bus.onTime(['beat'], (e) => seen.push(e.data.number));
    expect(seen).toEqual([2]);
  });
});
