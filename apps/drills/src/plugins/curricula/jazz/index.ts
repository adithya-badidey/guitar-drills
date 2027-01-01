/**
 * The jazz track from the curriculum research (docs/research): 28 lessons in
 * 7 stages, from a swing vamp to Coltrane changes, plus a stage on playing outside. Summaries are our own words;
 * tunes are generic forms with chord changes we entered, never melodies.
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { HarmonyWhat, Lesson, LessonLink } from '../../../core/model';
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

/** Eight bars on one minor chord: four at home, two outside, two back home. */
const outside = (id: string, title: string, scale: string, home = 'dorian'): HarmonyWhat => ({
  kind: 'progression',
  id: `outside-${id}`,
  title,
  mode: 'minor',
  scale: home,
  steps: [
    { fn: 'i7', beats: 16, scale: home },
    { fn: 'i7', beats: 8, scale, outside: true },
    { fn: 'i7', beats: 8, scale: home },
  ],
});
const outsidePools = {
  'harmony.key': keys(ALL_KEYS),
  backing: backing('chords'),
  targets: pool([targets('♭3 and 5, to come home to', ['3', '5'])]),
  'guitar.frets': POSITIONS,
  ...feel({ genre: 'funk', tempo: 90 }),
};
const outsideVideo: LessonLink = {
  kind: 'watch',
  label: "Jeffery Marshall's Guitar Club – Secrets Of Playing Outside Guitar Lines",
  url: 'https://www.youtube.com/watch?v=xwF8ZIuB2c8',
};

