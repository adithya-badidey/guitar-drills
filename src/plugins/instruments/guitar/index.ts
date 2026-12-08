/**
 * The guitar add-on (D-4): its own parts (strings and frets) and its own
 * module (the fretboard). A small copy of the whole pattern (Section 5.3).
 */
import type { Instrument } from '../../../core/plugin';
import Fretboard from './Fretboard.svelte';
import {
  adjacentFours,
  adjacentPairs,
  adjacentTriples,
  allSix,
  anyPairs,
  describeFrets,
  describeStrings,
  openPosition,
  positions,
  singleStrings,
  WHOLE_NECK,
  type FretRange,
  type StringSet,
} from './neck';

export * from './neck';

const unique = <T>(list: T[]): T[] => [
  ...new Map(list.map((x) => [JSON.stringify(x), x])).values(),
];

export const guitar: Instrument = {
  kind: 'instrument',
  id: 'guitar',
  title: 'Guitar',
  parts: [
    {
      path: 'guitar.strings',
      label: 'Strings',
      defaultPool: { options: [allSix], order: 'random' },
      options: unique([
        ...singleStrings,
        ...anyPairs,
        ...adjacentTriples,
        ...adjacentFours,
        allSix,
      ]),
      describe: (v) => describeStrings(v as StringSet),
    },
    {
      path: 'guitar.frets',
      label: 'Frets',
      defaultPool: { options: [WHOLE_NECK], order: 'random' },
      options: [WHOLE_NECK, openPosition, ...positions],
      describe: (v) => describeFrets(v as FretRange),
    },
  ],
  controls: [],
  modules: [{ kind: 'module', id: 'fretboard', title: 'Fretboard', panel: Fretboard }],
};

export { adjacentPairs, anyPairs, singleStrings, allSix, positions, openPosition, WHOLE_NECK };
