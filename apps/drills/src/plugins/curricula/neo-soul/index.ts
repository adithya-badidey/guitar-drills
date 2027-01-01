/**
 * The neo-soul track from the curriculum research (docs/research): 18 lessons
 * in 5 stages, feel and shapes first. The swing values are estimates to tune by
 * ear. Summaries are our own words; loops are chord changes only.
 */
import type { CurriculumPlugIn } from '../../../core/plugin';
import type { Lesson } from '../../../core/model';
import {
  ALL_KEYS,
  POSITIONS,
  WHOLE_NECK,
  backing,
  feel,
  frets,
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

/** Laid-back 16ths: the neo-soul feel. */
const laidBack = (tempo: number | [number, number], swing = 0.56) =>
  feel({ genre: 'neo-soul', tempo, swing, unit: 16 });
const TOP_STRINGS = strings([1, 2, 3, 4]);

const loops = [
  prog('I-vi-IV-V', 'I–vi–IV–V', 'Imaj7 vi7 IVmaj7 V7'),
  prog('ii-V-I', 'ii–V–I', 'ii7 V7 Imaj7:8'),
  prog('iii-vi-ii-V', 'iii–vi–ii–V', 'iii7 vi7 ii7 V7'),
  prog('vi-IV-I-V', 'vi–IV–I–V', 'vi7 IVmaj7 Imaj7 V7'),
  prog('ii-V-vi-IV', 'ii–V–vi–IV', 'ii7 V7 vi7 IVmaj7'),
  prog('I-V-vi-iii-IV-I', 'I–V–vi–iii–IV–I', 'Imaj7 V7 vi7 iii7 IVmaj7 Imaj7'),
  prog('IV-iii-ii-I', 'IV–iii–ii–I', 'IVmaj9 iii7 ii7 Imaj9'),
  prog('I-IV', 'I–IV vamp', 'Imaj9:8 IVmaj9:8'),
  prog('vi-ii-V-I', 'vi–ii–V–I', 'vi9 ii9 V7 Imaj9'),
  prog('IV-V-iii-vi', 'IV–V–iii–vi', 'IVmaj7 V7 iii7 vi7'),
];

const lessons: Lesson[] = [
  // Stage 1: feel and shapes
  {
    id: 'n1',
    links: [
      { kind: 'listen', label: "D'Angelo – Untitled (How Does It Feel)" },
      { kind: 'listen', label: 'Erykah Badu – On & On' },
      {
        kind: 'watch',
        label: 'Neo-soul feel behind the beat',
        query: 'neo soul guitar feel behind the beat lesson',
      },
      {
        kind: 'read',
        label: 'The Pudding: the groove of J Dilla',
        url: 'https://pudding.cool/2023/06/groove/',
      },
    ],
    steps: [
      'Play short stabs of a maj9 shape, locked to the kick drum.',
      'Mute the strings between stabs so each one is short.',
      "Don't play any other notes; just feel.",
    ],
    focus: ['Laid-back time: sit a little behind the beat.', 'Short, percussive chords.'],
    title: 'N1 Feel-only stabs',
    summary:
      'Short maj9 stabs locked to the kick drum, and nothing else. All feel, no notes to think about.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('maj9-loop', 'maj9 loop', 'Imaj9:8')]),
          'harmony.key': keys('A'),
          backing: backing('bass and drums'),
          targets: pool([targets('Short stabs on the kick', [])]),
          voicing: pool([play('Extended shapes (maj9, m9, 9)')]),
          'guitar.strings': TOP_STRINGS,
          'guitar.frets': frets(2, 6),
          ...laidBack(85),
        },
      },
    ],
  },
  {
    id: 'n2',
    links: [
      { kind: 'listen', label: 'Tom Misch – South of the River' },
      {
        kind: 'watch',
        label: 'Neo-soul chords: triad to 9th',
        query: 'neo soul guitar chords maj9 m9 lesson',
      },
      {
        kind: 'read',
        label: 'Pickup Music: how to play neo-soul chords',
        url: 'https://pickupmusic.com/learning-pathway-post/neo-soul-day-2-how-to-play-neo-soul-chords',
      },
    ],
    steps: [
      'Play each chord as a triad, then add the 7th, then the 9th.',
      'Keep the 7th on top, then the 9th on top.',
    ],
    focus: ['How each added note changes the colour of the chord.'],
    title: 'N2 Triad to 7th to 9th',
    summary:
      'Grow each chord from a triad to a 7th to a 9th, with the 7th and then the 9th on top.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('I-vi', 'I–vi', 'Imaj7:8 vi7:8')]),
          'harmony.key': keys('A D E', 'in order'),
          backing: backing('chords and drone'),
          targets: pool(
            [targets('The 7th on top', ['7']), targets('The 9th on top', ['9'])],
            'in order',
          ),
          voicing: pool([play('Triads'), play('Extended shapes (maj9, m9, 9)')], 'in order'),
          'guitar.strings': strings([2, 3, 4], [1, 2, 3]),
          ...laidBack(80),
        },
      },
    ],
  },
  {
    id: 'n3',
    links: [
      { kind: 'listen', label: 'Jimi Hendrix – Little Wing' },
      { kind: 'listen', label: 'Curtis Mayfield – People Get Ready' },
      {
        kind: 'watch',
        label: 'Hammer-on chord embellishments',
        query: 'neo soul guitar hammer on chord embellishments lesson',
      },
      {
        kind: 'read',
        label: 'Pickup Music: 10 R&B guitar techniques',
        url: 'https://pickupmusic.com/blog/10-must-know-r-b-guitar-techniques',
      },
    ],
    steps: [
      'Hold one chord shape.',
      'Decorate it with the ornament shown, such as a hammer-on from the 6th to the 7th, on beat 2.',
      "Repeat until it's relaxed and in time.",
    ],
    focus: [
      'Ornaments that keep the chord ringing.',
      'Placing the ornament at the same spot each bar.',
    ],
    title: 'N3 Ornaments on a held shape',
    summary:
      'Hold one chord shape and decorate it: hammer from the 6th to the 7th in major, hammer onto the 9th in minor, slide into a target.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('maj7-loop', 'maj7 loop', 'Imaj7:8'),
            prog('m7-loop', 'm7 loop', 'i7:8', { mode: 'minor', scale: 'dorian' }),
          ]),
          'harmony.key': keys('A D E'),
          backing: backing('chords'),
          voicing: pool([
            play('Held shape: hammer from the 6th to the 7th'),
            play('Held shape: hammer onto the 9th'),
            play('Held shape: slide into a target from a half step below'),
          ]),
          'guitar.strings': TOP_STRINGS,
          'guitar.frets': POSITIONS,
          ...laidBack(80),
        },
      },
    ],
  },
  {
    id: 'n4',
    links: [
      { kind: 'listen', label: "Erykah Badu – Didn't Cha Know" },
      {
        kind: 'watch',
        label: 'Diatonic 7th chords on the top strings',
        query: 'neo soul diatonic 7th chords top four strings guitar',
      },
    ],
    steps: [
      'Play the same shape family on each chord of the key, a bar each, along strings 4 to 1.',
      'Keep the top note moving smoothly.',
    ],
    focus: ['Seeing one shape across the whole neck.'],
    title: 'N4 One shape across the neck',
    summary:
      'The same shape family on every chord of the key, a bar each, moving along strings 4 to 1.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('diatonic-7ths', 'Diatonic 7ths', 'Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7 Imaj7'),
          ]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('drums only', 'bass and drums'),
          targets: pool([targets('Top note of each chord', ['7'])]),
          voicing: pool([play('Extended shapes (maj9, m9, 9)')]),
          'guitar.strings': TOP_STRINGS,
          'guitar.frets': WHOLE_NECK,
          ...laidBack(85),
        },
      },
    ],
  },
  // Stage 2: lines, fills and double stops
  {
    id: 'n5',
    links: [
      { kind: 'listen', label: 'Tom Misch – It Runs Through Me' },
      {
        kind: 'watch',
        label: 'Relative minor pentatonic over major',
        query: 'relative minor pentatonic over major progression neo soul guitar',
      },
    ],
    steps: [
      "Play the minor pentatonic rooted on the key's 6th degree.",
      "Land on each chord's root as it arrives.",
    ],
    focus: ['Why the relative-minor pentatonic works over a major loop.'],
    title: 'N5 Relative-minor pentatonic over a major loop',
    summary:
      'Over I–vi–IV–V, play the minor pentatonic rooted on the 6th of the key. Land on each chord’s root as it changes.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('I-vi-IV-V', 'I–vi–IV–V', 'Imaj7 vi7 IVmaj7 V7', { scale: 'minor-pentatonic@6' }),
          ]),
          'harmony.key': keys('A E D B Gb'),
          backing: backing('chords'),
          targets: pool([targets('Roots', ['1'])]),
          'guitar.frets': POSITIONS,
          ...laidBack(85),
        },
      },
    ],
  },
  {
    id: 'n6',
    links: [
      { kind: 'listen', label: 'Jimi Hendrix – Little Wing' },
      { kind: 'listen', label: 'John Mayer – Gravity' },
      {
        kind: 'watch',
        label: 'Chord and fill playing',
        query: 'chord fill playing neo soul guitar lesson Hendrix',
      },
    ],
    steps: [
      'Stab the chord on beat 1.',
      'Fill the rest of the bar with a short pentatonic phrase.',
      'Land the fill on a chord tone of the next chord.',
    ],
    focus: ['Switching between rhythm and lead without dropping the time.'],
    title: 'N6 Stab and fill',
    summary:
      'Stab the chord on beat 1, then fill with a pentatonic phrase that lands on a chord tone of the next chord. The band leaves the chords to you.',
    formats: [
      {
        pools: {
          'harmony.what': pool([loops[0]!, loops[1]!]),
          'harmony.key': keys('A E D G C'),
          backing: backing('bass and drums'),
          targets: pool([targets('A chord tone of the next chord', ['1', '3', '5'])]),
          voicing: pool([play('Extended shapes (maj9, m9, 9)')]),
          'guitar.strings': strings([2, 3, 4], [1, 2, 3]),
          ...laidBack(88, 0.58),
        },
      },
    ],
  },
  {
    id: 'n7',
    links: [
      { kind: 'listen', label: 'Jimi Hendrix – The Wind Cries Mary' },
      { kind: 'listen', label: 'Curtis Mayfield – Move On Up' },
      {
        kind: 'watch',
        label: 'Thumb-over chord shapes',
        query: 'thumb over chord shapes Hendrix guitar lesson',
      },
      {
        kind: 'read',
        label: 'Premier Guitar: Hendrix rhythm guitar',
        url: 'https://www.premierguitar.com/lessons/rhythm/jimi-hendrix-rhythm-guitar?rebelltitem=15',
      },
    ],
    steps: [
      'Fret the root with your thumb on string 6, and the chord on the higher strings.',
      'Add pentatonic embellishments, moving from a chord tone to the next scale note.',
    ],
    focus: ['The Hendrix and Mayfield way of playing chords and melody together.'],
    title: 'N7 Thumb-over shapes',
    summary:
      'Root with the thumb on string 6, chord on top, and pentatonic embellishments from a chord tone to the next scale note.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('I-IV-V', 'I–IV–V', 'I IV V IV'),
            prog('i-iv-v', 'i–iv–v', 'i7 iv7 v7 iv7', { mode: 'minor' }),
          ]),
          'harmony.key': keys('E A D G'),
          backing: backing('chords'),
          voicing: pool([play('Thumb-over shapes')]),
          'guitar.strings': strings([1, 2, 3, 4, 5, 6]),
          ...feel({ genre: 'neo-soul', tempo: 84, swing: 0.5, unit: 16 }),
        },
      },
    ],
  },
  {
    id: 'n8',
    links: [
      { kind: 'listen', label: 'Jimi Hendrix – Little Wing' },
      {
        kind: 'watch',
        label: 'Double stops in 3rds',
        query: 'double stops thirds neo soul guitar lesson',
      },
    ],
    steps: [
      'Play the major scale harmonised in 3rds on the dealt string pair.',
      "At each chord change, land the pair whose lower note is the chord's 3rd.",
    ],
    focus: ['Two-note shapes that move smoothly through the key.'],
    title: 'N8 Double stops in 3rds',
    summary:
      'The major scale harmonised in 3rds over a I–IV vamp. Land the pair whose lower note is the chord’s 3rd on each change.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('I-IV', 'I–IV vamp', 'Imaj7:8 IVmaj7:8')]),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths'),
          backing: backing('bass and drums'),
          targets: pool([targets('3rds', ['3'])]),
          voicing: pool([play('Double stops in 3rds')]),
          'guitar.strings': stringsInOrder([2, 3], [3, 4], [1, 2]),
          'guitar.frets': WHOLE_NECK,
          ...laidBack(90),
        },
      },
    ],
  },
  {
    id: 'n9',
    links: [
      { kind: 'listen', label: "Otis Redding – (Sittin' On) The Dock of the Bay" },
      {
        kind: 'watch',
        label: 'Double stops in 6ths',
        query: 'sixths double stops soul guitar lesson',
      },
    ],
    steps: [
      'Play the scale in 6ths on skipped strings, then in 4ths.',
      'Land on chord tones at each change.',
    ],
    focus: ['The open, gospel-like sound of 6ths.'],
    title: 'N9 Double stops in 4ths and 6ths',
    summary: 'The same vamp in 6ths on skipped string pairs, then 4ths, landing on chord tones.',
    formats: [
      {
        pools: {
          'harmony.what': pool([prog('I-IV', 'I–IV vamp', 'Imaj7:8 IVmaj7:8')]),
          'harmony.key': keys(ALL_KEYS, 'shuffle'),
          backing: backing('bass and drums'),
          targets: pool([targets('Chord tones', ['1', '3', '5', '7'])]),
          voicing: pool([play('Double stops in 6ths'), play('Double stops in 4ths')]),
          'guitar.strings': strings([1, 3], [2, 4], [3, 5]),
          ...laidBack(88),
        },
      },
    ],
  },
  // Stage 3: progression vocabulary
  {
    id: 'n10',
    links: [
      { kind: 'listen', label: "D'Angelo – Brown Sugar" },
      { kind: 'listen', label: 'Jill Scott – A Long Walk' },
      {
        kind: 'watch',
        label: 'Neo-soul chord progressions',
        query: 'neo soul chord progressions guitar',
      },
      {
        kind: 'read',
        label: 'Pickup Music: 10 essential neo-soul progressions',
        url: 'https://www.pickupmusic.com/blog/10-essential-neo-soul-chord-progressions-for-guitarists',
      },
    ],
    steps: [
      "Learn the loop's chords in the dealt key.",
      'Keep the 7th of each chord on top.',
      'Vary the voicing each time the loop repeats.',
    ],
    focus: ['Knowing the classic loops in every key.'],
    title: 'N10 Ten progressions in all keys',
    summary:
      'One of ten classic loops per drill, two passes in each key round the cycle of 4ths. Keep the 7th of each chord on top.',
    formats: [
      {
        pools: {
          'harmony.what': pool(loops),
          'harmony.key': keys(ALL_KEYS, 'cycle of 4ths', 2),
          backing: backing('chords'),
          targets: pool([targets('7ths', ['7'])]),
          voicing: pool([play('Extended shapes (maj9, m9, 9)')]),
          'guitar.strings': strings([1, 2, 3, 4], [2, 3, 4, 5]),
          ...laidBack(85),
        },
      },
    ],
  },
  {
    id: 'n11',
    links: [
      { kind: 'listen', label: 'Stevie Wonder – Overjoyed' },
      {
        kind: 'watch',
        label: 'Borrowed iv chord (modal mixture)',
        query: 'borrowed iv chord minor iv modal mixture guitar',
      },
    ],
    steps: [
      'Play the progression and find the borrowed iv chord.',
      'Bring out its ♭3, the note from the minor key.',
    ],
    focus: ['The bittersweet sound of the borrowed iv chord.'],
    title: 'N11 Modal mixture',
    summary:
      'Borrow the iv chord from the minor key. Its ♭3 is the note that colours the progression.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('IV-iv-I', 'IV–iv–I', 'IVmaj7:8 iv6:8 Imaj7:16'),
            prog('ii-iv-V', 'ii–iv–V', 'ii7:8 iv6:8 V7:16'),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          'guitar.strings': TOP_STRINGS,
          ...laidBack(80),
        },
      },
    ],
  },
  {
    id: 'n12',
    links: [
      { kind: 'listen', label: 'Robert Glasper – Afro Blue' },
      {
        kind: 'watch',
        label: 'Quartal chords on guitar',
        query: 'quartal chords guitar neo soul lesson',
      },
      {
        kind: 'read',
        label: 'Premier Guitar: chromatic quartals',
        url: 'https://www.premierguitar.com/articles/21102-rhythm-rules-chromatic-quartals',
      },
    ],
    steps: [
      'Stack 4ths on the top strings over the drone.',
      'Move the stack through the scale, then slide the lower notes chromatically under a fixed top note.',
    ],
    focus: ['The floating, unresolved sound of quartal harmony.'],
    title: 'N12 Quartals over a pedal',
    summary:
      'Stacks of 4ths moving through the scale over one bass note, then sliding the lower voices chromatically under a fixed top note.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            { kind: 'scale', scale: 'dorian' },
            { kind: 'scale', scale: 'mixolydian' },
          ]),
          'harmony.key': keys('D E A'),
          backing: backing('drone'),
          voicing: pool([play('Quartal stacks')]),
          'guitar.strings': strings([2, 3, 4], [1, 2, 3]),
          ...laidBack(80),
        },
      },
    ],
  },
  {
    id: 'n13',
    links: [
      { kind: 'listen', label: 'Tom Misch – Disco Yes' },
      {
        kind: 'watch',
        label: 'Neo-soul lead lines over progressions',
        query: 'neo soul guitar lead lines over chord progression lesson',
      },
      {
        kind: 'read',
        label: 'Fundamental Changes: neo-soul guitar',
        url: 'https://www.fundamental-changes.com/neo-soul-guitar-lesson/',
      },
    ],
    steps: [
      "Play lines from the key's scale over the loop.",
      "Land on each chord's 3rd as it arrives, connecting two positions.",
    ],
    focus: ['Following the changes with a single line.'],
    title: 'N13 Major and minor lines over loops',
    summary:
      'Lines from the key’s scale over ii–V–I and I–vi–IV–V, joining two positions, landing on each 3rd.',
    formats: [
      {
        pools: {
          'harmony.what': pool([loops[0]!, loops[1]!]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          'guitar.frets': POSITIONS,
          ...laidBack(90, 0.6),
        },
      },
    ],
  },
  // Stage 4: gospel colours
  {
    id: 'n14',
    links: [
      { kind: 'listen', label: 'Donny Hathaway – A Song for You' },
      {
        kind: 'watch',
        label: 'Gospel passing chords',
        query: 'gospel passing chords guitar lesson',
      },
      {
        kind: 'read',
        label: 'PianoGroove: gospel passing chords',
        url: 'https://pianogroove.com/blues-piano-lessons/gospel-passing-chords-substitutions/',
      },
      {
        kind: 'read',
        label: 'Hear and Play: passing chords',
        url: 'https://hearandplay.com/main/two-important-passing-chords-to-major-and-minor-chords/',
      },
    ],
    steps: [
      'Play the progression, slowly at first.',
      'Notice the passing chord between the main chords.',
      'Land on the 3rd of I after each passing chord.',
    ],
    focus: ['How passing chords create movement toward I.'],
    title: 'N14 Passing chords',
    summary:
      'A diminished passing chord from IV back to I, a sus on IV, and a tritone-substitute dominant before I.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            prog('dim-passing', 'IV–♯iv°7–I', 'Imaj7 IVmaj7 #iv°7 Imaj7'),
            prog('sus-tritone', 'IVsus–♭II7–I', 'Imaj7 IV7sus4 bII7 Imaj7'),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('3rds', ['3'])]),
          voicing: pool([play('Rootless dim7 and sus shapes')]),
          'guitar.strings': TOP_STRINGS,
          ...laidBack(75, 0.58),
        },
      },
    ],
  },
  {
    id: 'n15',
    links: [
      { kind: 'listen', label: 'Robert Glasper Experiment – Black Radio' },
      {
        kind: 'watch',
        label: 'Altered dominant in neo-soul',
        query: 'altered dominant minor ii V i neo soul guitar',
      },
    ],
    steps: [
      'Play the minor ii–V–i with 9th chords.',
      'On the altered dominant, lean on the ♭9 or ♯9.',
      'Land on the 9 of the i chord.',
    ],
    focus: ['Tension and release with neo-soul colours.'],
    title: 'N15 Minor ii–V–i with an altered dominant',
    summary:
      '9th chords in minor, with an altered dominant. Use its ♭9 or ♯9, and land on the 9 of the i.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            scaled('minor-alt', 'm9–7alt–m9', 'i9:8=aeolian V7alt:8=altered i9:16=aeolian', {
              mode: 'minor',
            }),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          targets: pool([targets('♭9, ♯9 and 9', ['b9', '#9', '9'])]),
          'guitar.frets': POSITIONS,
          ...laidBack(80),
        },
      },
    ],
  },
  {
    id: 'n16',
    links: [
      { kind: 'listen', label: 'Tom Misch – Lost in Paris' },
      {
        kind: 'watch',
        label: 'Chord melody inside solos',
        query: 'neo soul guitar chords inside solo lesson',
      },
    ],
    steps: [
      'Solo over the loop.',
      'At each chord change, play a chord voicing with your melody note on top.',
    ],
    focus: ['Mixing chords and single notes in one part.'],
    title: 'N16 Chords inside solos',
    summary: 'Solo over a loop, and put a melody note on top of a chord voicing at each change.',
    formats: [
      {
        pools: {
          'harmony.what': pool(loops),
          'harmony.key': keys('A E D G C'),
          backing: backing('bass and drums'),
          targets: pool([targets('A melody note on top of each chord', ['1', '3', '5', '7'])]),
          'guitar.strings': TOP_STRINGS,
          ...laidBack(85),
        },
      },
    ],
  },
  // Stage 5: styles and performance
  {
    id: 'n17',
    links: [
      { kind: 'listen', label: "Wes Montgomery – Bumpin' on Sunset" },
      { kind: 'watch', label: 'Melanie Faye style', query: 'Melanie Faye guitar style lesson' },
      {
        kind: 'read',
        label: 'Guitar World: play like Melanie Faye',
        url: 'https://www.guitarworld.com/lessons/how-to-play-guitar-like-melanie-faye',
      },
    ],
    steps: [
      'Try the style shown, such as flutter chords, double-stop waves or octaves, over the vamp.',
    ],
    focus: ["One player's signature sound, as a study."],
    title: 'N17 Style studies',
    summary:
      'Optional studies, one player’s idea each: flutter chords, double-stop waves around a chord, octaves, and triads.',
    formats: [
      {
        pools: {
          'harmony.what': pool([loops[7]!, loops[0]!]),
          'harmony.key': keys('E A D'),
          backing: backing('chords'),
          voicing: pool([
            play('Flutter chords'),
            play('Double-stop waves'),
            play('Octaves'),
            play('Triads'),
          ]),
          ...laidBack(82),
        },
      },
    ],
  },
  {
    id: 'n18',
    links: [
      { kind: 'listen', label: "D'Angelo – Voodoo" },
      { kind: 'listen', label: 'Hiatus Kaiyote – Nakamarra' },
      {
        kind: 'watch',
        label: 'Neo-soul rhythm guitar parts',
        query: 'neo soul rhythm guitar part arrangement lesson',
      },
      {
        kind: 'read',
        label: 'Pickup Music: neo-soul pathway',
        url: 'https://www.pickupmusic.com/guitar/guitar-classes/neo-soul-pathway',
      },
    ],
    steps: [
      'Play the loop as a performance: verse and chorus.',
      'Shape it: sparse in the verse, fuller in the chorus.',
    ],
    focus: ['Making a part that serves a song.'],
    title: 'N18 Performance loops',
    summary: 'Longer loops with a verse and a chorus. Play the whole thing as a performance.',
    formats: [
      {
        pools: {
          'harmony.what': pool([
            tune('verse-chorus', 'Verse and chorus', ['A', 'A', 'B', 'B'], {
              A: 'vi7:8 IVmaj7:8 Imaj7:8 V7:8',
              B: 'IVmaj7:8 V7:8 iii7:8 vi7:8',
            }),
            tune(
              'minor-loop',
              'Minor loop',
              ['A', 'B'],
              { A: 'i9:8 iv9:8 i9:8 v7:8', B: 'bVImaj7:8 bVII7:8 i9:16' },
              { mode: 'minor' },
            ),
          ]),
          'harmony.key': keys(ALL_KEYS),
          backing: backing('chords'),
          ...laidBack([78, 92]),
        },
      },
    ],
  },
];

export const neoSoul: CurriculumPlugIn = {
  kind: 'curriculum',
  id: 'neo-soul',
  title: 'Neo-soul',
  source: 'Synthesised from Pickup Music, The Neo-Soul Guitar Book and others; see docs/research',
  lessons,
};
