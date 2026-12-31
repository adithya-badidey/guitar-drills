import { describe, expect, it } from 'vitest';
import { placeOf, readMidi } from './input';

describe('reading the guitar', () => {
  it('finds the string and fret from the channel', () => {
    expect(readMidi([0x90, 64, 80], 5)).toMatchObject({
      string: 1,
      fret: 0,
      velocity: 80,
      time: 5,
    });
    expect(readMidi([0x95, 43, 80], 0)).toMatchObject({ string: 6, fret: 3 });
  });
  it('leaves the string out when the channel does not fit', () => {
    expect(placeOf(0, 40)).toBeNull();
    expect(readMidi([0x99, 60, 80], 0)).toMatchObject({ midi: 60, string: null });
  });
  it('ignores everything but the start of a note', () => {
    expect(readMidi([0x80, 64, 0], 0)).toBeNull();
    expect(readMidi([0x90, 64, 0], 0)).toBeNull();
    expect(readMidi([0xe0, 0, 64], 0)).toBeNull();
  });
});
