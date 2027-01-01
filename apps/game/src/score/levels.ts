/**
 * The sections, easiest first. Practice music is written afresh each time; the songs are
 * for the bosses. Tunes are our own, or old enough to belong to everyone (Beethoven,
 * Petzold, Grieg and the traditional Greensleeves), simplified.
 */
import type { ThemeName } from '../gfx/world';
import { parseScore, type Score, type ScoreText } from './notation';

/** A boss's song: parts of eight bars, with their chords. Two parts are played A B A. */
export interface Song {
  readonly name: string;
  readonly parts: readonly (readonly [music: string, chords: string])[];
}
export interface Level extends Omit<ScoreText, 'music'> {
  readonly id: string;
  readonly place: string;
  readonly theme: ThemeName;
  /** what's new, in a few words */
  readonly teaches: string;
  /** new notes to show before playing */
  readonly fresh: readonly string[];
  /** what practice is made from: notes or chords, low to high, and bars of rhythm */
  readonly pool: readonly string[];
  readonly rhythms: readonly string[];
  readonly home: string;
  /** one for each boss */
  readonly songs: readonly [Song, Song, Song];
}

const EASY = ['q q h', 'h q q', 'q q q q', 'h h', 'q q q rq'];
const EIGHTHS = ['e e q q q', 'q e e q q', 'e e q e e q', 'q q h', 'q q q q', 'e e e e h'];
const DOTTED = ['q. e h', 'q. e q q', 'q q q q', 'q e e q q', 'e e e e q q'];

