import { describe, expect, it } from 'vitest';
import { agrees, arrange, tuneAt } from './counterpoint';
import { freshPage } from './fresh';
import { LEVELS, songPage } from './levels';
import { homeOf, parsePitch, parseScore, type ScoreText } from './notation';
import {
  cleared,
  finish,
  levelOf,
  mastery,
  need,
  newProgress,
  nextBoss,
  nextStep,
  remember,
  stageFor,
  type StageName,
} from './progress';
import { DANCERS, Reader } from './reader';
import { ROUTINES, tellStory } from './story';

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
  it.each(LEVELS.map((l) => [l.place, l] as const))('%s has three songs to play', (_, level) => {
    const written = new Set<number>();
    const pool = level.pool.flatMap((p) => p.split('+')).map((p) => parsePitch(p).midi);
    level.songs.forEach((song, i) => {
      for (const [music, chords] of song.parts)
        expect([song.name, music.split('|').length, chords.split(' ').length]).toEqual([
          song.name,
          8,
          8,
        ]);
      const s = songPage(level, i);
      expect(s.bars).toBe(24);
      for (const n of s.notes) {
        const homes = n.pitches.map((p) => homeOf(p.midi));
        for (const h of homes) expect(h.fret).toBeLessThanOrEqual(5);
        expect(new Set(homes.map((h) => h.string)).size).toBe(homes.length);
        for (const p of n.pitches) {
          written.add(p.midi);
          // Nothing outside what the section practises.
          expect(p.midi).toBeGreaterThanOrEqual(Math.min(...pool));
          expect(p.midi).toBeLessThanOrEqual(Math.max(...pool));
        }
      }
    });
    for (const f of level.fresh) expect(written).toContain(parsePitch(f).midi);
    expect(level.pool).toContain(level.home);
  });
  it('has thirty-six different songs', () => {
    const all = LEVELS.flatMap((l) => l.songs);
    expect(new Set(all.map((s) => s.name)).size).toBe(36);
    expect(new Set(all.map((s) => s.parts[0]![0])).size).toBe(36);
  });
  it('writes fresh pages that are always valid, varied, and end at home', () => {
    for (const level of LEVELS) {
      const pages = Array.from({ length: 60 }, () => freshPage(level, () => 0.5));
      for (const p of pages) {
        expect(p.bars).toBe(16);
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
  it('takes health for a miss, gives some back for a hit, and puts the lights out at none', () => {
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
      walking.play(61, 0, i * 3);
      walking.play(61, 0, i * 3 + 1);
      walking.play(60, 0, i * 3 + 2);
    }
    expect(walking.down).toBe(false);
  });
  it('gives nothing for strumming the right note along with others', () => {
    const open = ['E3', 'A3', 'D4', 'G4', 'B4', 'E5'].map(m);
    const song = parseScore(text(Array(8).fill('G4q B4q E5q B4q').join(' | ')));
    for (const waits of [false, true])
      for (const strings of [open, [...open].reverse(), open.slice(3), open.slice(3).reverse()]) {
        const r = new Reader(song, 0.8, waits);
        for (const n of song.notes) {
          strings.forEach((midi, i) => r.play(midi, n.beat + i * 0.015, n.beat * 0.8 + i * 0.012));
          r.advance(n.beat + 0.6);
          if (r.down) break;
        }
        expect(r.percent).toBe(0);
        expect(r.down).toBe(!waits);
      }
  });
  it('costs health for every wrong note, and no more than a miss for one in its place', () => {
    const r = new Reader(page, 1, false);
    r.play(m('B4'), 0);
    expect(r.hp).toBe(94);
    r.advance(0.5);
    expect(r.hp).toBe(88);
    r.play(m('D5'), 1);
    expect(r.hp).toBe(96);
    // A second string in the same stroke takes back what the note gave, and more.
    r.play(m('G5'), 1.03);
    expect([r.hp, r.streak, r.tries[1]!.clean, r.percent]).toEqual([82, 0, false, 0]);
    // The last note speaking again is no mistake.
    expect(r.play(m('D5'), 1.4)).toBeNull();
    expect(r.hp).toBe(82);
    expect(r.play(m('E5'), 2)).toMatchObject({ kind: 'hit', perfect: true });
  });
  it('forgives the start of a slide', () => {
    const r = new Reader(page, 1, false);
    r.play(m('B4'), 0);
    r.forgive(0, m('B4'));
    expect(r.hp).toBe(100);
    expect(r.strays).toEqual([]);
    r.play(m('C5'), 0.1);
    expect(r.tries[0]).toMatchObject({ state: 'hit', clean: true });
  });
  it('checks how long notes are held, by their written length', () => {
    const long = parseScore(text('C5h D5h | E5q rq F5h | G5e A5e B4q C5h'));
    const r = new Reader(long, 1, false, 60);
    const play = (p: string, from: number, to: number) => {
      const h = r.play(m(p), from);
      if (h?.kind === 'hit') r.release(h.note.index, to);
      return r.hold(h!.note, to + 0.3);
    };
    expect(play('C5', 0, 1.8)).toBe('full');
    expect(play('D5', 2, 3)).toBe('short');
    expect(play('E5', 4, 5.9)).toBe('over');
    expect(play('F5', 6.1, 7.8)).toBe('full');
    expect(play('G5', 8, 8.1)).toBeNull();
    expect(r.held()).toEqual([
      { beats: 2, right: 2, of: 3 },
      { beats: 1, right: 0, of: 1 },
    ]);
    const { hp } = r;
    expect(r.holds(9).map((h) => h.hold)).toEqual(['full', 'short', 'over', 'full']);
    expect([r.holds(9), r.hp]).toEqual([[], hp]);
  });
  it('asks no more of a hold than the pickup can follow, and nothing if that is unknown', () => {
    const long = parseScore(text('C5w'));
    const hold = (follows: number | null, until: number | null, now: number) => {
      const r = new Reader(long, 1, false, follows);
      r.play(m('C5'), 0);
      r.release(0, until);
      return r.hold(long.notes[0]!, now);
    };
    expect([hold(60, 1, 2), hold(1, 1, 2), hold(1, 0.5, 2)]).toEqual(['short', 'full', 'short']);
    expect([hold(null, 1, 2), hold(0, 1, 2)]).toEqual([null, null]);
    expect([hold(60, null, 1), hold(60, 1, 1.1)]).toEqual(['ringing', 'ringing']);
  });
  it('gives full marks only for notes held to 80% of their length', () => {
    const long = parseScore(text('C5h D5h | E5q E5q F5h'));
    const marks = (share: number, follows = 60) => {
      const r = new Reader(long, 1, false, follows);
      for (const n of long.notes) {
        r.play(n.pitches[0]!.midi, n.beat);
        r.release(n.index, n.beat + n.beats * share);
        r.holds(n.beat + n.beats);
      }
      return r.percent;
    };
    expect([marks(0.8), marks(0.75), marks(0.2)]).toEqual([100, 50, 50]);
    // Off when the pickup can't follow a note.
    expect(marks(0.2, 0)).toBe(100);
    // A late start isn't counted against the hold.
    const r = new Reader(long, 1, false, 60);
    r.play(m('C5'), 0.2);
    expect(r.percent).toBe(10);
    expect(r.hold(long.notes[0]!, 1.7)).toBe('full');
    r.holds(1.7);
    expect(r.percent).toBe(20);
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
    r.play(60, 0, 0);
    expect(r.play(64, 0, 1)).toMatchObject({ kind: 'wrong', way: -1 });
    expect(r.advance(50)).toEqual([]);
    expect(r.play(62, 0, 2)).toMatchObject({ kind: 'hit' });
    r.helped(2);
    r.play(64, 0, 3);
    expect([r.cursor, r.percent]).toEqual([3, 33]);
  });
});

describe('progress', () => {
  it('remembers notes and bests', () => {
    const p = newProgress();
    for (let i = 0; i < 3; i++) remember(p, 60, false);
    for (let i = 0; i < 20; i++) remember(p, 64, true);
    expect(need(p, 60)).toBeGreaterThan(need(p, 64));
    expect([mastery(p, 60), mastery(p, 64), mastery(p, 1)]).toEqual([1, 4, 0]);
    const r = { percent: 90, score: 500, stage: 'walk', down: false, boss: null } as const;
    expect(finish(p, 'a', r)).toBe(false);
    expect(levelOf(p, 'a')).toMatchObject({ best: 90, cleared: 2, pages: 1 });
    expect(finish(p, 'a', { ...r, stage: 'boss', boss: 1, percent: 85, score: 900 })).toBe(true);
    finish(p, 'a', { ...r, stage: 'boss', boss: 2, down: true });
    expect(levelOf(p, 'a')).toMatchObject({
      score: 900,
      cleared: 2,
      beaten: [1],
      met: 2,
      pages: 1,
    });
  });
  it('keeps what was saved before there were bosses', () => {
    const p = newProgress();
    Object.assign(p.levels, { a: { best: 97, stars: 3, score: 5, pages: 2 } });
    const m = levelOf(p, 'a');
    expect([m.cleared, m.beaten, stageFor(m)]).toEqual([3, [], 'boss']);
  });
  it('sends a different boss each time, the unbeaten ones first', () => {
    const p = newProgress();
    const beat = (boss: number) =>
      finish(p, 'a', { percent: 90, score: 1, stage: 'boss', down: false, boss });
    const seen = () => new Set(Array.from({ length: 60 }, () => nextBoss(levelOf(p, 'a'))));
    expect(seen().size).toBe(3);
    finish(p, 'a', { percent: 10, score: 1, stage: 'boss', down: true, boss: 1 });
    expect(seen()).toEqual(new Set([0, 2]));
    beat(0);
    expect(seen()).toEqual(new Set([1, 2]));
    beat(1);
    expect(seen()).toEqual(new Set([2]));
    beat(2);
    expect(seen()).toEqual(new Set([0, 1]));
  });
});

describe('the story', () => {
  it('has a new routine for every row and move for every note, different every time', () => {
    const told = new Set<string>();
    for (const level of LEVELS) {
      const page = songPage(level, 0);
      const rows = page.bars / 2;
      for (let i = 0; i < 20; i++) {
        const { routines, moves } = tellStory(page, rows);
        told.add(JSON.stringify([routines, moves]));
        expect([routines.length, moves.length]).toEqual([rows, page.notes.length]);
        routines.forEach((x, r) => {
          expect(ROUTINES[x]).toHaveLength(8);
          expect(x).not.toBe(routines[r - 1]);
        });
        moves.forEach((m, n) => {
          expect(m).not.toBe(moves[n - 1]);
          if (page.notes[n]!.beats >= 3) expect(['windmill', 'solo']).toContain(m);
          else expect(m).not.toBe('windmill');
        });
      }
    }
    expect(told.size).toBe(LEVELS.length * 20);
  });
});

describe("the band's parts", () => {
  const pages = LEVELS.flatMap((l) => [songPage(l, 0), songPage(l, 1), freshPage(l, () => 0.5)]);
  it('go with the tune, never copying it or following it in fifths or octaves', () => {
    let strong = 0;
    let agreed = 0;
    let steps = 0;
    let moves = 0;
    for (const page of pages) {
      const violin = arrange(page).filter((p) => p.who === 'violin');
      violin.forEach((p, i) => {
        const tune = tuneAt(page, p.beat);
        expect(p.midi).not.toBe(tune);
        const last = violin[i - 1];
        if (last && last.midi !== p.midi) {
          moves++;
          if (Math.abs(last.midi - p.midi) <= 4) steps++;
        }
        if (tune === null) return;
        if (p.beat % page.meter.bar === 0) {
          strong++;
          if (agrees(p.midi, tune)) agreed++;
        }
        const was = last ? tuneAt(page, last.beat) : null;
        if (!last || was === null || was === tune || last.midi === p.midi) return;
        const [a, b] = [(last.midi - was + 120) % 12, (p.midi - tune + 120) % 12];
        const together = Math.sign(p.midi - last.midi) === Math.sign(tune - was);
        expect(together && a === b && (a === 0 || a === 7)).toBe(false);
      });
    }
    expect(agreed / strong).toBeGreaterThan(0.9);
    expect(steps / moves).toBeGreaterThan(0.7);
  });
  it('fill every bar exactly, in range, and are new each time', () => {
    for (const page of pages) {
      const parts = arrange(page);
      for (const [who, low, high] of [
        ['bass', 26, 42],
        ['violin', 64, 90],
      ] as const) {
        const mine = parts.filter((p) => p.who === who);
        let at = 0;
        for (const p of mine) {
          expect(p.beat).toBeCloseTo(at);
          expect(p.midi).toBeGreaterThanOrEqual(low);
          expect(p.midi).toBeLessThanOrEqual(high);
          at += p.beats;
        }
        expect(at).toBeCloseTo(page.beats);
      }
    }
    const tune = () => JSON.stringify(arrange(pages[0]!));
    expect(tune()).not.toBe(tune());
  });
  it('put a harmony on every note you play', () => {
    for (const page of pages) {
      const horn = arrange(page).filter((p) => p.who === 'horn');
      expect(horn.map((p) => [p.beat, p.beats])).toEqual(page.notes.map((n) => [n.beat, n.beats]));
      for (const p of horn)
        expect([3, 4, 8, 9]).toContain(Math.abs(p.midi - tuneAt(page, p.beat)!));
    }
  });
});

describe('the dance floor', () => {
  it('fills as you read well, and empties a little with a miss', () => {
    const page = parseScore(text(Array(10).fill('C5q D5q E5q F5q').join(' | ')));
    const r = new Reader(page, 1, false);
    const play = (from: number, to: number) => {
      for (const n of page.notes.slice(from, to)) r.play(n.pitches[0]!.midi, n.beat);
    };
    play(0, 1);
    expect(r.dancers).toBe(1);
    play(1, 34);
    expect(r.dancers).toBe(DANCERS);
    r.advance(34.5);
    expect(r.dancers).toBe(DANCERS - 1.5);
  });
});

describe('what to do next', () => {
  const step = (
    stage: StageName,
    percent: number,
    { down = false, next = 'Beach' }: { down?: boolean; next?: string | null } = {},
  ) => nextStep({ stage, percent, down, next }).stage;
  it('climbs from slow to walk, run, boss and the next section', () => {
    expect([step('slow', 60), step('walk', 80), step('run', 80)]).toEqual(['walk', 'run', 'boss']);
    expect(step('boss', 80)).toBeNull();
    expect(step('boss', 80, { next: null })).toBe('boss');
  });
  it('steps down when it was too hard, and repeats when it was close', () => {
    expect([step('slow', 40), step('walk', 40), step('run', 40)]).toEqual(['slow', 'slow', 'walk']);
    expect([step('walk', 70), step('run', 70), step('boss', 70)]).toEqual(['walk', 'run', 'boss']);
    expect(step('boss', 90, { down: true })).toBe('run');
    expect(cleared({ stage: 'boss', percent: 90, down: true })).toBe(false);
  });
});
