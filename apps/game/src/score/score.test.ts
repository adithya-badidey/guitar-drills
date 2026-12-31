import { describe, expect, it } from 'vitest';
import { freshPage } from './fresh';
import { LEVELS } from './levels';
import { homeOf, parsePitch, parseScore, type ScoreText } from './notation';
import {
  finish,
  levelOf,
  mastery,
  need,
  newProgress,
  nextStep,
  remember,
  starsFor,
} from './progress';
import { Reader } from './reader';
import { tellStory } from './story';

const text = (music: string, more: Partial<ScoreText> = {}): ScoreText => ({
  meter: '4/4',
  sharps: 0,
  tempo: 60,
  chords: 'C',
  music,
  ...more,
});

describe('notation', () => {
  it('sounds an octave below what is written, as guitar does', () => {
    expect(parsePitch('E3')).toMatchObject({ midi: 40, step: -7 });
    expect(parsePitch('E4')).toMatchObject({ midi: 52, step: 0 });
    expect(parsePitch('E5')).toMatchObject({ midi: 64, step: 7 });
    expect(homeOf(parsePitch('F5').midi)).toEqual({ string: 1, fret: 1 });
    expect(homeOf(parsePitch('A4').midi)).toEqual({ string: 3, fret: 2 });
  });
  it('shows a sharp only where the key and the bar need it', () => {
    const signs = (m: string, sharps = 0) =>
      parseScore(text(m, { sharps })).marks.map((n) => n.accidentals[0]);
    expect(signs('F#5q F#5q F5q F5q | F5q F#5q C5h')).toEqual([
      '#',
      null,
      'n',
      null,
      null,
      '#',
      null,
    ]);
    expect(signs('F#5q F5q F#5h', 1)).toEqual([null, 'n', '#']);
    expect(signs('Bb4h B4h', -1)).toEqual([null, 'n']);
  });
  it('joins eighths within a beat, and ties into one note', () => {
    const s = parseScore(text('C5e D5e E5q. F5e~ F5q'));
    expect(s.marks.map((m) => m.beam)).toEqual([1, 1, null, null, null]);
    expect(s.notes.map((n) => n.beats)).toEqual([0.5, 0.5, 1.5, 1.5]);
    const six = parseScore(text('C5e D5e E5e C5e D5e E5e', { meter: '6/8' }));
    expect(six.marks.map((m) => m.beam)).toEqual([1, 1, 1, 2, 2, 2]);
  });
  it('refuses a bar of the wrong length', () => {
    expect(() => parseScore(text('C5q C5q'))).toThrow(/Bar 1/);
  });
});

describe('levels', () => {
  it.each(LEVELS.map((l) => [l.place, l] as const))('%s can be read and played', (_, level) => {
    const s = parseScore(level);
    expect(s.bars % 2).toBe(0);
    expect(level.chords.trim().split(/\s+/)).toHaveLength(s.bars);
    for (const n of s.notes) {
      const homes = n.pitches.map((p) => homeOf(p.midi));
      for (const h of homes) expect(h.fret).toBeLessThanOrEqual(5);
      expect(new Set(homes.map((h) => h.string)).size).toBe(homes.length);
    }
    const written = new Set(s.notes.flatMap((n) => n.pitches.map((p) => p.midi)));
    for (const f of level.fresh) expect(written).toContain(parsePitch(f).midi);
    expect(level.pool).toContain(level.home);
  });
  it('writes fresh pages that are always valid, varied, and end at home', () => {
    for (const level of LEVELS) {
      const pages = Array.from({ length: 60 }, () => freshPage(level, () => 0.5));
      for (const p of pages) {
        expect(p.bars).toBe(8);
        for (const n of p.notes)
          expect(new Set(n.pitches.map((x) => homeOf(x.midi).string)).size).toBe(n.pitches.length);
      }
      const tunes = pages.map((p) => p.notes.map((n) => n.pitches[0]!.midi).join());
      expect(new Set(tunes).size).toBeGreaterThan(55);
    }
  });
  it('gives you more of the notes you miss', () => {
    const level = LEVELS[2]!;
    const weak = parsePitch('A4').midi;
    const share = (need: (m: number) => number) => {
      const notes = Array.from({ length: 80 }, () => freshPage(level, need)).flatMap(
        (p) => p.notes,
      );
      return notes.filter((n) => n.pitches[0]!.midi === weak).length / notes.length;
    };
    expect(share((m) => (m === weak ? 1 : 0.1))).toBeGreaterThan(share(() => 0.1) * 1.4);
  });
});

