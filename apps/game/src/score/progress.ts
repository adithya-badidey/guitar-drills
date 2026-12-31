/** What you've read so far: a memory of every note, and the best result on every level. */

export interface NoteMemory {
  seen: number;
  /** a running average of recent tries, from 0 to 1 */
  sure: number;
}
export interface LevelMemory {
  /** percent of the piece read, at best */
  best: number;
  stars: number;
  score: number;
  /** fresh pages finished */
  pages: number;
}
export interface Progress {
  notes: Record<string, NoteMemory>;
  levels: Record<string, LevelMemory>;
}
export const newProgress = (): Progress => ({ notes: {}, levels: {} });

export type Speed = 'walk' | 'slow' | 'full';
export const RATE: Record<Speed, number> = { walk: 1, slow: 0.7, full: 1 };
const MOST_STARS: Record<Speed, number> = { walk: 1, slow: 2, full: 3 };

export function remember(p: Progress, midi: number, right: boolean): void {
  const m = (p.notes[midi] ??= { seen: 0, sure: 0.4 });
  m.seen++;
  m.sure += ((right ? 1 : 0) - m.sure) * 0.2;
}
/** 0 to 1: high for notes you miss, and for notes you've hardly met. */
export function need(p: Progress, midi: number): number {
  const m = p.notes[midi];
  return m ? 1 - m.sure : 0.6;
}
/** 0 to 4: how well you know a note. The top needs many tries as well as good ones. */
export function mastery(p: Progress, midi: number): number {
  const m = p.notes[midi];
  if (!m) return 0;
  const by = m.sure >= 0.92 ? 4 : m.sure >= 0.8 ? 3 : m.sure >= 0.6 ? 2 : 1;
  return Math.min(by, m.seen >= 12 ? 4 : m.seen >= 6 ? 3 : m.seen >= 3 ? 2 : 1);
}
export const levelOf = (p: Progress, id: string): LevelMemory =>
  p.levels[id] ?? { best: 0, stars: 0, score: 0, pages: 0 };

export function starsFor(percent: number, speed: Speed): number {
  const earned = percent >= 95 ? 3 : percent >= 80 ? 2 : percent >= 60 ? 1 : 0;
  return Math.min(earned, MOST_STARS[speed]);
}
/** Saves a finished piece or page. Returns whether it beat your best score. */
export function finish(
  p: Progress,
  id: string,
  r: { percent: number; score: number; speed: Speed; page: boolean },
): boolean {
  const old = levelOf(p, id);
  const next = { ...old };
  // A page counts as read only if you read a good part of it.
  if (r.page) next.pages += r.percent >= 50 ? 1 : 0;
  next.best = Math.max(old.best, r.percent);
  next.stars = Math.max(old.stars, starsFor(r.percent, r.speed));
  next.score = Math.max(old.score, r.score);
  p.levels[id] = next;
  return old.score > 0 && r.score > old.score;
}

/** What to do next: walk it, play it slowly, play it at full speed, read new music, move on. */
export interface Step {
  readonly go: 'replay' | 'fresh' | 'next';
  readonly speed: Speed;
  readonly label: string;
}
export function nextStep(r: {
  percent: number;
  speed: Speed;
  page: boolean;
  /** the next level's name, if there is one */
  next: string | null;
}): Step {
  const replay = (speed: Speed, label: string): Step => ({ go: 'replay', speed, label });
  if (r.percent < 60)
    return r.speed === 'full'
      ? replay('slow', 'Try it slower')
      : r.speed === 'slow'
        ? replay('walk', 'Walk through it, no band')
        : replay('walk', 'Walk through it again');
  if (r.speed === 'walk') return replay('slow', 'Play it with the band, slowly');
  if (r.percent < 80) return replay(r.speed, 'Again: aim for 80%');
  if (r.speed === 'slow') return replay('full', 'Play it at full speed');
  if (r.page && r.next) return { go: 'next', speed: 'walk', label: `Next level: ${r.next}` };
  return {
    go: 'fresh',
    speed: 'full',
    label: r.page ? 'Read another fresh page' : 'Now read a fresh page',
  };
}
/** The speed to start a level at, from how far you've got with it. */
export const speedFor = (stars: number): Speed =>
  stars === 0 ? 'walk' : stars === 1 ? 'slow' : 'full';
