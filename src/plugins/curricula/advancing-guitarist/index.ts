/**
 * The Advancing Guitarist (Mick Goodrick), chapter 1, lessons 1.1 to 1.6, with
 * our own all-keys variants 1.1a and 1.2a. Lesson summaries are in our own
 * words (design Section 3.6).
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { DrillFormat, HarmonyWhat, Pool } from '../../../core/model';

const pool = <T>(options: T[], order: Pool['order'] = 'random'): Pool<T> => ({ options, order });

const modesOfC = pool<HarmonyWhat>(
  [1, 2, 3, 4, 5, 6, 7].map((mode) => ({ kind: 'mode', parent: 'major', parentKey: 'C', mode })),
  'in order',
);
const majorModes = pool<HarmonyWhat>(
  ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'].map((scale) => ({
    kind: 'scale',
    scale,
  })),
);
const allKeys = pool([...Array(12).keys()]);

const singleString = pool([1, 2, 3, 4, 5, 6].map((s) => [s]));
const neighbourPairs = pool([1, 2, 3, 4, 5].map((s) => [s, s + 1]));
const anyTwo = pool(
  [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].filter((b) => b > a).map((b) => [a, b])),
);
const allSix = pool([[1, 2, 3, 4, 5, 6]]);
const wholeNeck = pool([{ from: 0, to: 15 }]);
const openPosition = pool([{ from: 0, to: 4 }]);
const positions = pool([...Array(8).keys()].map((i) => ({ from: i + 1, to: i + 5 })));

const singleStringAllKeys: DrillFormat = {
  title: '1.1a: one string',
  pools: {
    'harmony.what': majorModes,
    'harmony.key': allKeys,
    'guitar.strings': singleString,
    'guitar.frets': wholeNeck,
  },
};
const pairsAllKeys: DrillFormat = {
  title: '1.2a: two neighbouring strings',
  pools: {
    'harmony.what': majorModes,
    'harmony.key': allKeys,
    'guitar.strings': neighbourPairs,
    'guitar.frets': wholeNeck,
  },
};
const position: DrillFormat = {
  title: '1.5: one position',
  pools: {
    'harmony.what': majorModes,
    'harmony.key': allKeys,
    'guitar.strings': allSix,
    'guitar.frets': positions,
  },
};

export const advancingGuitarist: CurriculumPlugIn = {
  kind: 'curriculum',
  id: 'advancing-guitarist',
  title: 'The Advancing Guitarist',
  source: 'Mick Goodrick, The Advancing Guitarist (1987), chapter 1',
  lessons: [
    {
      id: 'ag-1.1',
      title: '1.1 Single string, modes of C',
      summary: 'Play each mode of C major up and down one string, along the whole neck.',
      formats: [
        {
          pools: {
            'harmony.what': modesOfC,
            'guitar.strings': singleString,
            'guitar.frets': wholeNeck,
          },
        },
      ],
    },
    {
      id: 'ag-1.1a',
      title: '1.1a Single string, all keys',
      summary: 'As 1.1, with any mode of the major scale in any key.',
      formats: [singleStringAllKeys],
    },
    {
      id: 'ag-1.2',
      title: '1.2 Two adjacent strings, modes of C',
      summary:
        'Find small fingerings for each mode of C major on a pair of neighbouring strings, and move them along the neck.',
      formats: [
        {
          pools: {
            'harmony.what': modesOfC,
            'guitar.strings': neighbourPairs,
            'guitar.frets': wholeNeck,
          },
        },
      ],
    },
    {
      id: 'ag-1.2a',
      title: '1.2a Two adjacent strings, all keys',
      summary: 'As 1.2, with any mode of the major scale in any key.',
      formats: [pairsAllKeys],
    },
    {
      id: 'ag-1.3',
      title: '1.3 Two strings as two voices',
      summary:
        'Treat two strings as two voices: hold or repeat a note on one while the other moves through the scale.',
      formats: [
        {
          pools: {
            'harmony.what': majorModes,
            'harmony.key': allKeys,
            'guitar.strings': anyTwo,
            'guitar.frets': wholeNeck,
          },
        },
      ],
    },
    {
      id: 'ag-1.4',
      title: '1.4 The open position',
      summary:
        'Play the mode across all six strings in the open position, using open strings wherever the scale allows.',
      formats: [
        {
          pools: {
            'harmony.what': majorModes,
            'harmony.key': allKeys,
            'guitar.strings': allSix,
            'guitar.frets': openPosition,
          },
        },
      ],
    },
    {
      id: 'ag-1.5',
      title: '1.5 Position playing',
      summary: 'Stay inside one 5-fret position across all six strings.',
      formats: [position],
    },
    {
      id: 'ag-1.6',
      title: '1.6 Combination playing',
      summary:
        'Start in the dealt format (one string, two strings or one position), then move freely between them.',
      formats: [singleStringAllKeys, pairsAllKeys, position],
    },
  ],
};
