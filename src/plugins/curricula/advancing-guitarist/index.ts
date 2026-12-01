/**
 * The Advancing Guitarist (Mick Goodrick), chapter 1. Lesson summaries are in
 * our own words; see the book for the full text (design Section 3.6).
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { HarmonyWhat } from '../../../core/model';

const modesOfC: HarmonyWhat[] = [1, 2, 3, 4, 5, 6, 7].map((mode) => ({
  kind: 'mode',
  parent: 'major',
  parentKey: 'C',
  mode,
}));
const majorModes: HarmonyWhat[] = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
].map((scale) => ({ kind: 'scale', scale }));
const allKeys = { options: [...Array(12).keys()], order: 'random' as const };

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
      formats: [{ pools: { 'harmony.what': { options: modesOfC, order: 'in order' } } }],
    },
    {
      id: 'ag-1.1a',
      title: '1.1a Single string, all keys',
      summary: 'As 1.1, with any mode of the major scale in any key.',
      formats: [
        {
          pools: {
            'harmony.what': { options: majorModes, order: 'random' },
            'harmony.key': allKeys,
          },
        },
      ],
    },
  ],
};
