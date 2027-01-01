import { describe, expect, it } from 'vitest';
import { EventBus, type ControllerEvent } from '../../../core/events';
import { meter, type Meter } from '../../../core/model';
import { createFakeAudioEngine } from '../../../platform/fake-audio';
import { drumSound } from './index';

/** A few bars of bar and beat events, as the controller sends them. */
export function bars(
  count: number,
  opts: { tempo?: number; meter?: Meter; genre?: string; swing?: number; restIn?: number } = {},
): ControllerEvent[] {
  const tempo = opts.tempo ?? 90;
  const m = opts.meter ?? meter(4);
  const beat = 60 / tempo;
  const out: ControllerEvent[] = [];
  let at = 1;
  for (let b = 1; b <= count; b++) {
    out.push({
      type: 'bar',
      at,
      duration: m.beats * beat,
      data: {
        number: b,
        meter: m,
        tempo,
        swing: { amount: opts.swing ?? 0.5, unit: 8 },
        genre: opts.genre ?? 'rock',
        resting: b === opts.restIn,
      },
    });
    for (let n = 1; n <= m.beats; n++) {
      out.push({
        type: 'beat',
        at,
        duration: beat,
        data: { number: n, bar: b, groupStart: false, downbeat: n === 1 },
      });
      at += beat;
    }
  }
  return out;
}

function play(events: ControllerEvent[], looseness = 0) {
  const engine = createFakeAudioEngine();
  const bus = new EventBus({ now: () => 0 });
  drumSound({
    engine,
    channel: engine.channel('drums'),
    events: bus,
    settings: () => ({ looseness, fills: false }),
  });
  events.forEach((e) => bus.publish(e));
  return engine.sounds;
}

describe('drums (FR-25, QR-1)', () => {
  it('puts every hit on the 16th-note grid, with parts on the same step together', () => {
    const sounds = play(bars(4));
    const sixteenth = 60 / 90 / 4;
    for (const s of sounds) {
      const steps = (s.spec.at - 1) / sixteenth;
      expect(Math.abs(steps - Math.round(steps)) * sixteenth).toBeLessThan(0.001);
    }
    const downbeats = sounds.filter((s) => Math.abs(s.spec.at - 1) < 1e-4).map((s) => s.spec.at);
    expect(Math.max(...downbeats) - Math.min(...downbeats)).toBeLessThan(0.0001);
  });

  it('plays in every meter from 2 to 15', () => {
    for (let beats = 2; beats <= 15; beats++)
      expect(play(bars(2, { meter: meter(beats) })).length).toBeGreaterThan(0);
  });

  it('keeps quiet for a genre it does not know (FR-36)', () => {
    expect(play(bars(2, { genre: 'polka' }))).toEqual([]);
  });

  it('is silent in a bar the band rests in, and back on the next beat 1', () => {
    const at = play(bars(3, { restIn: 2 })).map((s) => s.spec.at);
    const bar = (4 * 60) / 90;
    expect(at.some((t) => t > 1 + bar - 0.001 && t < 1 + 2 * bar - 0.001)).toBe(false);
    expect(at.some((t) => Math.abs(t - (1 + 2 * bar)) < 0.001)).toBe(true);
  });

  it('swings the off-beat 8ths', () => {
    const sounds = play(bars(1, { swing: 0.67 }));
    const beat = 60 / 90;
    const hats = sounds.filter(
      (s) => s.kind === 'noise' && s.spec.at > 1 + 0.01 && s.spec.at < 1 + beat - 0.01,
    );
    expect(hats.some((s) => Math.abs(s.spec.at - (1 + 0.67 * beat)) < 0.001)).toBe(true);
  });
});
