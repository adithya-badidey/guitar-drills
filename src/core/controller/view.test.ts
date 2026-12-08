import { describe, expect, it } from 'vitest';
import { steps, type Drill } from '../model';
import { CORE_PARTS } from './parts';
import { viewOf } from './view';

const drill = (values: Record<string, unknown>): Drill => ({ lesson: 'x', format: 0, values });

describe('progressions in the drill view (K2, K4)', () => {
  it('plays a two-chord modal vamp that holds each mode of C its colour note', () => {
    const vamp = (mode: number) =>
      viewOf(
        drill({
          'harmony.what': { kind: 'mode', parent: 'major', parentKey: 'C', mode },
          backing: 'chords',
          'harmony.progression': 'modal',
        }),
        CORE_PARTS,
      ).chords.map((c) => c.chord.symbol);
    expect([1, 2, 3, 4, 5, 6, 7].map(vamp)).toEqual([
      ['Cmaj7', 'Fmaj7'],
      ['Dm7', 'G7'],
      ['Em7', 'Fmaj7'],
      ['Fmaj7', 'G7'],
      ['G7', 'Fmaj7'],
      ['Am7', 'Fmaj7'],
      ['Bm7♭5', 'Cmaj7'],
    ]);
  });

  it('resolves chord functions in the dealt key, with key changes partway', () => {
    const view = viewOf(
      drill({
        'harmony.what': {
          kind: 'progression',
          id: 'p',
          title: 'Test',
          steps: steps('ii7 V7 Imaj7 ii7:4:bII V7:4:bII Imaj7:4:bII'),
        },
        'harmony.key': 0,
      }),
      CORE_PARTS,
    );
    expect(view.chords.map((c) => c.chord.symbol)).toEqual([
      'Dm7',
      'G7',
      'Cmaj7',
      'E♭m7',
      'A♭7',
      'D♭maj7',
    ]);
  });

  it('works out target notes on every chord, including extensions', () => {
    const view = viewOf(
      drill({
        'harmony.what': {
          kind: 'progression',
          id: 'p',
          title: 'Test',
          steps: steps('ii7 V7 Imaj7'),
        },
        'harmony.key': 5,
        targets: { label: 'Guide tones', degrees: ['guide', 'b9'] },
      }),
      CORE_PARTS,
    );
    expect(view.chords.map((c) => c.chord.targets.map((t) => t.name))).toEqual([
      ['B♭', 'F', 'A♭'],
      ['E', 'B♭', 'D♭'],
      ['A', 'E', 'G♭'],
    ]);
  });

  it('plays a tune in form order, at the dealt pace', () => {
    const view = viewOf(
      drill({
        'harmony.what': {
          kind: 'progression',
          id: 't',
          title: 'Tune',
          steps: [],
          form: ['A', 'A', 'B'],
          sections: { A: steps('Imaj7:8'), B: steps('V7:8') },
        },
        'harmony.key': 7,
        'harmony.pace': 0.5,
      }),
      CORE_PARTS,
    );
    expect(view.chords.map((c) => `${c.chord.symbol}:${c.beats}`)).toEqual([
      'Gmaj7:4',
      'Gmaj7:4',
      'D7:4',
    ]);
  });

  it('roots a progression scale on a degree of the key (K6)', () => {
    const view = viewOf(
      drill({
        'harmony.what': {
          kind: 'progression',
          id: 'p',
          title: 'T',
          steps: steps('Imaj7'),
          scale: 'minor-pentatonic@6',
        },
        'harmony.key': 9,
      }),
      CORE_PARTS,
    );
    expect(view.notes.map((n) => n.name)).toEqual(['F♯', 'A', 'B', 'C♯', 'E']);
  });
});