const lessons: Lesson[] = [
  // Stage 1: time, the blues and modal vamps
  {
    id: 'j1',
    links: [
      { kind: 'listen', label: "Count Basie – One O'Clock Jump" },
      { kind: 'listen', label: 'Miles Davis – Freddie Freeloader' },
      {
        kind: 'watch',
        label: 'Swing feel and keeping time on guitar',
        query: 'jazz guitar swing feel keeping time lesson',
      },
      {
        kind: 'read',
        label: 'Berklee: Basic Improvisation',
        url: 'https://online.berklee.edu/courses/basic-improvisation',
      },
    ],
    steps: [
      'The bass and drums play three bars, then stop for one. Round and round, on one chord.',
      'First time round, just listen and tap your foot on 2 and 4, with the hi-hat. Keep tapping when the band stops.',
      'Then play swung 8ths on the root, matching the ride cymbal. Keep playing through the empty bar.',
      'Land on beat 1 exactly as the band comes back. Early means you rushed; late means you dragged.',
      'Once you land together every time, play short phrases with the root, 3rd and 5th, right through the gap.',
    ],
    focus: [
      'With the band: the ride’s long-short 8ths, and the hi-hat on 2 and 4.',
      'In the gap: keep hearing the ride in your head, at the same speed.',
      'The moment the band comes back: were you early, late or together?',
    ],
    title: 'J1 Swing time: keep it going when the band stops',
    summary:
      'The band swings for three bars, then leaves you alone for one. Keep playing in time through the gap, and meet the band on beat 1.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('vamp-7', 'One-chord vamp', 'I7:16')]),
          'harmony.key': keys('F C'),
          backing: backing('bass and drums'),
          targets: pool([targets('Root, 3rd and 5th', ['1', '3', '5'])]),
          'guitar.strings': strings([1, 2, 3]),
          'guitar.frets': FOUR_FRET,
          ...swing(90),
          'rhythm.gap': pool([{ play: 3, rest: 1 }]),
        },
      },
    ],
  },
  {
    id: 'j2',
    links: [
      { kind: 'listen', label: 'Kenny Burrell – Chitlins con Carne' },
      { kind: 'listen', label: 'Miles Davis – Freddie Freeloader' },
      {
        kind: 'watch',
        label: 'Blues scale and major pentatonic over a blues',
        query: 'blues scale major pentatonic 12 bar blues guitar lesson',
      },
      {
        kind: 'read',
        label: 'Jamey Aebersold Vol. 1: How to Play Jazz',
        url: 'https://www.jazzbooks.com/jazz/product/V01DS',
      },
    ],
    steps: [
      'Play the blues scale in the dealt position, up and down, to warm up.',
      'Improvise over the 12 bars, landing on the root as each chord arrives.',
      'On the I chord, bend or slide from the ♭3 up to the 3.',
    ],
    focus: [
      'Following the form: count the 12 bars and feel where the IV and V chords come.',
      "The 'blue' tension between ♭3 and 3.",
    ],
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
    links: [
      { kind: 'listen', label: 'John Coltrane – Mr. P.C.' },
      { kind: 'listen', label: 'John Coltrane – Equinox' },
      {
        kind: 'watch',
        label: 'Soloing over a minor blues',
        query: 'minor blues guitar solo minor pentatonic lesson',
      },
    ],
    steps: [
      'Play minor pentatonic in the dealt position.',
      'Improvise over the minor blues, landing on the root or ♭3 at each chord change.',
    ],
    focus: ['The darker sound of the minor blues, especially the ♭VI7 to V7 in bars 9 and 10.'],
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
    links: [
      { kind: 'listen', label: 'Miles Davis – So What' },
      { kind: 'listen', label: 'John Coltrane – Impressions' },
      {
        kind: 'watch',
        label: 'Dorian mode jazz improvisation',
        query: 'dorian mode jazz guitar improvisation lesson',
      },
      {
        kind: 'read',
        label: 'Jamey Aebersold Vol. 1: How to Play Jazz',
        url: 'https://www.jazzbooks.com/jazz/product/V01DS',
      },
    ],
    steps: [
      'Play the Dorian scale over the m7 vamp.',
      'Make phrases that lean on the 3rd and the 6th; those two notes make it Dorian.',
      'When the vamp gets shorter, keep the same ideas going at the faster rate of change.',
    ],
    focus: [
      "The natural 6th: it's what makes Dorian brighter than plain minor.",
      'Staying relaxed while the vamp sits on one chord for a long time.',
    ],
    title: 'J4 Dorian vamps, long then short',
    summary:
      'A minor 7th vamp with Dorian. Bring out the 3rd and 6th, the Dorian colour. Six drills: D, E♭ and F with an 8-bar vamp, then the same keys again with the vamp halved to 4 bars.',
    drills: 6,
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
    links: [
      { kind: 'listen', label: 'Sonny Rollins – St. Thomas' },
      { kind: 'listen', label: 'Thelonious Monk – Straight, No Chaser' },
      {
        kind: 'watch',
        label: 'Motivic development in jazz',
        query: 'motif development jazz improvisation lesson',
      },
    ],
    steps: [
      'Make up a four-note motif.',
      'Repeat it, changing only the rhythm: start it on a different beat, stretch it, shorten it.',
      'Then move it to the other register (low strings or high strings).',
    ],
    focus: [
      'Developing one idea instead of playing lots of different ones.',
      'Rhythm as the main tool of variation.',
    ],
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
    links: [
      { kind: 'listen', label: 'Joe Pass – Virtuoso' },
      {
        kind: 'watch',
        label: 'Major scale in five positions',
        query: 'major scale five positions guitar CAGED lesson',
      },
      {
        kind: 'read',
        label: 'A Modern Method for Guitar (Leavitt)',
        url: 'https://www.halleonard.com/product/50449420/a-modern-method-for-guitar-volume-3',
      },
    ],
    steps: [
      'Play the major scale in the dealt position from its lowest note to its highest.',
      "Call out a degree ('the 6th') and find it instantly in that position.",
      'Change key round the cycle of 4ths with each drill.',
    ],
    focus: ["Knowing every degree's location in every position, not just the root."],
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
    links: [
      { kind: 'listen', label: 'Wes Montgomery – Four on Six' },
      {
        kind: 'watch',
        label: 'Diatonic 7th arpeggios on guitar',
        query: 'diatonic 7th arpeggios jazz guitar lesson',
      },
    ],
    steps: [
      'For each chord, play its arpeggio (1-3-5-7) up and back down in the position.',
      'Start each new arpeggio on a different chord tone: the 3rd, then the 5th, then the 7th.',
      'Change chord exactly when the band does.',
    ],
    focus: [
      "Hearing each chord's quality: maj7, m7, dominant 7, m7♭5.",
      'Smooth movement from one arpeggio to the next without leaving the position.',
    ],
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
    links: [
      { kind: 'listen', label: 'Mick Goodrick – In Pas(s)ing' },
      {
        kind: 'watch',
        label: 'Single-string maps of the major scale',
        query: 'Goodrick single string major scale arpeggios guitar',
      },
      {
        kind: 'read',
        label: 'The Advancing Guitarist (Hal Leonard)',
        url: 'https://www.halleonard.com/product/603009/the-advancing-guitarist',
      },
    ],
    steps: [
      'Play the major scale along the dealt string (or pair of strings), all the way up the neck.',
      'Then play the 7th arpeggios of the key the same way.',
    ],
    focus: [
      "Seeing scales and chords as intervals along a string, Goodrick's way.",
      'Connecting what you know in positions to the length of the neck.',
    ],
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
    links: [
      { kind: 'listen', label: 'Charlie Parker – Confirmation' },
      {
        kind: 'watch',
        label: 'Targeting the 3rd and 7th of dominant chords',
        query: 'dominant 7 chord tones 3rd 7th jazz guitar exercise',
      },
    ],
    steps: [
      'Find the 3rd of the dominant chord in your position before the bar starts.',
      "Land on it on beat 1, then improvise to the next chord's 3rd.",
      'In later drills, aim for the 7th instead. The chords get shorter as you go.',
    ],
    focus: [
      'Hearing the 3rd and 7th: they define a dominant chord.',
      'Planning one chord ahead so you arrive on time.',
    ],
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
    links: [
      { kind: 'listen', label: 'Jim Hall & Ron Carter – Alone Together' },
      {
        kind: 'watch',
        label: 'Guide-tone lines',
        query: 'guide tone lines ii V I jazz guitar lesson',
      },
      {
        kind: 'read',
        label: 'Learn Jazz Standards: guide tones',
        url: 'https://www.learnjazzstandards.com/blog/learning-jazz/jazz-theory/use-guide-tones-navigate-chord-changes/',
      },
    ],
    steps: [
      'Play only 3rds and 7ths, one per chord, as long notes.',
      'At each change move to the nearest 3rd or 7th of the new chord, by a step or a common tone.',
      'Then add rhythm, and later a few passing notes, but keep landing on the guide tones.',
    ],
    focus: [
      'The guide-tone line: the 7th of one chord falls by a step to the 3rd of the next.',
      'With no chords in the backing, your line has to spell the harmony.',
    ],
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
    links: [
      { kind: 'listen', label: 'Count Basie – Shiny Stockings' },
      {
        kind: 'watch',
        label: 'Freddie Green style shell comping',
        query: 'Freddie Green four to the bar shell voicings lesson',
      },
      {
        kind: 'read',
        label: 'Shell voicings for jazz guitar',
        url: 'https://www.jazzguitarlessons.net/blog/shell-voicings-jazz-guitar',
      },
      {
        kind: 'read',
        label: 'Freddie Green technique',
        url: 'https://www.freddiegreen.org/technique/berens.html',
      },
    ],
    steps: [
      'Play shell voicings (root, 3rd and 7th) on the dealt strings.',
      'Comp four even strokes to the bar, short and light, like a rhythm guitarist.',
      'Move between chords with the least finger movement.',
    ],
    focus: [
      "Steady time: you are the band's comping instrument now.",
      'Short, crisp strokes, not ringing chords.',
    ],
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
    links: [
      { kind: 'listen', label: 'Joe Pass – Satin Doll' },
      {
        kind: 'watch',
        label: 'Chord scales over ii–V–I',
        query: 'chord scale ii V I dorian mixolydian jazz guitar lesson',
      },
      {
        kind: 'read',
        label: 'Jamey Aebersold Vol. 3: The ii–V7–I Progression',
        url: 'https://www.jwpepper.com/jamey-aebersold-jazz-volume-3-the-ii-v7-i-progressio-2240034-1104824/p',
      },
    ],
    steps: [
      'Play the shown scale for each chord: Dorian on ii, Mixolydian on V, Ionian on I.',
      'Land on the 3rd of each chord exactly when it arrives.',
      'Stay in one position the whole time.',
    ],
    focus: [
      'Hearing the one note that changes between the scales (the 7th degree of the key).',
      'Landing on the change, not before or after it.',
    ],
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
    links: [
      { kind: 'listen', label: 'Charlie Parker – Blues for Alice' },
      { kind: 'listen', label: 'Sonny Rollins – Doxy' },
      {
        kind: 'watch',
        label: 'Turnarounds and secondary dominants',
        query: 'jazz turnaround I VI ii V secondary dominant guitar lesson',
      },
    ],
    steps: [
      'Play through the turnaround slowly at first: four chords, a bar each.',
      "The VI chord is a dominant 7th (V7 of ii). Find its 3rd: it's a half step below the root of the ii chord.",
      'Make that note the peak of each phrase, then resolve it up a half step into the ii.',
      "When that's solid, improvise freely but keep the 3rd-to-root resolution in every pass.",
    ],
    focus: [
      'The leading tone: the 3rd of VI7 is outside the key, and it pulls strongly up into ii.',
      'Hearing the whole turnaround as one long pull back to I.',
      'Swing feel at a medium tempo, with your 8ths lying back.',
    ],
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
    links: [
      { kind: 'listen', label: 'Joe Henderson – Blue Bossa' },
      { kind: 'listen', label: 'Cannonball Adderley – Autumn Leaves' },
      { kind: 'watch', label: 'Minor ii–V–i', query: 'minor ii V i jazz guitar lesson' },
    ],
    steps: [
      'Play through the minor ii–V–i: m7♭5, then 7♭9, then minor 6.',
      'Lean on the ♭9 of the V chord, and resolve it down to the 5th of the i.',
      'Land on the 3rd of the i chord.',
    ],
    focus: ['The sound of minor-key harmony: darker and more tense than major.'],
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
    links: [
      { kind: 'listen', label: 'Pat Martino – Sunny' },
      {
        kind: 'watch',
        label: 'Chromatic approach notes',
        query: 'chromatic approach notes jazz guitar lesson',
      },
    ],
    steps: [
      'Pick the 3rd of each chord as your target.',
      'Approach it from a half step below (or above, when the drill says so) on the beat before.',
      'Then build longer lines that end with the approach and target.',
    ],
    focus: ['The chromatic approach note on the weak beat, the target on the strong beat.'],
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
    links: [
      { kind: 'listen', label: 'Charlie Parker – Donna Lee' },
      { kind: 'watch', label: 'Enclosures in jazz lines', query: 'jazz enclosures lesson guitar' },
      {
        kind: 'read',
        label: 'PianoGroove: enclosures and chord tones',
        url: 'https://www.pianogroove.com/improvisation-courses/autumn-leaves-enclosures-chord-tones/',
      },
    ],
    steps: [
      'Target the 3rd, then the 7th, of each chord.',
      'Enclose it: play the scale note above, then the note a half step below, then the target.',
      'Then try two chromatic notes in from below.',
    ],
    focus: ['Enclosures that land the target exactly on the beat.'],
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
    links: [
      { kind: 'listen', label: 'Charlie Parker – Ornithology' },
      { kind: 'watch', label: 'Bebop scales', query: 'bebop scale jazz guitar lesson' },
      {
        kind: 'read',
        label: 'Barry Harris: extra half steps (PDF)',
        url: 'https://www.jazzeducationabroad.org/wp-content/uploads/2020/11/Improvisation-Barry-Harris-Extra-Half-Steps-1.pdf',
      },
    ],
    steps: [
      'Play the bebop scale descending from a chord tone, in 8ths.',
      'Notice that chord tones fall on the beats when you start on a chord tone.',
      'Use the dominant bebop scale on V and the major bebop scale on I.',
    ],
    focus: ['The added passing note that keeps chord tones on the downbeats.'],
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
    links: [
      { kind: 'listen', label: 'Johnny Smith – Moonlight in Vermont' },
      {
        kind: 'watch',
        label: 'Drop-2 inversions',
        query: 'drop 2 chords inversions jazz guitar lesson',
      },
      {
        kind: 'read',
        label: 'Drop-2 chords (jazzguitar.be)',
        url: 'https://www.jazzguitar.be/blog/drop-2-chords/',
      },
      {
        kind: 'read',
        label: 'Premier Guitar: drop-2 lesson',
        url: 'https://www.premierguitar.com/lessons/jazz/jazz-drop-2-chord-lesson',
      },
    ],
    steps: [
      'Play the chord as a drop-2 voicing on the dealt string set.',
      'Find all four inversions, moving up the neck.',
      'Name the top note of each inversion; the target says which one to find first.',
    ],
    focus: ["Knowing which chord tone is on top of each voicing: it's the melody note."],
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
    links: [
      { kind: 'listen', label: 'Johnny Smith – Moonlight in Vermont' },
      {
        kind: 'watch',
        label: 'Voice leading ii–V–I with drop-2',
        query: 'drop 2 voice leading ii V I jazz guitar',
      },
      {
        kind: 'read',
        label: 'Drop-2 chords (jazzguitar.be)',
        url: 'https://www.jazzguitar.be/blog/drop-2-chords/',
      },
    ],
    steps: [
      'Play the ii–V–I with drop-2 voicings on one string set.',
      'Move each voice to the nearest note of the next chord.',
      'Listen to the top voice as a melody.',
    ],
    focus: ['Smooth voice leading: as little movement as possible.'],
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
    links: [
      { kind: 'listen', label: 'Oscar Peterson Trio – At the Stratford Shakespearean Festival' },
      {
        kind: 'watch',
        label: 'Charleston comping rhythm',
        query: 'Charleston rhythm jazz guitar comping drop 3 lesson',
      },
      {
        kind: 'read',
        label: 'Guitar Player: jazz comping',
        url: 'https://www.guitarplayer.com/lessons/learn-jazz-compings-techniques-chord-voicings-and-rhythms',
      },
      {
        kind: 'read',
        label: 'Learn Jazz Standards: what is comping',
        url: 'https://www.learnjazzstandards.com/blog/what-is-jazz-comping/',
      },
    ],
    steps: [
      'Comp the progression with drop-3 voicings.',
      "Use the Charleston rhythm (beat 1 and the 'and' of 2), then reverse it, then push chords on the 'and' of 4.",
      "The band doesn't comp, so the chords are all yours.",
    ],
    focus: ['Comping rhythms that leave room for a soloist.'],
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
    links: [
      { kind: 'listen', label: 'Wes Montgomery – D-Natural Blues' },
      { kind: 'listen', label: "Charlie Parker – Billie's Bounce" },
      {
        kind: 'watch',
        label: 'Jazz blues changes',
        query: 'jazz blues changes guitar lesson guide tones',
      },
    ],
    steps: [
      'Play through the jazz blues, chorus after chorus.',
      'Follow the guide tones (3rds and 7ths) through the form.',
      'In one chorus comp with shells, in the next solo.',
    ],
    focus: [
      'Knowing where you are in the 12-bar form at every moment.',
      'The extra chords (ii–Vs and the turnaround) that make it a jazz blues.',
    ],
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
    links: [
      { kind: 'listen', label: 'Miles Davis – So What' },
      { kind: 'listen', label: 'Herbie Hancock – Maiden Voyage' },
      {
        kind: 'watch',
        label: 'Quartal voicings and modal jazz',
        query: 'quartal voicings modal jazz guitar lesson',
      },
      {
        kind: 'read',
        label: 'Aebersold Vol. 54: Maiden Voyage',
        url: 'https://www.sheetmusicplus.com/en/product/volume-54-maiden-voyage-5140808.html',
      },
    ],
    steps: [
      'Play Dorian over the A sections, then move everything up a half step for the bridge.',
      'Bring out the 6th. In the comp pass, use quartal voicings (stacked 4ths).',
    ],
    focus: [
      'Knowing the form: 8 bars, 8 bars, the bridge, 8 bars.',
      'Feeling the half-step shift without stopping the line.',
    ],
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
    links: [
      { kind: 'listen', label: 'Cannonball Adderley – Autumn Leaves' },
      { kind: 'listen', label: 'Joe Henderson – Blue Bossa' },
      {
        kind: 'watch',
        label: 'Learning your first jazz standards',
        query: 'how to learn jazz standards guitar first tunes',
      },
    ],
    steps: [
      'Learn the form first: play only the roots, then the 3rds.',
      "Then improvise, landing on each chord's 3rd as it changes.",
      'Notice where the key moves to the relative minor and back.',
    ],
    focus: ['Hearing a tune as a sequence of keys, not just chords.'],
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
    links: [
      { kind: 'listen', label: 'Bill Evans – Waltz for Debby' },
      { kind: 'listen', label: 'Wayne Shorter – Footprints' },
      { kind: 'listen', label: 'John Coltrane & Johnny Hartman – My One and Only Love' },
      { kind: 'watch', label: 'Jazz waltz comping', query: 'jazz waltz guitar comping lesson' },
    ],
    steps: [
      'Play the same guide-tone lines in 3/4 or 6/4, then as a slow ballad.',
      'Count the bars out loud at first in the odd meters.',
    ],
    focus: ["Keeping the form in a meter that isn't 4/4."],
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
    links: [
      { kind: 'listen', label: 'Wayne Shorter – Speak No Evil' },
      {
        kind: 'watch',
        label: 'Altered scale over dominant chords',
        query: 'altered scale jazz guitar lesson tritone substitution',
      },
    ],
    steps: [
      'On the V chord, use the altered scale, half-whole diminished or whole tone, as shown.',
      'Lean on the ♭9, ♯9 or ♭13 of the V.',
      'Resolve to the 3rd of the I chord.',
    ],
    focus: [
      'Tension on the V and release on the I.',
      'Hearing the tritone substitute as the same function as the V.',
    ],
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
    links: [
      { kind: 'listen', label: 'Sonny Rollins – Oleo' },
      { kind: 'listen', label: 'Charlie Parker – Anthropology' },
      {
        kind: 'watch',
        label: 'Rhythm changes for guitar',
        query: 'rhythm changes jazz guitar lesson',
      },
    ],
    steps: [
      "Learn the A section's I–vi–ii–V movement and the bridge's chain of dominants.",
      'Hit the 3rd of each bridge chord as it arrives.',
      'Work up the tempo once the form is in your ears.',
    ],
    focus: [
      'Keeping up with fast-moving changes in the A sections.',
      "The bridge's cycle of dominant 7ths.",
    ],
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
    links: [
      { kind: 'listen', label: 'McCoy Tyner – Passion Dance' },
      {
        kind: 'watch',
        label: 'Pentatonic superimposition',
        query: 'pentatonic superimposition jazz guitar lesson',
      },
      {
        kind: 'read',
        label: 'Bergonzi: Inside Improvisation series',
        url: 'https://www.schott-music.com/en/series/inside-improvisation-series',
      },
    ],
    steps: [
      "Play a minor pentatonic built a 5th above the chord's root.",
      'Notice which chord tones and extensions it gives you (9, 11, 13).',
      'Mix it with ordinary chord-tone lines.',
    ],
    focus: ["The colourful, 'outside-inside' sound of superimposed pentatonics."],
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
    links: [
      { kind: 'listen', label: 'John Coltrane – Giant Steps' },
      { kind: 'listen', label: 'John Coltrane – Countdown' },
      {
        kind: 'watch',
        label: 'Coltrane changes explained',
        query: 'Coltrane changes giant steps explained guitar',
      },
      {
        kind: 'read',
        label: 'Ted Greene: the V-System',
        url: 'https://tedgreene.com/teaching/v_system.asp',
      },
    ],
    steps: [
      'Play the cycle with a fixed top note where you can, moving the inner voices.',
      'Then play the major-3rds cycle slowly: each new key is a major 3rd away.',
    ],
    focus: [
      'Voice leading through distant keys.',
      'Hearing the major-3rds cycle as three key centres.',
    ],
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
  // Stage 8: playing outside
  {
    id: 'j29',
    links: [outsideVideo, { kind: 'listen', label: 'McCoy Tyner – Passion Dance' }],
    steps: [
      'The band stays on one minor chord for the whole drill. Only your scale changes: four bars at home, two outside, two back home.',
      'In the first four bars, play one short, simple phrase in the minor pentatonic.',
      'When the fretboard changes, play the same phrase with the same fingering in the shifted pentatonic.',
      'On beat 1 of bar 7, land on the ♭3 or 5 of the chord, and finish the phrase at home.',
    ],
    focus: [
      'Keep the rhythm and shape of the phrase the same, so the shift sounds meant.',
      'For the pentatonic on the ♭6, the chord’s ♭3 is in both scales: use it as your way out and back.',
      'The landing matters more than the outside notes.',
    ],
    title: 'J29 Playing outside: sidestepping',
    summary:
      'Over one minor chord, move a pentatonic phrase a half step up, a half step down, or to the ♭6, then bring it home.',
    formats: [
      {
        pools: {
          'harmony.what': pool(
            [
              outside('up', 'Out: sidestep up', 'minor-pentatonic@b2', 'minor-pentatonic'),
              outside('down', 'Out: sidestep down', 'minor-pentatonic@7', 'minor-pentatonic'),
              outside('b6', 'Out: pentatonic on the ♭6', 'minor-pentatonic@b6', 'minor-pentatonic'),
            ],
            'in order',
          ),
          ...outsidePools,
        },
      },
    ],
  },
  {
    id: 'j30',
    links: [
      outsideVideo,
      {
        kind: 'watch',
        label: 'Implying the V over a static minor chord',
        query: 'superimpose V7 altered over static minor chord jazz guitar lesson',
      },
    ],
    steps: [
      'The band stays on one minor chord: four bars at home, two outside, two back home.',
      'In bars 5 and 6, play as if the band had gone to the V7, using the scale shown.',
      'On beat 1 of bar 7, resolve to the ♭3 or 5, usually by a half step.',
      'Compare the two scales: harmonic minor is the gentle version, altered is the tense one.',
    ],
    focus: [
      'Hear the V7 in your head, although nobody plays it.',
      'The major 7th of the key: it pulls up into the root.',
    ],
    title: 'J30 Playing outside: implying the V',
    summary:
      'Over one minor chord, play a V7 that the band isn’t playing, with harmonic minor or the altered scale from the 5th, then resolve it.',
    formats: [
      {
        pools: {
          'harmony.what': pool(
            [
              outside('harmonic-minor', 'Out: harmonic minor', 'harmonic-minor'),
              outside('altered-5', 'Out: altered from the 5th', 'altered@5'),
            ],
            'in order',
          ),
          ...outsidePools,
        },
      },
    ],
  },
  {
    id: 'j31',
    links: [
      outsideVideo,
      {
        kind: 'watch',
        label: 'Diminished and whole-tone patterns',
        query: 'diminished whole tone scale patterns outside playing jazz guitar lesson',
      },
    ],
    steps: [
      'The band stays on one minor chord: four bars at home, two outside, two back home.',
      'In bars 5 and 6, take a pattern of three or four notes and repeat it through the scale shown.',
      'Diminished patterns repeat every three frets, and whole-tone patterns every two.',
      'Stop the pattern on beat 1 of bar 7, on the ♭3 or 5.',
      'In some rounds, stay home for all eight bars, so that going outside stays a surprise.',
    ],
    focus: [
      'A clear pattern lets the listener follow you, however far out the notes are.',
      'How much tension each scale adds, and when you would want it.',
    ],
    title: 'J31 Playing outside: symmetrical and altered colours',
    summary:
      'Over one minor chord, run short patterns through whole-tone, diminished and altered scales, then land back home.',
    formats: [
      {
        pools: {
          'harmony.what': pool(
            [
              outside('whole-tone', 'Out: whole tone', 'whole-tone'),
              outside('whole-half', 'Out: whole-half diminished', 'whole-half'),
              outside('half-whole', 'Out: half-whole diminished', 'half-whole'),
              outside('half-whole-5', 'Out: half-whole diminished from the 5th', 'half-whole@5'),
              outside('altered-1', 'Out: altered from the root', 'altered'),
            ],
            'shuffle',
          ),
          ...outsidePools,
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
