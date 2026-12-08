import { describe, expect, it } from 'vitest';
import {
  chordOf,
  resolveFunction,
  shiftKey,
  chordOn,
  chordSymbol,
  degree,
  modeTonic,
  nameScale,
  parentOf,
  note,
  noteName,
  pitchClass,
  scaleType,
  spellScale,
  spellTonic,
  transpose,
  SCALES,
} from '.';

const names = (root: string, id: string) =>
  spellScale(note(root), scaleType(id))
    .map((n) => n.name)
    .join(' ');

describe('notes', () => {
  it('keeps enharmonic spellings distinct', () => {
    expect(pitchClass(note('Gb'))).toBe(pitchClass(note('F#')));
    expect(noteName(note('Gb'))).toBe('G♭');
    expect(noteName(note('F#'))).toBe('F♯');
  });

  it('transposes by letter steps and semitones', () => {
    expect(noteName(transpose(note('E'), { steps: 2, semitones: 3 }))).toBe('G');
    expect(noteName(transpose(note('E'), { steps: 1, semitones: 3 }))).toBe('F𝄪');
  });

  it('rejects text that is not a note', () => {
    expect(() => note('H')).toThrow();
  });
});

describe('scales', () => {
  it('spells modes with one letter per degree', () => {
    expect(names('D', 'dorian')).toBe('D E F G A B C');
    expect(names('Eb', 'lydian')).toBe('E♭ F G A B♭ C D');
    expect(names('F#', 'locrian')).toBe('F♯ G A B C D E');
    expect(names('C', 'altered')).toBe('C D♭ E♭ F♭ G♭ A♭ B♭');
  });

  it('names each note with its degree', () => {
    const notes = spellScale(note('A'), scaleType('mixolydian'));
    expect(notes.find((n) => n.name === 'G')?.degree).toBe('♭7');
  });

  it('spells every scale in every key without crashing', () => {
    for (const type of SCALES) {
      for (let pc = 0; pc < 12; pc++) {
        const tonic = spellTonic(pc, type);
        const notes = spellScale(tonic, type);
        expect(notes[0]?.note).toEqual(tonic);
      }
    }
  });

  it('spells tonics with the fewest accidentals', () => {
    expect(noteName(spellTonic(3, scaleType('dorian')))).toBe('E♭');
    expect(noteName(spellTonic(6, scaleType('lydian')))).toBe('G♭');
    expect(noteName(spellTonic(1, scaleType('aeolian')))).toBe('C♯');
  });

  it('finds the modes of a parent scale', () => {
    const { tonic, type } = modeTonic(note('C'), 'major', 2);
    expect(noteName(tonic)).toBe('D');
    expect(type.name).toBe('Dorian');
    expect(noteName(modeTonic(note('C'), 'major', 7).tonic)).toBe('B');
  });
});

describe('naming scales (FR-32)', () => {
  const named = (formula: string) => nameScale(formula.split(' ').map(degree)).name;
  it('names exact scales', () => {
    expect(named('1 2 b3 4 5 6 b7')).toBe('Dorian');
    expect(named('1 b3 4 5 b7')).toBe('Minor pentatonic');
  });
  it('names an edited scale by its nearest scale and alterations', () => {
    expect(named('1 2 b3 #4 5 6 b7')).toBe('Dorian ♯4');
  });
  it('finds the parent of a mode', () => {
    const p = parentOf(note('D'), scaleType('dorian'))!;
    expect(noteName(p.parentKey)).toBe('C');
    expect(p.mode).toBe(2);
  });
});

describe('chords (FR-12)', () => {
  it('builds a ii–V–I in C Ionian', () => {
    const c = note('C');
    const ionian = scaleType('ionian');
    expect([1, 4, 0].map((i) => chordSymbol(chordOn(c, ionian, i)))).toEqual([
      'Dm7',
      'G7',
      'Cmaj7',
    ]);
    expect([1, 4, 0].map((i) => chordOn(c, ionian, i).numeral)).toEqual(['ii7', 'V7', 'Imaj7']);
  });
  it('names chords from a pentatonic sensibly', () => {
    expect(chordSymbol(chordOn(note('A'), scaleType('minor-pentatonic'), 0))).toBe('Am7');
  });
  it('spells chords from a quality', () => {
    expect(chordOf(note('Bb'), 'm7').notes.map((n) => n.name)).toEqual(['B♭', 'D♭', 'F', 'A♭']);
  });
});

describe('chord functions (K2)', () => {
  const sym = (fn: string, key: string) => chordSymbol(resolveFunction(fn, note(key)));
  it('resolves numerals in any key', () => {
    expect(['ii7', 'V7', 'Imaj7'].map((f) => sym(f, 'F'))).toEqual(['Gm7', 'C7', 'Fmaj7']);
    expect(['iiø7', 'V7b9', 'im6'].map((f) => sym(f, 'A'))).toEqual(['Bm7♭5', 'E7♭9', 'Am6']);
  });
  it('resolves secondary dominants and borrowed chords', () => {
    expect(sym('V7/ii', 'C')).toBe('A7');
    expect(sym('iv6', 'C')).toBe('Fm6');
    expect(sym('bII7', 'C')).toBe('D♭7');
    expect(sym('bVIImaj7', 'Eb')).toBe('D♭maj7');
  });
  it('moves a key partway', () => {
    expect(noteName(shiftKey(note('C'), 'bII'))).toBe('D♭');
  });
});