describe('reading in time', () => {
  const page = parseScore(text('C5q D5q E5q F5q | C5e C5e C5q E4+G4h'));
  const m = (p: string) => parsePitch(p).midi;
  it('accepts the right pitch near its beat, in the right octave only', () => {
    const r = new Reader(page, 1, false);
    expect(r.play(m('C5'), 0.05)).toMatchObject({ kind: 'hit', perfect: true });
    expect(r.play(m('D4'), 1)).toMatchObject({ kind: 'wrong', octave: true, way: 1 });
    expect(r.play(m('D5'), 1.15)).toMatchObject({ kind: 'hit', perfect: false });
    expect(r.play(m('E5'), 2.3)).toMatchObject({ kind: 'wrong' });
    expect(r.advance(2.3)).toHaveLength(0);
    expect(r.advance(2.5).map((n) => n.index)).toEqual([2]);
    expect(r.streak).toBe(0);
  });
  it('keeps repeated notes apart, and ignores one string speaking twice', () => {
    const r = new Reader(page, 0.6, false);
    for (const b of [4, 4.5, 5]) expect(r.play(m('C5'), b)).toMatchObject({ kind: 'hit' });
    expect(r.play(m('C5'), 5.05)).toBeNull();
    expect(r.strays).toEqual([]);
  });
  it('takes health for a miss, gives some back for a hit, and knocks you out at none', () => {
    const r = new Reader(page, 1, false);
    r.advance(0.5);
    expect(r.hp).toBe(88);
    r.play(m('D5'), 1.15);
    expect(r.hp).toBe(94);
    r.play(m('E5'), 2);
    expect(r.hp).toBe(100);
    const long = parseScore(text(Array(6).fill('C5q C5q C5q C5q').join(' | ')));
    const lost = new Reader(long, 1, false);
    lost.advance(8.5);
    expect([lost.down, lost.hp]).toEqual([true, 0]);
    const walking = new Reader(long, 1, true);
    for (let i = 0; i < 24; i++) {
      walking.play(61, 0);
      walking.play(61, 0);
      walking.play(60, 0);
    }
    expect(walking.down).toBe(false);
  });
  it('forgives the start of a slide', () => {
    const r = new Reader(page, 1, false);
    r.play(m('B4'), 0);
    r.forgive(0, m('B4'));
    expect(r.strays).toEqual([]);
    r.play(m('C5'), 0.1);
    expect(r.tries[0]).toMatchObject({ state: 'hit', clean: true });
  });
  it('needs every note of a chord', () => {
    const r = new Reader(page, 1, false);
    expect(r.play(m('E4'), 6)).toMatchObject({ kind: 'part' });
    expect(r.play(m('G4'), 6.04)).toMatchObject({ kind: 'hit' });
  });
  it('scores a perfect page as 100, and lists what was missed', () => {
    const r = new Reader(page, 1, false);
    for (const n of page.notes) for (const p of n.pitches) r.play(p.midi, n.beat);
    expect([r.percent, r.trouble()]).toEqual([100, []]);
    const bad = new Reader(page, 1, false);
    bad.advance(20);
    expect(bad.percent).toBe(0);
    expect(bad.trouble()[0]).toMatchObject({ name: 'C', count: 4 });
  });
});

describe('walking', () => {
  it('waits for the right note and counts only first tries', () => {
    const page = parseScore(text('C5q D5q E5h'));
    const r = new Reader(page, 1, true);
    r.play(60, 0);
    expect(r.play(64, 0)).toMatchObject({ kind: 'wrong', way: -1 });
    expect(r.advance(50)).toEqual([]);
    expect(r.play(62, 0)).toMatchObject({ kind: 'hit' });
    r.helped(2);
    r.play(64, 0);
    expect([r.cursor, r.percent]).toEqual([3, 33]);
  });
});

describe('progress', () => {
  it('gives stars for reading, capped by speed', () => {
    expect([59, 60, 80, 95].map((p) => starsFor(p, 'full'))).toEqual([0, 1, 2, 3]);
    expect([starsFor(100, 'walk'), starsFor(100, 'slow')]).toEqual([1, 2]);
  });
  it('remembers notes and bests', () => {
    const p = newProgress();
    for (let i = 0; i < 3; i++) remember(p, 60, false);
    for (let i = 0; i < 20; i++) remember(p, 64, true);
    expect(need(p, 60)).toBeGreaterThan(need(p, 64));
    expect([mastery(p, 60), mastery(p, 64), mastery(p, 1)]).toEqual([1, 4, 0]);
    const r = { percent: 90, score: 500, speed: 'full', page: false } as const;
    expect(finish(p, 'a', r)).toBe(false);
    expect(finish(p, 'a', { ...r, percent: 70, score: 900, page: true })).toBe(true);
    expect(levelOf(p, 'a')).toEqual({ best: 90, stars: 2, score: 900, pages: 1 });
  });
});

describe('the story', () => {
  it('ends with a boss, changes scene, and is different every time', () => {
    const told = new Set<string>();
    for (const level of LEVELS) {
      const page = parseScore(level);
      const rows = page.bars / 2;
      for (let i = 0; i < 20; i++) {
        const { scenes, acts } = tellStory(page, rows);
        told.add(JSON.stringify([scenes, acts]));
        expect([scenes.length, acts.length]).toEqual([rows, page.notes.length]);
        expect([scenes[0], scenes.at(-1)]).toEqual(['foot', 'boss']);
        scenes.forEach((s, r) => expect(s).not.toBe(scenes[r - 1]));
        acts.forEach((a, n) => {
          expect(a.attack).not.toBe(acts[n - 1]?.attack);
          const long = page.notes[n]!.beats >= 3;
          if (long) expect(['stomp', 'barrage']).toContain(a.stunt);
          else expect(a.stunt).not.toBe('stomp');
        });
      }
    }
    expect(told.size).toBe(LEVELS.length * 20);
  });
});

describe('what to do next', () => {
  const step = (
    speed: 'walk' | 'slow' | 'full',
    percent: number,
    page = false,
    next: string | null = 'Beach',
  ) => {
    const s = nextStep({ speed, percent, page, next });
    return [s.go, s.speed];
  };
  it('climbs from walking to the band, to full speed, to new music, to the next level', () => {
    expect(step('walk', 70)).toEqual(['replay', 'slow']);
    expect(step('slow', 85)).toEqual(['replay', 'full']);
    expect(step('full', 85)).toEqual(['fresh', 'full']);
    expect(step('full', 85, true)).toEqual(['next', 'walk']);
    expect(step('full', 85, true, null)).toEqual(['fresh', 'full']);
  });
  it('steps down when it was too hard, and repeats when it was close', () => {
    expect(step('full', 40)).toEqual(['replay', 'slow']);
    expect(step('slow', 40)).toEqual(['replay', 'walk']);
    expect(step('slow', 70)).toEqual(['replay', 'slow']);
  });
});
