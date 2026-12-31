import { describe, expect, it } from 'vitest';
import { KNOBS, presetOf, PRESETS, randomPatch, readPatch, soundOf } from './patch';

describe('the guitar synth', () => {
  it('knows a preset until you change it', () => {
    PRESETS.forEach(([, p], i) => expect(presetOf({ ...p })).toBe(i));
    expect(presetOf({ ...PRESETS[0]![1], tone: 0 })).toBe(-1);
  });
  it('mends a saved sound that is missing or broken', () => {
    expect(readPatch(undefined)).toEqual(PRESETS[0]![1]);
    expect(readPatch({ wave: 'kazoo', tone: 99, ring: 2 })).toEqual({ ...PRESETS[0]![1], ring: 2 });
    PRESETS.forEach(([, p]) => expect(readPatch(JSON.parse(JSON.stringify(p)))).toEqual(p));
  });
  it('makes random sounds that are always valid', () => {
    for (let i = 0; i < 300; i++) {
      const p = randomPatch();
      expect(readPatch(p)).toEqual(p);
      for (const v of Object.values(soundOf(p))) expect(Number.isFinite(v)).toBe(true);
    }
    expect(KNOBS).toHaveLength(10);
  });
});
