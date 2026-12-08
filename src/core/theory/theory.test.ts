import { describe, expect, it } from 'vitest';
import {
  modeTonic,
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
