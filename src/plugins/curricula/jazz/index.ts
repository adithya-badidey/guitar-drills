/**
 * The jazz track from the curriculum research (docs/research): 28 lessons in
 * 7 stages, from a swing vamp to Coltrane changes. Summaries are our own words;
 * tunes are generic forms with chord changes we entered, never melodies.
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { Lesson } from '../../../core/model';
import {
  ALL_KEYS,
  FOUR_FRET,
  JAM_KEYS,
  POSITIONS,
  WHOLE_NECK,
  backing,
  feel,
  keys,
  play,
  pool,
  prog,
  scaled,
  strings,
  stringsInOrder,
  targets,
  tune,
} from './helpers';

const swing = (tempo: number | [number, number], amount = 0.67) =>
  feel({ genre: 'swing', tempo, swing: amount });

const blues = prog('blues', '12-bar blues', 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', {
  scale: 'blues',
});
const minorBlues = prog('minor-blues', 'Minor blues', 'i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7', {
  mode: 'minor',
  scale: 'minor-pentatonic',
});
const iiVI = prog('ii-V-I', 'ii–V–I', 'ii7:8 V7:8 Imaj7:16');
const minorIiVi = prog('minor-ii-V-i', 'Minor ii–V–i', 'iiø7:8 V7b9:8 im6:16', { mode: 'minor' });
const jazzBlues = prog(
  'jazz-blues',
  'Jazz blues',
  'I7:4 IV7:4 I7:4 v7:2 I7:2 IV7:4 #iv°7:4 I7:4 V7/ii:4 ii7:4 V7:4 I7:2 V7/ii:2 ii7:2 V7:2',
);

const lessons: Lesson[] = [
  // Stage 1: time, the blues and modal vamps
  {
    id: 'j1',
    title: 'J1 Swing time and call-and-response',
    summary:
      'Over one dominant chord, answer each two-bar phrase with two or three chosen notes. End phrases on beat 1 or 3.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('vamp-7', 'One-chord vamp', 'I7:8')]),
          'harmony.key': keys('F C'),
          backing: backing('chords'),
          targets: pool([targets('Two or three chosen notes', ['1', '3', '5'])]),
          'guitar.strings': strings([1, 2, 3]),
          'guitar.frets': FOUR_FRET,
          ...swing(120),
        },
      },
    ],
  },
  {
    id: 'j2',
    title: 'J2 Blues scale and major pentatonic',
    summary:
      'Play blues and pentatonic lines over a 12-bar blues. Aim for the root, and bend the ♭3 up to the 3 on the I chord.',
    formats: [
      {
        pools: {
          'harmony.what': pool([blues]),
          'harmony.key': keys('C F Bb', 'in order'),
          backing: backing('chords'),
          targets: pool([targets('Roots, and the ♭3 to 3', ['1', '3'])]),
          'guitar.frets': POSITIONS,
          ...swing(120),
        },
      },
    ],
  },
  {
    id: 'j3',
    title: 'J3 Minor pentatonic over a minor blues',
    summary:
      'Minor pentatonic lines over a minor blues, landing on the root or ♭3 as the chords change.',
    formats: [
      {
        pools: {
          'harmony.what': pool([minorBlues]),
          'harmony.key': keys('A C G'),
          backing: backing('chords'),
          targets: pool([targets('Roots and 3rds', ['1', '3'])]),
          'guitar.frets': POSITIONS,
          ...swing(110),
        },
      },
    ],
  },
  {
    id: 'j4',
    title: 'J4 Dorian vamps, long then short',
    summary:
      'A minor 7th vamp with Dorian. Bring out the 3rd and 6th, the Dorian colour. The vamp halves in length after the first drills.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            scaled('dorian-vamp', 'Dorian vamp', 'i7:32=dorian', {
              mode: 'minor',
              scale: 'dorian',
            }),
          ]),
          'harmony.key': keys('D Eb F', 'in order'),
          'harmony.pace': pool([1, 0.5], 'in order', 3),
          backing: backing('chords and drone'),
          targets: pool([targets('3rd and 6th', ['3', '6'])]),
          'guitar.frets': POSITIONS,
          ...swing([100, 140]),
        },
      },
    ],
  },
  {
    id: 'j5',
    title: 'J5 Motif development',
    summary:
      'Pick a four-note motif and keep it, changing only its rhythm and placement, first on the low strings, then the high.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            blues,
            scaled('dorian-vamp', 'Dorian vamp', 'i7:16=dorian', {
              mode: 'minor',
              scale: 'dorian',
            }),
          ]),
          'harmony.key': keys('C F Bb'),
          backing: backing('chords', 'bass and drums'),
          targets: pool([targets('A four-note motif, varied in rhythm', [])]),
          'guitar.strings': strings([4, 5, 6], [1, 2, 3]),
          ...swing(120),
        },
      },
    ],
  },
  // Stage 2: the neck and arpeggios
  {
    id: 'j6',
    title: 'J6 Major scale in five positions',
    summary:
      'Play the major scale in one position at a time, naming degrees as you go. Keys go round the cycle of 4ths.',
    formats: [
      {
        pools: {
          'harmony.what': pool([{ kind: 'scale', scale: 'ionian' }]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('drone'),
          'guitar.frets': POSITIONS,
          ...feel({ genre: 'none', tempo: 80 }),
        },
      },
    ],
  },
  {
    id: 'j7',
    title: 'J7 Diatonic 7th arpeggios',
    summary:
      'Arpeggiate every chord of the key in one position, a bar each. Start each arpeggio on a different chord tone.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('diatonic-7ths', 'Diatonic 7ths', 'Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7 Imaj7'),
          ]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('bass and drums'),
          targets: pool([targets('Chord tones', ['1', '3', '5', '7'])]),
          voicing: pool([play('Arpeggios')]),
          'guitar.frets': POSITIONS,
          ...swing(120),
        },
      },
    ],
  },
  {
    id: 'j8',
    title: 'J8 Single-string and two-string maps',
    summary:
      'The major scale, then its 7th arpeggios, on one string and then two neighbouring strings, along the whole neck.',
    formats: [
      {
        pools: {
          'harmony.what': pool([{ kind: 'scale', scale: 'ionian' }]),
          'harmony.key': keys('C G F D'),
          backing: backing('drone'),
          'guitar.strings': strings([1], [2], [3], [4], [5], [6]),
          'guitar.frets': WHOLE_NECK,
          ...feel({ genre: 'none', tempo: 80 }),
        },
      },
      {
        pools: {
          'harmony.what': pool([{ kind: 'scale', scale: 'ionian' }]),
          'harmony.key': keys('C G F D'),
          backing: backing('drone'),
          'guitar.strings': strings([1, 2], [2, 3], [3, 4], [4, 5], [5, 6]),
          'guitar.frets': WHOLE_NECK,
          ...feel({ genre: 'none', tempo: 80 }),
        },
      },
    ],
  },
  {
    id: 'j9',
    title: 'J9 Dominant cycle chord tones',
    summary:
      'Dominant 7th chords around the cycle of 4ths. Hit the 3rd of each chord on beat 1, then the 7th. The chords get shorter as you go.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('dominant', 'Dominant 7th', 'I7:16')]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          'harmony.pace': pool([1, 0.5, 0.25], 'in order', 4),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3']), targets('7ths', ['7'])], 'in order'),
          'guitar.frets': POSITIONS,
          ...swing(120),
        },
      },
    ],
  },
  // Stage 3: ii–V–I
  {
    id: 'j10',
    title: 'J10 Guide-tone lines',
    summary:
      'Play only 3rds and 7ths through a ii–V–I, moving to the nearest one at each change. No comping, so you hear them.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          'harmony.pace': pool([1, 0.5], 'in order', 6),
          backing: backing('bass and drums'),
          targets: pool([targets('Guide tones (3rds and 7ths)', ['guide'])]),
          'guitar.strings': strings([2, 3, 4]),
          'guitar.frets': POSITIONS,
          ...swing(100),
        },
      },
    ],
  },
  {
    id: 'j11',
    title: 'J11 Shell comping, four to the bar',
    summary: 'Comp a ii–V–I with shell voicings (root, 3rd, 7th), four even strokes to the bar.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('bass and drums'),
          voicing: pool([play('Shells (root, 3rd, 7th)')]),
          'guitar.strings': strings([3, 4, 6], [3, 4, 5]),
          ...swing(110),
        },
      },
    ],
  },
  {
    id: 'j12',
    title: 'J12 Chord scales over ii–V–I',
    summary:
      'Dorian on the ii, Mixolydian on the V, Ionian on the I. Land on the 3rd of each chord as it arrives.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            scaled(
              'ii-V-I-scales',
              'ii–V–I with scales',
              'ii7:8=dorian V7:8=mixolydian Imaj7:16=ionian',
            ),
          ]),
          'harmony.key': keys(ALL_KEYS, 'shuffle'),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          'guitar.frets': POSITIONS,
          ...swing([110, 150]),
        },
      },
    ],
  },
  {
    id: 'j13',
    title: 'J13 Turnarounds and secondary dominants',
    summary:
      'I–VI–ii–V and iii–VI–ii–V turnarounds, with VI as a dominant. Its 3rd leads into the ii.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('turnaround', 'I–VI–ii–V', 'Imaj7 V7/ii ii7 V7'),
            prog('turnaround-iii', 'iii–VI–ii–V', 'iii7 V7/ii ii7 V7'),
          ]),
          'harmony.key': keys(JAM_KEYS),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          'guitar.frets': POSITIONS,
          ...swing(130),
        },
      },
    ],
  },
  // Stage 4: minor and approach notes
  {
    id: 'j14',
    title: 'J14 Minor ii–V–i',
    summary:
      'A minor ii–V–i in every minor key. Use the ♭9 on the V, and land on the 3rd of the i.',
    formats: [
      {
        pools: {
          'harmony.what': pool([minorIiVi]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          'harmony.pace': pool([1, 0.5], 'in order', 6),
          backing: backing('chords'),
          targets: pool([targets('♭9s and 3rds', ['b9', '3'])]),
          'guitar.frets': POSITIONS,
          ...swing(120),
          'rhythm.genre': pool(['swing', 'bossa nova'], 'in order', 6),
        },
      },
    ],
  },
  {
    id: 'j15',
    title: 'J15 Single chromatic approach',
    summary: 'Reach the 3rd of each chord from a half step below, then from a half step above.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI, minorIiVi]),
          'harmony.key': keys('C F Bb Eb G D'),
          backing: backing('chords'),
          targets: pool(
            [
              targets('3rds', ['3'], 'a half step below'),
              targets('3rds', ['3'], 'a half step above'),
            ],
            'in order',
          ),
          'guitar.frets': POSITIONS,
          ...swing(120),
        },
      },
    ],
  },
  {
    id: 'j16',
    title: 'J16 Double chromatic and enclosures',
    summary:
      'Surround the 3rd, then the 7th: the scale note above, then a half step below. Then try two chromatic notes in.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI]),
          'harmony.key': keys(ALL_KEYS, 'shuffle'),
          backing: backing('chords'),
          targets: pool([targets('3rds, then 7ths', ['3', '7'], 'an enclosure')]),
          'guitar.frets': POSITIONS,
          ...swing([120, 160], 0.65),
        },
      },
    ],
  },
  {
    id: 'j17',
    title: 'J17 Bebop scales',
    summary:
      'Dominant bebop on the V, major bebop on the I. Descending from a chord tone keeps chord tones on the beats.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            scaled('bebop', 'V–I with bebop scales', 'V7:16=bebop-dominant Imaj7:16=bebop-major'),
          ]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('chords'),
          targets: pool([targets('Chord tones on the beat', ['1', '3', '5', '7'])]),
          'guitar.frets': POSITIONS,
          ...swing(150, 0.64),
        },
      },
    ],
  },
  // Stage 5: chords on the guitar
  {
    id: 'j18',
    title: 'J18 Drop-2 inversions',
    summary:
      'All four drop-2 inversions of one chord on one string set. Name the top note of each.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('maj7', 'Major 7th', 'Imaj7:16'),
            prog('m7', 'Minor 7th', 'i7:16', { mode: 'minor' }),
            prog('dom7', 'Dominant 7th', 'I7:16'),
            prog('m7b5', 'Half-diminished', 'iø7:16', { mode: 'minor' }),
          ]),
          'harmony.key': keys(ALL_KEYS, 'shuffle'),
          backing: backing('drone'),
          targets: pool([
            targets('Top note: the 7th', ['7']),
            targets('Top note: the 3rd', ['3']),
            targets('Top note: the root', ['1']),
          ]),
          voicing: pool([play('Drop-2')]),
          'guitar.strings': stringsInOrder([1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]),
          ...feel({ genre: 'none', tempo: 70 }),
        },
      },
    ],
  },
  {
    id: 'j19',
    title: 'J19 Drop-2 voice-led ii–V–I',
    summary:
      'Drop-2 voicings through a ii–V–I, moving each voice as little as possible. Follow the top voice as a line.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI, minorIiVi], 'in order'),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('bass and drums'),
          voicing: pool([play('Drop-2')]),
          targets: pool([targets('Top voice moving by step', ['3', '7'])]),
          'guitar.strings': stringsInOrder([1, 2, 3, 4], [2, 3, 4, 5]),
          ...swing(110),
        },
      },
    ],
  },
  {
    id: 'j20',
    title: 'J20 Drop-3 and comping rhythms',
    summary:
      'Comp with drop-3 voicings: the Charleston, then the reverse Charleston, then pushes on the "and" of 4. The band leaves the comping to you.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI, blues]),
          'harmony.key': keys(JAM_KEYS),
          backing: backing('bass and drums'),
          voicing: pool([play('Drop-3')]),
          'guitar.strings': strings([2, 3, 4, 6], [1, 2, 3, 5]),
          ...swing(120),
        },
      },
    ],
  },
  // Stage 6: forms
  {
    id: 'j21',
    title: 'J21 Jazz blues',
    summary:
      'Solo and comp through a jazz blues, chorus after chorus, following the guide tones through the form.',
    formats: [
      {
        pools: {
          'harmony.what': pool([jazzBlues, minorBlues], 'in order'),
          'harmony.key': keys('F Bb'),
          backing: backing('chords'),
          targets: pool([targets('Guide tones (3rds and 7ths)', ['guide'])]),
          'guitar.frets': POSITIONS,
          ...swing([130, 170]),
        },
      },
    ],
  },
  {
    id: 'j22',
    title: 'J22 Modal form',
    summary:
      'A 32-bar AABA modal form whose bridge moves up a half step, then a straight-eighth modal vamp. Bring out the Dorian 6th.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            tune(
              'modal-aaba',
              'Modal AABA',
              ['A', 'A', 'B', 'A'],
              { A: 'i7:32', B: 'i7:32:bII' },
              { mode: 'minor', scale: 'dorian' },
            ),
          ]),
          'harmony.key': keys('D'),
          backing: backing('chords'),
          targets: pool([targets('The 6th', ['6'])]),
          voicing: pool([play('Quartal stacks')]),
          ...swing([150, 190]),
        },
      },
      {
        pools: {
          'harmony.what': pool([
            prog('modal-vamp', 'Modal vamp', 'i7:8 IV7:8', { mode: 'minor', scale: 'dorian' }),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('The 6th', ['6'])]),
          ...feel({ genre: 'funk', tempo: 100 }),
        },
      },
    ],
  },
  {
    id: 'j23',
    title: 'J23 First standard forms',
    summary:
      'A 32-bar form that moves between a major key and its relative minor, then a 16-bar bossa with a key change. Land on each 3rd.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            tune('relative-keys', '32-bar relative-keys form', ['A', 'A', 'B', 'C'], {
              A: 'ii7 V7 Imaj7 IVmaj7 iiø7:4:vi V7b9:4:vi i6:8:vi',
              B: 'iiø7:4:vi V7b9:4:vi i6:8:vi ii7 V7 Imaj7 IVmaj7',
              C: 'iiø7:4:vi V7b9:4:vi i6:4:vi i6:4:vi ii7 V7 Imaj7:8',
            }),
          ]),
          'harmony.key': keys('G Bb F'),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          ...swing(130),
        },
      },
      {
        pools: {
          'harmony.what': pool([
            prog(
              'bossa-16',
              '16-bar bossa with a key change',
              'i7:8 iv7:8 iiø7 V7b9 i7:8 ii7:4:bII V7:4:bII Imaj7:8:bII iiø7 V7b9 i7:8',
              { mode: 'minor' },
            ),
          ]),
          'harmony.key': keys('C D G'),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          ...feel({ genre: 'bossa nova', tempo: 140 }),
        },
      },
    ],
  },
  {
    id: 'j24',
    title: 'J24 Other feels',
    summary: 'The same guide-tone work in a jazz waltz, a 6/4 blues and a ballad.',
    formats: [
      {
        pools: {
          'harmony.what': pool([iiVI, blues]),
          'harmony.key': keys(JAM_KEYS),
          backing: backing('chords'),
          targets: pool([targets('Guide tones (3rds and 7ths)', ['guide'])]),
          voicing: pool([play('Drop-2')]),
          ...feel({ genre: 'swing', tempo: [140, 180], swing: 0.66, beats: [3, 6] }),
        },
      },
      {
        pools: {
          'harmony.what': pool([iiVI]),
          'harmony.key': keys(JAM_KEYS),
          backing: backing('chords'),
          targets: pool([targets('Guide tones (3rds and 7ths)', ['guide'])]),
          ...feel({ genre: 'ballad', tempo: [56, 72], swing: 0.72 }),
        },
      },
    ],
  },
  // Stage 7: colour and advanced harmony
  {
    id: 'j25',
    title: 'J25 Altered dominants and substitutions',
    summary:
      'The altered scale on V resolving to I, then the tritone substitute. Use the ♭9, ♯9 and ♭13 on the V.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            scaled('alt-V-I', 'V7alt to I', 'V7alt:8=altered Imaj7:8=ionian'),
            scaled(
              'tritone-sub',
              'Tritone sub to I',
              'ii7:4=dorian bII7:4=lydian-dominant Imaj7:8=ionian',
            ),
            scaled('half-whole-V-I', 'V7♭9 to I', 'V7b9:8=half-whole Imaj7:8=ionian'),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('♭9, ♯9 and ♭13', ['b9', '#9', 'b13'])]),
          'guitar.frets': POSITIONS,
          ...swing(160, 0.62),
        },
      },
    ],
  },
  {
    id: 'j26',
    title: 'J26 Rhythm changes',
    summary:
      'A 32-bar AABA form: I–vi–ii–V movement in the A sections, and a bridge of dominants round the cycle. Hit the 3rd of each bridge chord.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            tune('rhythm-changes', 'Rhythm changes', ['A', 'A', 'B', 'A'], {
              A: 'I6:2 vi7:2 ii7:2 V7:2 iii7:2 V7/ii:2 ii7:2 V7:2 I6:2 I7:2 IV6:2 iv7:2 iii7:2 V7/ii:2 ii7:2 V7:2',
              B: 'V7/vi:8 V7/ii:8 V7/V:8 V7:8',
            }),
          ]),
          'harmony.key': keys('Bb'),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          voicing: pool([play('Shells (root, 3rd, 7th)')]),
          ...swing([170, 230], 0.6),
        },
      },
    ],
  },
  {
    id: 'j27',
    title: 'J27 Pentatonic superimposition',
    summary: 'A minor pentatonic built a 5th above the chord root brings out its 9, 11 and 13.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('dom-penta', 'Dominant with pentatonic a 5th up', 'I7:16', {
              scale: 'minor-pentatonic@5',
            }),
            prog('minor-penta', 'Minor 7th with pentatonic a 5th up', 'i7:16', {
              mode: 'minor',
              scale: 'minor-pentatonic@5',
            }),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('Upper extensions (9, 11, 13)', ['9', '11', '13'])]),
          'guitar.frets': POSITIONS,
          ...swing(140),
        },
      },
    ],
  },
  {
    id: 'j28',
    title: 'J28 Voice-leading cycles and Coltrane changes',
    summary:
      'Diatonic 7ths round the cycle of 4ths with a fixed top note, then a cycle of major 3rds in the Coltrane manner.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog(
              'diatonic-cycle',
              'Diatonic cycle of 4ths',
              'Imaj7 IVmaj7 viiø7 iii7 vi7 ii7 V7 Imaj7',
            ),
            prog(
              'coltrane',
              'Major-3rds cycle',
              'Imaj7 V7:4:bVI Imaj7:4:bVI V7:4:III Imaj7:4:III V7 Imaj7:8',
            ),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          voicing: pool([play('Drop-2'), play('Triads')]),
          'guitar.strings': stringsInOrder([1, 2, 3, 4], [2, 3, 4, 5]),
          ...feel({ genre: 'ballad', tempo: [60, 80], swing: 0.7 }),
        },
      },
    ],
  },
];

export const jazz: CurriculumPlugIn = {
  kind: 'curriculum',
  id: 'jazz',
  title: 'Jazz',
  source:
    'Synthesised from Aebersold, Berklee, Levine and the jazz guitar methods; see docs/research',
  lessons,
};
