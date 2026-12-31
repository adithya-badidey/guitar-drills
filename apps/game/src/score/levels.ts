/**
 * The levels, easiest first: one piece each. Tunes are our own, or old enough to belong
 * to everyone (Beethoven, Petzold, Grieg and the traditional Greensleeves), simplified.
 */
import type { ThemeName } from '../gfx/world';
import type { ScoreText } from './notation';

export interface Level extends ScoreText {
  readonly id: string;
  readonly place: string;
  readonly piece: string;
  readonly theme: ThemeName;
  /** what's new, in a few words */
  readonly teaches: string;
  /** new notes to show before playing */
  readonly fresh: readonly string[];
  /** what a fresh page is made from: notes or chords, low to high, and bars of rhythm */
  readonly pool: readonly string[];
  readonly rhythms: readonly string[];
  readonly home: string;
}

const EASY = ['q q h', 'h q q', 'q q q q', 'h h', 'q q q rq'];
const EIGHTHS = ['e e q q q', 'q e e q q', 'e e q e e q', 'q q h', 'q q q q', 'e e e e h'];
const DOTTED = ['q. e h', 'q. e q q', 'q q q q', 'q e e q q', 'e e e e q q'];

export const LEVELS: readonly Level[] = [
  {
    id: 'meadow',
    place: 'Firefly Meadow',
    piece: 'First lights',
    theme: 'meadow',
    teaches: 'Three open strings',
    fresh: ['G4', 'B4', 'E5'],
    meter: '4/4',
    sharps: 0,
    tempo: 63,
    music: `G4q G4q G4h | B4q B4q B4h | E5q E5q E5h | B4q G4q B4h |
      E5q B4q G4q rq | G4q B4q E5q rq | E5q E5q B4q B4q | G4w`,
    chords: 'G G Em G Em Em Em G',
    pool: ['G4', 'B4', 'E5'],
    rhythms: EASY,
    home: 'G4',
  },
  {
    id: 'beach',
    place: 'Shell Beach',
    piece: 'Low tide',
    theme: 'beach',
    teaches: 'The thin string',
    fresh: ['E5', 'F5', 'G5'],
    meter: '4/4',
    sharps: 0,
    tempo: 66,
    music: `E5q F5q G5h | G5q F5q E5h | E5q G5q F5q E5q | F5h F5h |
      G5q G5q F5q F5q | E5q F5q G5h | G5q E5q F5q B4q | E5w`,
    chords: 'C C C F G C G C',
    pool: ['G4', 'B4', 'E5', 'F5', 'G5'],
    rhythms: EASY,
    home: 'E5',
  },
  {
    id: 'cave',
    place: 'Mushroom Cave',
    piece: 'Drip, drip',
    theme: 'cave',
    teaches: 'Strings 2 and 3, and eighth notes',
    fresh: ['A4', 'B4', 'C5', 'D5'],
    meter: '4/4',
    sharps: 0,
    tempo: 69,
    music: `C5q D5q E5h | E5q D5q C5h | B4q C5q D5q B4q | C5h A4h |
      C5e D5e E5q E5e D5e C5q | D5e E5e F5q D5h | G5q E5e D5e C5q B4q | C5w`,
    chords: 'C C G Am C Dm G C',
    pool: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: EIGHTHS,
    home: 'C5',
  },
  {
    id: 'festival',
    place: 'Festival Square',
    piece: 'Ode to Joy (Beethoven)',
    theme: 'festival',
    teaches: 'Dotted notes: long, then short',
    fresh: ['G4', 'C5', 'D5', 'E5'],
    meter: '4/4',
    sharps: 0,
    tempo: 80,
    music: `E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | E5q. D5e D5h |
      E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | D5q. C5e C5h |
      D5q D5q E5q C5q | D5q E5e F5e E5q C5q | D5q E5e F5e E5q D5q | C5q D5q G4h |
      E5q E5q F5q G5q | G5q F5q E5q D5q | C5q C5q D5q E5q | D5q. C5e C5h`,
    chords: 'C G C G C G C C G G G G C G C C',
    pool: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: DOTTED,
    home: 'C5',
  },
  {
    id: 'wood',
    place: 'Hollow Wood',
    piece: 'Who goes there?',
    theme: 'wood',
    teaches: 'String 4, below the staff',
    fresh: ['D4', 'E4', 'F4'],
    meter: '4/4',
    sharps: 0,
    tempo: 76,
    music: `D4q E4q F4h | A4q G4q F4h | E4q F4q G4q E4q | D4h A4h |
      D5q C5q A4q F4q | G4e A4e G4e F4e E4h | F4q D4q E4q E4q | D4h. rq`,
    chords: 'Dm Dm C Dm Dm C Am Dm',
    pool: ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'],
    rhythms: [...EIGHTHS, 'h. rq'],
    home: 'D4',
  },
  {
    id: 'mine',
    place: 'Crystal Mine',
    piece: 'Pick and shovel',
    theme: 'mine',
    teaches: 'String 5: ledger lines',
    fresh: ['A3', 'B3', 'C4'],
    meter: '4/4',
    sharps: 0,
    tempo: 80,
    music: `A3q B3q C4q D4q | E4h C4h | A3e B3e C4e D4e E4q E4q | D4q B3q C4h |
      A4q. G4e E4q D4q | C4e D4e E4e C4e A3h | B3q C4q D4q B3q | A3w`,
    chords: 'Am Am Am G Am Am G Am',
    pool: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
    rhythms: [...EIGHTHS, ...DOTTED],
    home: 'A3',
  },
  {
    id: 'deep',
    place: 'Sunken City',
    piece: 'The long way down',
    theme: 'deep',
    teaches: 'String 6: three ledger lines',
    fresh: ['E3', 'F3', 'G3'],
    meter: '4/4',
    sharps: 0,
    tempo: 84,
    music: `E3q G3q A3h | E3q F3q G3h | A3e G3e E3q G3q A3q | B3h G3h |
      C4q B3q A3q G3q | F3e G3e A3e F3e G3h | E4q B3q G3q F3q | E3w`,
    chords: 'Em C Am Em Am F Em Em',
    pool: ['E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4'],
    rhythms: [...EIGHTHS, ...DOTTED],
    home: 'E3',
  },
  {
    id: 'castle',
    place: 'Castle Ballroom',
    piece: 'Minuet in G (Petzold)',
    theme: 'castle',
    teaches: 'Three beats, and F sharp in the key',
    fresh: ['F#4', 'F#5'],
    meter: '3/4',
    sharps: 1,
    tempo: 92,
    music: `D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q |
      C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4h. |
      D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q |
      C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | A4q B4e A4e G4e F#4e | G4h.`,
    chords: 'G G C G Am G D D G G C G Am G D G',
    pool: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
    rhythms: ['q e e e e', 'q q q', 'h q', 'e e e e q', 'h.', 'q. e q'],
    home: 'G4',
  },
  {
    id: 'goblin',
    place: 'Goblin Mountain',
    piece: 'Mountain King (after Grieg)',
    theme: 'goblin',
    teaches: 'Sharps and flats along the way',
    fresh: ['Bb3', 'D#4'],
    meter: '4/4',
    sharps: 0,
    tempo: 84,
    music: `A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q |
      A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e E4e G4h |
      A3e B3e C4e D4e E4e C4e E4q | D#4e B3e D#4q D4e Bb3e D4q |
      A3e B3e C4e D4e E4e C4e E4e A4e | G4e E4e C4e B3e A3h`,
    chords: 'Am B/Bb Am C Am B/Bb Am C/Am',
    pool: ['G3', 'A3', 'Bb3', 'B3', 'C4', 'D4', 'D#4', 'E4', 'F4', 'G4', 'A4'],
    rhythms: ['e e e e e e q', 'e e q e e q', 'e e e e h', 'q e e q q'],
    home: 'A3',
  },
  {
    id: 'frost',
    place: 'Frost Village',
    piece: 'Greensleeves',
    theme: 'frost',
    teaches: 'Six eighths: two big beats of three',
    fresh: ['G#4', 'F#4', 'F#5'],
    meter: '6/8',
    sharps: 0,
    tempo: 50,
    music: `C5q D5e E5e F5e E5e | D5q B4e G4e A4e B4e | C5q A4e A4e G#4e A4e | B4q G#4e E4q A4e |
      C5q D5e E5e F5e E5e | D5q B4e G4e A4e B4e | C5e B4e A4e G#4e F#4e G#4e | A4q. A4q. |
      G5q. G5e F#5e E5e | D5q B4e G4e A4e B4e | C5q A4e A4e G#4e A4e | B4q G#4e E4q. |
      G5q. G5e F#5e E5e | D5q B4e G4e A4e B4e | C5e B4e A4e G#4e F#4e G#4e | A4h.`,
    chords: 'Am G Am E Am G Am/E Am C G Am E C G Am/E Am',
    pool: ['E4', 'G#4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    rhythms: ['q e e e e', 'q. e e e', 'e e e e e e', 'q e q e', 'q. q.'],
    home: 'A4',
  },
  {
    id: 'neon',
    place: 'Neon City',
    piece: 'Rooftop shortcut',
    theme: 'neon',
    teaches: 'Off the beat, with ties and B flat',
    fresh: ['Bb4', 'F4', 'C4'],
    meter: '4/4',
    sharps: -1,
    tempo: 92,
    music: `F4q. A4e~ A4q C5q | D5e C5e rq A4e G4e~ G4q | Bb4q. A4e~ A4q G4q | F4h rq C4q |
      F4e F4e A4q C5e D5e~ D5q | E5e D5e C5e Bb4e~ Bb4h | A4q. G4e~ G4e F4e G4q | F4h. rq`,
    chords: 'F F Bb F Dm C C F',
    pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'],
    rhythms: ['q. e~ q q', 'e e rq e e~ q', 'e e q e e~ q', 'e e e e~ h', 'q. e q rq'],
    home: 'F4',
  },
  {
    id: 'star',
    place: 'Star Fortress',
    piece: 'Two at a time',
    theme: 'star',
    teaches: 'Two notes together, and high A',
    fresh: ['A5', 'D#5'],
    meter: '4/4',
    sharps: 1,
    tempo: 88,
    music: `E4+G4q G4+B4q B4+E5h | C5+E5q D5+F#5q D5+G5h | A5q G5q F#5q E5q | D#5+F#5h B4+F#5h |
      E5e F#5e G5e A5e G5q E5q | C5+E5q C5+E5q A4+C5h | B4+F#5q A5q F#5q D#5q | E4+B4+E5w`,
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
  },
];