export const LEVELS: readonly Level[] = [
  {
    id: 'meadow',
    place: 'Firefly Meadow',
    theme: 'meadow',
    teaches: 'Three open strings',
    fresh: ['G4', 'B4', 'E5'],
    meter: '4/4',
    sharps: 0,
    tempo: 63,
    chords: 'G G Em G Em Em Em G',
    pool: ['G4', 'B4', 'E5'],
    rhythms: EASY,
    home: 'G4',
    songs: [
      {
        name: 'First lights',
        parts: [
          [
            `G4q G4q G4h | B4q B4q B4h | E5q E5q E5h | B4q G4q B4h | E5q B4q G4q rq | G4q B4q E5q rq | E5q E5q B4q B4q | G4w`,
            'G G Em G Em Em Em G',
          ],
          [
            `B4h E5h | B4q B4q G4h | E5h B4h | G4q B4q E5h | E5q E5q B4h | G4q G4q B4h | E5q B4q G4q B4q | E5h rh`,
            'Em G Em Em Em G Em Em',
          ],
        ],
      },
      {
        name: 'Night watch',
        parts: [
          [
            `E5h B4h | E5q B4q G4h | B4q B4q E5q B4q | G4h. rq | E5h B4h | E5q B4q G4q G4q | B4q E5q B4q G4q | E5w`,
            'Em Em G G Em Em G Em',
          ],
          [
            `G4q B4q G4q B4q | E5h E5h | G4q B4q G4q B4q | E5w | B4q rq B4q rq | E5q rq E5q rq | G4q G4q B4q B4q | E5h B4h`,
            'G Em G Em G Em G Em',
          ],
        ],
      },
      {
        name: 'Jar of stars',
        parts: [
          [
            `G4q B4q E5q B4q | G4h G4h | G4q B4q E5q E5q | B4w | E5q E5q B4q G4q | B4h E5h | B4q B4q G4q G4q | G4w`,
            'G G Em G Em Em G G',
          ],
          [
            `E5q rq B4q rq | G4q G4q G4h | E5q rq B4q rq | B4q B4q B4h | G4h B4h | E5h B4h | G4q E5q B4q E5q | B4w`,
            'Em G Em G G Em Em G',
          ],
        ],
      },
    ],
  },
  {
    id: 'beach',
    place: 'Shell Beach',
    theme: 'beach',
    teaches: 'The thin string',
    fresh: ['E5', 'F5', 'G5'],
    meter: '4/4',
    sharps: 0,
    tempo: 66,
    chords: 'C C C F G C G C',
    pool: ['G4', 'B4', 'E5', 'F5', 'G5'],
    rhythms: EASY,
    home: 'E5',
    songs: [
      {
        name: 'Low tide',
        parts: [
          [
            `E5q F5q G5h | G5q F5q E5h | E5q G5q F5q E5q | F5h F5h | G5q G5q F5q F5q | E5q F5q G5h | G5q E5q F5q B4q | E5w`,
            'C C C F G C G C',
          ],
          [
            `G5h E5h | F5q E5q F5h | E5q B4q E5q F5q | G5w | F5q F5q G5q F5q | E5h B4h | G4q B4q E5q F5q | G5h. rq`,
            'C F Em C F Em G G',
          ],
        ],
      },
      {
        name: 'Crab walk',
        parts: [
          [
            `E5q G5q E5q G5q | F5q F5q F5h | E5q G5q E5q G5q | F5h rh | G5q F5q E5q F5q | G5h B4h | F5q E5q F5q B4q | E5w`,
            'C F C F C G G C',
          ],
          [
            `B4q E5q B4q E5q | F5q G5q F5h | B4q E5q B4q E5q | G5w | G5q rq F5q rq | E5q rq B4q rq | G4q B4q E5q G5q | F5h. rq`,
            'Em F Em C C Em Em G',
          ],
        ],
      },
      {
        name: 'Paper boat',
        parts: [
          [
            `G5h F5q E5q | F5h E5h | G5q F5q E5q F5q | E5w | E5h F5q G5q | G5h F5h | B4q E5q F5q B4q | E5w`,
            'C F C C C F G C',
          ],
          [
            `F5h F5h | G5q E5q E5h | F5h F5h | G5w | E5q B4q G4q B4q | E5q F5q G5h | F5q F5q E5q F5q | G5h. rq`,
            'F C F C Em C F G',
          ],
        ],
      },
    ],
  },
  {
    id: 'cave',
    place: 'Mushroom Cave',
    theme: 'cave',
    teaches: 'Strings 2 and 3, and eighth notes',
    fresh: ['A4', 'B4', 'C5', 'D5'],
    meter: '4/4',
    sharps: 0,
    tempo: 69,
    chords: 'C C G Am C Dm G C',
    pool: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: EIGHTHS,
    home: 'C5',
    songs: [
      {
        name: 'Drip, drip',
        parts: [
          [
            `C5q D5q E5h | E5q D5q C5h | B4q C5q D5q B4q | C5h A4h | C5e D5e E5q E5e D5e C5q | D5e E5e F5q D5h | G5q E5e D5e C5q B4q | C5w`,
            'C C G Am C Dm G C',
          ],
          [
            `A4q C5q E5h | D5e C5e B4q G4h | A4q C5q E5q G5q | F5e E5e D5q D5h | E5q E5e D5e C5q A4q | D5q D5e C5e B4q G4q | A4e B4e C5q D5q E5q | D5h. rq`,
            'Am G Am Dm Am G Am G',
          ],
        ],
      },
      {
        name: 'Echoes',
        parts: [
          [
            `C5e C5e G4q C5e C5e G4q | D5q E5q D5h | C5e C5e G4q C5e C5e G4q | B4q A4q G4h | E5e E5e C5q E5e E5e C5q | F5q E5q D5h | G5q E5e D5e C5q B4q | C5w`,
            'C G C G C G C/G C',
          ],
          [
            `A4q A4e B4e C5h | G4q G4e A4e B4h | A4q A4e B4e C5q E5q | D5w | F5q F5e E5e D5h | E5q E5e D5e C5h | D5e E5e D5e C5e B4q A4q | G4h. rq`,
            'Am G Am G Dm C G G',
          ],
        ],
      },
      {
        name: 'Toadstool march',
        parts: [
          [
            `G4q C5q C5e D5e E5q | D5q B4q G4h | G4q C5q C5e D5e E5q | D5w | E5q F5e E5e D5q C5q | A4q C5q B4q A4q | G4e A4e B4q D5q B4q | C5w`,
            'C G C G C Am G C',
          ],
          [
            `E5e F5e G5q E5q C5q | D5e E5e F5q D5h | C5e D5e E5q C5q A4q | B4h G4h | A4e B4e C5q A4h | B4e C5e D5q B4h | C5q E5q D5q C5q | D5h. rq`,
            'C Dm Am G Am G C G',
          ],
        ],
      },
    ],
  },
  {
    id: 'festival',
    place: 'Festival Square',
    theme: 'festival',
    teaches: 'Dotted notes: long, then short',
    fresh: ['G4', 'C5', 'D5', 'E5'],
    meter: '4/4',
    sharps: 0,
    tempo: 80,
    chords: 'C G C G C G C C',
    pool: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: DOTTED,
    home: 'C5',
    songs: [
      {
        name: 'Ode to Joy (Beethoven)',
        parts: [
          [
            `E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | E5q. D5e D5h | E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | D5q. C5e C5h`,
            'C G C G C G C C',
          ],
          [
            `D5q D5q E5q C5q | D5q E5e F5e E5q C5q | D5q E5e F5e E5q D5q | C5q D5q G4h | E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | D5q. C5e C5h`,
            'G G G G C G C C',
          ],
        ],
      },
      {
        name: 'Lantern parade',
        parts: [
          [
            `C5q. D5e E5q C5q | G5h E5h | F5q. E5e D5q B4q | C5h G4h | C5q. D5e E5q C5q | G5q. F5e E5h | D5q E5e D5e C5q B4q | C5w`,
            'C C G C C C G C',
          ],
          [
            `A4q. B4e C5q A4q | E5h C5h | D5q. C5e B4q G4q | A4h. rq | F5q. E5e D5q F5q | E5q. D5e C5q E5q | D5q D5q C5q B4q | D5h G4h`,
            'Am Am G Am Dm C G G',
          ],
        ],
      },
      {
        name: 'Last dance',
        parts: [
          [
            `E5q. D5e C5h | A4q C5q E5h | D5q. C5e B4h | G4q B4q D5h | E5q. D5e C5h | F5q E5q D5q C5q | B4q. C5e D5q B4q | C5w`,
            'Am Am G G Am Dm G C',
          ],
          [
            `G5q. F5e E5q E5q | F5q. E5e D5h | E5q. D5e C5q C5q | D5q. C5e B4h | G5q. F5e E5q C5q | A4q C5q F5h | E5q E5e D5e C5q A4q | B4h. rq`,
            'C Dm C G C F C G',
          ],
        ],
      },
    ],
  },
  {
    id: 'wood',
    place: 'Hollow Wood',
    theme: 'wood',
    teaches: 'String 4, below the staff',
    fresh: ['D4', 'E4', 'F4'],
    meter: '4/4',
    sharps: 0,
    tempo: 76,
    chords: 'Dm Dm C Dm Dm C Am Dm',
    pool: ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'],
    rhythms: [...EIGHTHS, 'h. rq'],
    home: 'D4',
    songs: [
      {
        name: 'Who goes there?',
        parts: [
          [
            `D4q E4q F4h | A4q G4q F4h | E4q F4q G4q E4q | D4h A4h | D5q C5q A4q F4q | G4e A4e G4e F4e E4h | F4q D4q E4q E4q | D4h. rq`,
            'Dm Dm C Dm Dm C Am Dm',
          ],
          [
            `A4q A4q C5h | G4q G4q B4h | F4e G4e A4q F4q D4q | E4h. rq | D4q F4q A4q D5q | C5q A4q G4h | F4e E4e D4q E4q F4q | E4w`,
            'Am G Dm C Dm C Dm Am',
          ],
        ],
      },
      {
        name: 'Owl light',
        parts: [
          [
            `D4h A4h | G4q F4q E4h | D4q E4q F4q G4q | A4w | D5h A4h | C5q A4q G4h | F4e G4e F4e E4e D4q E4q | D4h. rq`,
            'Dm C Dm Am Dm C Dm Dm',
          ],
          [
            `F4e F4e F4q A4q F4q | G4e G4e G4q B4h | E4e E4e E4q G4q E4q | F4h D4h | A4q B4q C5q A4q | D5e C5e B4e A4e G4h | F4q A4q G4q E4q | A4h. rq`,
            'F G C Dm Am G Dm Am',
          ],
        ],
      },
      {
        name: 'Old roots',
        parts: [
          [
            `D4e D4e F4q D4e D4e F4q | G4q F4q E4h | D4e D4e F4q D4e D4e F4q | A4q G4q A4h | C5q A4q G4q F4q | G4e F4e E4q C5h | F4e G4e F4e E4e D4q E4q | D4w`,
            'Dm C Dm Am F C Dm Dm',
          ],
          [
            `A4h F4h | G4h E4h | A4q B4q C5q B4q | A4w | D5h B4h | C5h A4h | G4q F4q E4q F4q | E4h. rq`,
            'F C Am Am G F C Am',
          ],
        ],
      },
    ],
  },
  {
    id: 'mine',
    place: 'Crystal Mine',
    theme: 'mine',
    teaches: 'String 5: ledger lines',
    fresh: ['A3', 'B3', 'C4'],
    meter: '4/4',
    sharps: 0,
    tempo: 80,
    chords: 'Am Am Am G Am Am G Am',
    pool: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
    rhythms: [...EIGHTHS, ...DOTTED],
    home: 'A3',
    songs: [
      {
        name: 'Pick and shovel',
        parts: [
          [
            `A3q B3q C4q D4q | E4h C4h | A3e B3e C4e D4e E4q E4q | D4q B3q C4h | A4q. G4e E4q D4q | C4e D4e E4e C4e A3h | B3q C4q D4q B3q | A3w`,
            'Am Am Am G Am Am G Am',
          ],
          [
            `E4q. E4e G4q E4q | D4q. D4e F4q D4q | C4q. C4e E4q C4q | B3w | A4q G4q F4q E4q | D4e E4e F4e E4e D4h | C4q E4q D4q B3q | E4h. rq`,
            'C Dm Am G Am Dm C/G Em',
          ],
        ],
      },
      {
        name: 'Lamp oil',
        parts: [
          [
            `A3q. B3e C4q A3q | B3q. C4e D4q B3q | C4q. D4e E4q C4q | D4h B3h | A3q. B3e C4q E4q | G4q. E4e D4h | C4e B3e C4e D4e B3h | A3w`,
            'Am G Am G Am G C/G Am',
          ],
          [
            `F4q F4e E4e D4h | E4q E4e D4e C4h | D4q D4e C4e B3h | C4h A3h | F4q F4e E4e D4q F4q | E4q E4e D4e C4q E4q | D4q. C4e B3q D4q | E4w`,
            'Dm C G Am Dm C G Em',
          ],
        ],
      },
      {
        name: 'Cart song',
        parts: [
          [
            `E4e E4e D4q C4e C4e B3q | A3h E4h | E4e E4e D4q C4e C4e B3q | A3w | C4q C4q D4q E4q | F4q. E4e D4h | E4e D4e C4q B3q C4q | A3w`,
            'Am Am Am Am C Dm Am Am',
          ],
          [
            `G4q E4q G4q E4q | F4q D4q F4h | E4q C4q E4q C4q | D4q B3q D4h | C4e D4e E4q A4h | G4e F4e E4q D4h | C4q. D4e C4q B3q | E4h. rq`,
            'C Dm C G Am C Am Em',
          ],
        ],
      },
    ],
  },
  {
    id: 'deep',
    place: 'Sunken City',
    theme: 'deep',
    teaches: 'String 6: three ledger lines',
    fresh: ['E3', 'F3', 'G3'],
    meter: '4/4',
    sharps: 0,
    tempo: 84,
    chords: 'Em C Am Em Am F Em Em',
    pool: ['E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4'],
    rhythms: [...EIGHTHS, ...DOTTED],
    home: 'E3',
    songs: [
      {
        name: 'The long way down',
        parts: [
          [
            `E3q G3q A3h | E3q F3q G3h | A3e G3e E3q G3q A3q | B3h G3h | C4q B3q A3q G3q | F3e G3e A3e F3e G3h | E4q B3q G3q F3q | E3w`,
            'Em C Am Em Am F Em Em',
          ],
          [
            `G3q B3q D4h | C4q B3q A3h | G3q A3q B3q G3q | A3w | E4q D4q C4q B3q | A3e B3e C4e A3e B3h | G3q. F3e E3q G3q | B3h. rq`,
            'G Am G Am C Am/G Em G',
          ],
        ],
      },
      {
        name: 'Drowned bell',
        parts: [
          [
            `E3h B3h | E3q G3q B3h | C4h B3q A3q | G3w | E3h B3h | D4q C4q B3q A3q | G3q. A3e F3q G3q | E3w`,
            'Em Em Am G Em G F Em',
          ],
          [
            `C4q. C4e B3q A3q | B3q. B3e A3q G3q | A3q. A3e G3q F3q | G3h E3h | C4q. D4e E4q C4q | B3q. C4e D4q B3q | A3e G3e A3e B3e C4q A3q | B3h. rq`,
            'Am G F Em C G Am G',
          ],
        ],
      },
      {
        name: 'Pearl divers',
        parts: [
          [
            `E3e F3e G3q E3e F3e G3q | A3q G3q F3h | E3e F3e G3q A3q B3q | C4h G3h | E4q. D4e C4q A3q | B3q. A3e G3q E3q | F3q A3q G3q F3q | E3w`,
            'Em F Em C Am Em F Em',
          ],
          [
            `A3q C4q E4h | G3q B3q D4h | F3q A3q C4h | E3q G3q B3h | A3e B3e C4q E4q C4q | G3e A3e B3q D4q B3q | F3e G3e A3q C4q A3q | B3w`,
            'Am G F Em Am G F Em',
          ],
        ],
      },
    ],
  },
  {
    id: 'castle',
    place: 'Castle Ballroom',
    theme: 'castle',
    teaches: 'Three beats, and F sharp in the key',
    fresh: ['F#4', 'F#5'],
    meter: '3/4',
    sharps: 1,
    tempo: 92,
    chords: 'G G C G Am G D G',
    pool: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
    rhythms: ['q e e e e', 'q q q', 'h q', 'e e e e q', 'h.', 'q. e q'],
    home: 'G4',
    songs: [
      {
        name: 'Minuet in G (Petzold)',
        parts: [
          [
            `D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4h.`,
            'G G C G Am G D D',
          ],
          [
            `B4q. C5e D5q | G4q B4q D5q | C5q. B4e A4q | F#4h. | E5q. D5e C5q | B4q D5q G5q | F#5e E5e D5q C5q | D5h.`,
            'G G Am D C G D D',
          ],
          [
            `D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | A4q B4e A4e G4e F#4e | G4h.`,
            'G G C G Am G D G',
          ],
        ],
      },
      {
        name: 'Candle waltz',
        parts: [
          [
            `G4q B4q D5q | D5h C5q | A4q C5q E5q | E5h D5q | G5q F#5q E5q | D5h B4q | C5e B4e A4q F#4q | G4h.`,
            'G Am Am G Em G D G',
          ],
          [
            `E5h F#5q | G5h. | D5h E5q | B4h. | C5e D5e E5q C5q | B4e C5e D5q B4q | A4q B4q C5q | D5h.`,
            'C Em G G Am G Am D',
          ],
        ],
      },
      {
        name: 'The clockmaker',
        parts: [
          [
            `G4e A4e B4q G4q | F#4e G4e A4q F#4q | E4e F#4e G4q E4q | D4h. | G4e A4e B4q D5q | C5q. B4e A4q | B4e A4e G4q F#4q | G4h.`,
            'G D Em D G Am D G',
          ],
          [
            `D5e D5e D5q B4q | E5e E5e E5q C5q | D5e D5e D5q B4q | A4h. | B4e B4e B4q G4q | C5e C5e C5q A4q | F#4q G4q A4q | D5h.`,
            'G C G D G Am D D',
          ],
        ],
      },
    ],
  },
  {
    id: 'goblin',
    place: 'Goblin Mountain',
    theme: 'goblin',
    teaches: 'Sharps and flats along the way',
    fresh: ['Bb3', 'D#4'],
    meter: '4/4',
    sharps: 0,
    tempo: 84,
    chords: 'Am B/Bb Am C Am B/Bb Am C/Am',
    pool: ['G3', 'A3', 'Bb3', 'B3', 'C4', 'D4', 'D#4', 'E4', 'F4', 'G4', 'A4'],
    rhythms: ['e e e e e e q', 'e e q e e q', 'e e e e h', 'q e e q q'],
    home: 'A3',
    songs: [
      {
        name: 'Mountain King (after Grieg)',
        parts: [
          [
            `A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q | A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e E4e G4h | A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q | A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e B3e A3h`,
            'Am B/Bb Am C Am B/Bb Am C/Am',
          ],
          [
            `C4e D4e E4e F4e G4e E4e G4q | F4e D4e F4q E4e C4e E4q | C4e D4e E4e F4e G4e E4e G4q | A4e G4e F4e E4e D4h | E4e E4e D#4q E4e E4e D#4q | D4e D4e C4q D4e D4e Bb3q | A3e C4e E4e C4e D4e B3e G3q | E4h. rq`,
            'C Dm/C C F/G Am Bb Am/G E',
          ],
        ],
      },
      {
        name: 'Stone soup',
        parts: [
          [
            `A3q A3e C4e E4q D#4q | E4h A3h | A3q A3e C4e E4q F4q | E4h. rq | D4q D4e E4e F4q E4q | D#4q E4q C4h | B3q. C4e B3q Bb3q | A3w`,
            'Am Am Am Am Dm Am E Am',
          ],
          [
            `G4e F4e E4e D4e E4q C4q | F4e E4e D4e C4e D4q Bb3q | G4e F4e E4e D4e E4q C4q | D4e C4e B3e A3e B3h | C4q C4q D#4q D#4q | E4q E4q A4h | G4q F4q D#4q D4q | E4h. rq`,
            'C Bb C G Am/B Am Dm E',
          ],
        ],
      },
      {
        name: 'Tiptoe',
        parts: [
          [
            `A3e Bb3e A3q C4e B3e C4q | E4q D#4q E4h | A3e Bb3e A3q C4e B3e C4q | D4q D#4q E4h | G4e E4e F4e D4e E4q C4q | D4e Bb3e C4e A3e Bb3h | A3e B3e C4e D4e E4q B3q | A3w`,
            'Am Am Am Am C Bb Am/E Am',
          ],
          [
            `F4q. E4e D4q D4q | E4q. D#4e E4h | F4q. E4e D4q Bb3q | A3h. rq | G4e G4e F4e F4e E4q E4q | F4e F4e E4e E4e D4q D4q | E4e D#4e E4e D#4e E4q C4q | B3h. rq`,
            'Dm Am Bb Am C Dm Am E',
          ],
        ],
      },
    ],
  },
  {
    id: 'frost',
    place: 'Frost Village',
    theme: 'frost',
    teaches: 'Six eighths: two big beats of three',
    fresh: ['G#4', 'F#4', 'F#5'],
    meter: '6/8',
    sharps: 0,
    tempo: 50,
    chords: 'Am G Am E Am G Am/E Am',
    pool: ['E4', 'G#4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: ['q e e e e', 'q. e e e', 'e e e e e e', 'q e q e', 'q. q.'],
    home: 'A4',
    songs: [
      {
        name: 'Greensleeves',
        parts: [
          [
            `C5q D5e E5e F5e E5e | D5q B4e G4e A4e B4e | C5q A4e A4e G#4e A4e | B4q G#4e E4q A4e | C5q D5e E5e F5e E5e | D5q B4e G4e A4e B4e | C5e B4e A4e G#4e F#4e G#4e | A4q. A4q.`,
            'Am G Am E Am G Am/E Am',
          ],
          [
            `G5q. G5e F#5e E5e | D5q B4e G4e A4e B4e | C5q A4e A4e G#4e A4e | B4q G#4e E4q. | G5q. G5e F#5e E5e | D5q B4e G4e A4e B4e | C5e B4e A4e G#4e F#4e G#4e | A4h.`,
            'C G Am E C G Am/E Am',
          ],
        ],
      },
      {
        name: 'Sledge bells',
        parts: [
          [
            `A4e B4e C5e E5q C5e | D5e C5e B4e A4q. | A4e B4e C5e E5q F5e | E5q. B4q. | C5e D5e E5e G5q E5e | F5e E5e D5e C5q A4e | B4e C5e B4e G#4q E4e | A4h.`,
            'Am G/Am Am E C F/Am E Am',
          ],
          [
            `G5q G5e E5q E5e | F5q F5e D5q D5e | E5q E5e C5q C5e | D5e C5e B4e G#4q. | A4q A4e C5q C5e | B4q B4e D5q D5e | C5e D5e E5e D5e C5e B4e | E5q. E4q.`,
            'C Dm Am E Am G Am E',
          ],
        ],
      },
      {
        name: 'Thin ice',
        parts: [
          [
            `E5q. C5q D5e | E5q A4e A4q. | F5q. D5q E5e | F5q B4e B4q. | E5q D5e C5q B4e | A4q B4e C5q D5e | E5e D5e C5e B4q G#4e | A4h.`,
            'Am Am Dm G C Am Am/E Am',
          ],
          [
            `C5e C5e C5e D5q E5e | G5q. E5q. | C5e C5e C5e D5q F5e | E5h. | D5e E5e F5e D5q B4e | C5e D5e E5e C5q A4e | B4e C5e D5e B4q G#4e | E5q. B4q.`,
            'C C F Am G Am E E',
          ],
        ],
      },
    ],
  },
  {
    id: 'neon',
    place: 'Neon City',
    theme: 'neon',
    teaches: 'Off the beat, with ties and B flat',
    fresh: ['Bb4', 'F4', 'C4'],
    meter: '4/4',
    sharps: -1,
    tempo: 92,
    chords: 'F F Bb F Dm C C F',
    pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'],
    rhythms: ['q. e~ q q', 'e e rq e e~ q', 'e e q e e~ q', 'e e e e~ h', 'q. e q rq'],
    home: 'F4',
    songs: [
      {
        name: 'Rooftop shortcut',
        parts: [
          [
            `F4q. A4e~ A4q C5q | D5e C5e rq A4e G4e~ G4q | Bb4q. A4e~ A4q G4q | F4h rq C4q | F4e F4e A4q C5e D5e~ D5q | E5e D5e C5e Bb4e~ Bb4h | A4q. G4e~ G4e F4e G4q | F4h. rq`,
            'F F Bb F Dm C C F',
          ],
          [
            `D5q. C5e~ C5q A4q | Bb4e A4e rq G4h | C5q. Bb4e~ Bb4q G4q | A4h rq F4q | D5e D5e C5q A4e F4e~ F4q | G4e A4e Bb4q A4e G4e~ G4q | F4q. A4e~ A4q C5q | G4h. rq`,
            'Dm Gm C F Dm Gm F C',
          ],
        ],
      },
      {
        name: 'Night bus',
        parts: [
          [
            `C5e C5e rq A4e C5e~ C5q | D5q. C5e~ C5h | Bb4e Bb4e rq G4e Bb4e~ Bb4q | A4h. rq | F4e A4e C5q E5e D5e~ D5q | C5q. Bb4e~ Bb4q G4q | A4e G4e F4q G4e E4e~ E4q | F4w`,
            'F F Gm F Dm Gm C F',
          ],
          [
            `Bb4q. D5e~ D5q Bb4q | A4q. C5e~ C5q A4q | G4q. Bb4e~ Bb4q G4q | F4e G4e A4q C5h | D5e F5e rq D5e C5e~ C5q | Bb4e D5e rq Bb4e A4e~ A4q | G4e A4e Bb4e D5e~ D5h | C5h. rq`,
            'Bb F Gm F Bb Gm Gm C',
          ],
        ],
      },
      {
        name: 'Rain on chrome',
        parts: [
          [
            `F5q. E5e~ E5q C5q | D5h rq A4q | Bb4q. A4e~ A4q F4q | G4h rq C4q | F4e G4e A4q C5e F5e~ F5q | E5e D5e rq C5e A4e~ A4q | Bb4e A4e G4q E4e F4e~ F4q | F4h. rq`,
            'F Dm Bb C F Dm C F',
          ],
          [
            `A4e A4e rq C5e A4e~ A4q | G4e G4e rq Bb4e G4e~ G4q | F4e F4e rq A4e F4e~ F4q | E4h. rq | D5q. C5e~ C5q Bb4q | C5q. Bb4e~ Bb4q A4q | Bb4q. A4e~ A4q G4q | C5h. rq`,
            'F Gm F C Bb F Gm C',
          ],
        ],
      },
    ],
  },
  {
    id: 'star',
    place: 'Star Fortress',
    theme: 'star',
    teaches: 'Two notes together, and high A',
    fresh: ['A5', 'D#5'],
    meter: '4/4',
    sharps: 1,
    tempo: 88,
    chords: 'Em G Em B Em Am B Em',
    pool: [
      'E4+G4',
      'F#4+A4',
      'G4+B4',
      'A4+C5',
      'D5',
      'B4+E5',
      'C5+E5',
      'D5+F#5',
      'E5',
      'F#5',
      'D5+G5',
      'G5',
      'A5',
    ],
    rhythms: ['q q h', 'q q q q', 'e e e e q q', 'h h', 'q. e h'],
    home: 'E4+G4',
    songs: [
      {
        name: 'Two at a time',
        parts: [
          [
            `E4+G4q G4+B4q B4+E5h | C5+E5q D5+F#5q D5+G5h | A5q G5q F#5q E5q | D#5+F#5h B4+F#5h | E5e F#5e G5e A5e G5q E5q | C5+E5q C5+E5q A4+C5h | B4+F#5q A5q F#5q D#5q | E4+B4+E5w`,
            'Em G Em B Em Am B Em',
          ],
          [
            `G4+B4q G4+B4q A4+C5h | G4+B4q E4+G4q F#4+A4h | G4+B4q B4+E5q D5+G5q D5+F#5q | B4+E5w | A5q. G5e F#5q D5q | G5q. F#5e E5q C5q | A4+C5q G4+B4q F#4+A4q E4+G4q | F#4+A4h B4+F#5h`,
            'G/Am Em/D G Em D C Am B',
          ],
        ],
      },
      {
        name: 'Zero gravity',
        parts: [
          [
            `B4+E5h D5+G5h | D5+F#5q E5q D5h | C5+E5h A4+C5h | B4+F#5h D#5h | E5e G5e A5e G5e F#5q E5q | D5+G5q D5+F#5q E5h | A4+C5q A4+C5q B4q D#5q | B4+E5w`,
            'Em D C B Em G Am/B Em',
          ],
          [
            `A5q A5e G5e F#5h | G5q G5e F#5e E5h | F#5q F#5e E5e D5h | G4+B4h B4+E5h | C5+E5q D5q C5+E5q D5q | G4+B4q A4q G4+B4q A4q | F#4+A4q G4+B4q A4+C5q D5+F#5q | B4+F#5h. rq`,
            'D Em D Em C G D B',
          ],
        ],
      },
      {
        name: 'The way home',
        parts: [
          [
            `E4+G4q. F#4e G4+B4h | A4+C5q. B4e D5+F#5h | D5+G5q F#5q E5q B4q | C5+E5h A4+C5h | G4+B4q. A4e B4+E5h | A5q G5e F#5e E5q F#5q | D5+G5q C5+E5q A4+C5q F#4+A4q | E4+G4w`,
            'Em Am/D G C Em D G/D Em',
          ],
          [
            `D5e E5e F#5q D5+F#5h | E5e F#5e G5q D5+G5h | F#5e G5e A5q F#5q D5q | B4+E5w | C5+E5q C5+E5e D5e C5h | G4+B4q G4+B4e A4e B4h | A4+C5q B4q A4q F#4q | B4+F#5h. rq`,
            'D G D Em C G Am B',
          ],
        ],
      },
    ],
  },
];

export function songPage(level: Level, boss: number): Score {
  const { parts } = level.songs[boss]!;
  const form = parts.length === 2 ? [...parts, parts[0]!] : parts;
  return parseScore({
    ...level,
    music: form.map(([music]) => music).join(' | '),
    chords: form.map(([, chords]) => chords).join(' '),
  });
}
