/**
 * The Advancing Guitarist (Mick Goodrick), chapter 1, lessons 1.1 to 1.6, with
 * our own all-keys variants 1.1a and 1.2a. Lesson summaries are in our own
 * words (design Section 3.6).
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { DrillFormat, HarmonyWhat, Lesson, Pool } from '../../../core/model';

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

/**
 * Goodrick's lessons run over simple modal vamps with a groove: the mode's
 * chord and one that holds its colour note, with bass and drums, over a drone
 * on the mode's root, in a few straight feels at an easy tempo.
 */
const VAMP: DrillFormat['pools'] = {
  backing: pool(['chords and drone']),
  'harmony.progression': pool(['modal']),
  'rhythm.genre': pool(['rock', 'funk', 'half-time', 'bossa nova']),
  'rhythm.tempo': { options: { min: 70, max: 100 }, order: 'random' },
};
const withVamp = (lesson: Lesson): Lesson => ({
  ...lesson,
  formats: lesson.formats.map((f) => ({ ...f, pools: { ...VAMP, ...f.pools } })),
});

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
  lessons: (
    [
      {
        id: 'ag-1.1',
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          { kind: 'listen', label: 'Miles Davis – So What' },
          {
            kind: 'watch',
            label: 'Single-string modes, Goodrick style',
            query: 'Mick Goodrick unitar single string scales guitar lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          "Pick the dealt string and find the mode's root on it.",
          'Play the mode up the string to the 12th fret and back, one note per beat.',
          "Say each note's name, or its degree, as you play it.",
          "When that's easy, play it in 8ths, then skip notes (every other note, then in 3rds).",
        ],
        focus: [
          "Hearing how the same seven notes sound different over a new root: that's the mode.",
          'Seeing the scale as distances along one string, not as box shapes.',
          'Keeping your eyes on the fretboard rather than on the screen.',
        ],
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
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          { kind: 'listen', label: 'Joe Satriani – Flying in a Blue Dream' },
          {
            kind: 'watch',
            label: 'Modes on one string',
            query: 'guitar modes on one string lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          "Find the key's root on the dealt string.",
          'Play the mode up and down the string, naming each note.',
          'Then improvise freely on that string alone, landing phrases on the root.',
        ],
        focus: [
          "Knowing every note's name in any key, on one string.",
          "Hearing each mode's character note (Dorian's 6th, Lydian's ♯4, Mixolydian's ♭7) against the vamp.",
        ],
        title: '1.1a Single string, all keys',
        summary: 'As 1.1, with any mode of the major scale in any key.',
        formats: [singleStringAllKeys],
      },
      {
        id: 'ag-1.2',
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          {
            kind: 'watch',
            label: 'Two-string scale fingerings',
            query: 'two string scale fingerings guitar lesson Goodrick',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          "Find the mode's root on the lower of the two strings.",
          'Play the mode using only those two strings, moving up the neck in small groups of 3 or 4 notes.',
          'Slide or shift between groups; find the fingerings that feel natural.',
        ],
        focus: [
          'Small, movable fingerings you can carry anywhere on the neck.',
          'The shape of the gap between the two strings (a 4th, or a 3rd between strings 2 and 3).',
        ],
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
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          {
            kind: 'watch',
            label: 'Scales along two strings in every key',
            query: 'guitar scales on two adjacent strings all keys',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          "Find the key's root on either string.",
          'Play the mode up and down the pair of strings, then improvise on them.',
          'Use slides and shifts to travel the whole neck.',
        ],
        focus: [
          'Moving fluently along the neck rather than across it.',
          "Hearing the mode's colour over the vamp in every key.",
        ],
        title: '1.2a Two adjacent strings, all keys',
        summary: 'As 1.2, with any mode of the major scale in any key.',
        formats: [pairsAllKeys],
      },
      {
        id: 'ag-1.3',
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          {
            kind: 'watch',
            label: 'Two-voice counterpoint on guitar',
            query: 'guitar two voice counterpoint two strings lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          "Choose one string as the 'held' voice: play a note there and keep returning to it.",
          'Move through the scale on the other string while the held note repeats.',
          'Swap: hold on the other string and move the first.',
        ],
        focus: [
          'Hearing two independent voices at once, the start of counterpoint.',
          'The intervals between the voices: which sound sweet (3rds, 6ths), which rub (2nds, 7ths).',
        ],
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
        links: [
          { kind: 'listen', label: 'Joe Pass – Virtuoso' },
          {
            kind: 'watch',
            label: 'Major scale modes in the open position',
            query: 'open position major scale modes guitar lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          'Play the mode across all six strings in the open position (frets 0 to 4).',
          'Use open strings wherever the scale contains them.',
          'Then improvise in the open position, letting open strings ring.',
        ],
        focus: [
          'Where the open strings fit in each key: some keys have many, some none.',
          'Letting notes ring into each other for a fuller sound.',
        ],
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
        links: [
          { kind: 'listen', label: 'Joe Pass – Virtuoso' },
          {
            kind: 'watch',
            label: 'Position playing: the five positions',
            query: 'guitar position playing five positions major scale lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          'Stay inside the dealt 5-fret window on all six strings.',
          'Play the mode from the lowest note in the window to the highest and back.',
          "Improvise without leaving the window, even when it's tempting.",
        ],
        focus: [
          'Knowing every scale note inside one position, without shifting.',
          'Starting and ending phrases on different strings.',
        ],
        title: '1.5 Position playing',
        summary: 'Stay inside one 5-fret position across all six strings.',
        formats: [position],
      },
      {
        id: 'ag-1.6',
        links: [
          { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
          {
            kind: 'watch',
            label: 'Connecting the whole fretboard',
            query: 'Advancing Guitarist Goodrick combination playing lesson',
          },
          {
            kind: 'read',
            label: 'The Advancing Guitarist (Hal Leonard)',
            url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
          },
          {
            kind: 'read',
            label: 'How to work through The Advancing Guitarist',
            url: 'https://learn.jazzguitarlessons.net/blog/the-advancing-guitarist',
          },
        ],
        steps: [
          'Start in the dealt format: one string, two strings or one position.',
          'After a minute, start moving between formats: run up a string into a position, or out of a position onto two strings.',
          'Aim for one continuous line that crosses the whole neck.',
        ],
        focus: [
          'Joining the maps from lessons 1.1 to 1.5 into one fretboard.',
          'Never stopping the line while you change format.',
        ],
        title: '1.6 Combination playing',
        summary:
          'Start in the dealt format (one string, two strings or one position), then move freely between them.',
        formats: [singleStringAllKeys, pairsAllKeys, position],
      },
    ] satisfies Lesson[]
  ).map(withVamp),
};
