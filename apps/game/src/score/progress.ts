/** What you've read so far: a memory of every note, and the how far you've got in every section. */

export interface NoteMemory {
  seen: number;
  /** a running average of recent tries, from 0 to 1 */
  sure: number;
}
export interface LevelMemory {
  /** percent read, at best */
  best: number;
  score: number;
  /** pages of new music finished */
  pages: number;
  /** how many practice stages are cleared: 0 to 3 */
  cleared: number;
  /** which of the three bosses are beaten: a star each */
  beaten: number[];
  /** the boss met last, so the next one is another */
  met: number | null;
}
export interface Progress {
  notes: Record<string, NoteMemory>;
  levels: Record<string, LevelMemory>;
}
export const newProgress = (): Progress => ({ notes: {}, levels: {} });

/** The way through a section: three kinds of practice on new music, then a real song. */
export const STAGES = ['slow', 'walk', 'run', 'boss'] as const;
export type StageName = (typeof STAGES)[number];
/** How fast the band plays. Slow has no band: it waits for you. */
export const RATE: Record<StageName, number> = { slow: 1, walk: 0.7, run: 1, boss: 1 };
/** The percent that clears each. */
export const PASS: Record<StageName, number> = { slow: 60, walk: 80, run: 80, boss: 80 };
export const BOSSES = 3;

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
export function levelOf(p: Progress, id: string): LevelMemory {
  // Before there were bosses, a star stood for a speed.
  const old = p.levels[id] as (Partial<LevelMemory> & { stars?: number }) | undefined;
  return {
    best: old?.best ?? 0,
    score: old?.score ?? 0,
    pages: old?.pages ?? 0,
    cleared: old?.cleared ?? old?.stars ?? 0,
    beaten: old?.beaten ?? [],
    met: old?.met ?? null,
  };
}
/** 0 to 1: how much of a section is done, three stages and three bosses. */
export const doneOf = (m: LevelMemory): number => (m.cleared + m.beaten.length) / 6;
/** The stage to open a section at. */
export const stageFor = (m: LevelMemory): StageName => STAGES[Math.min(m.cleared, 3)]!;

/** Picks a boss: one you haven't beaten, and not the last one again if there's a choice. */
export function nextBoss(m: LevelMemory, rng: () => number = Math.random): number {
  const all = Array.from({ length: BOSSES }, (_, i) => i);
  const left = all.filter((i) => !m.beaten.includes(i));
  const from = left.length ? left : all;
  const others = from.filter((i) => i !== m.met);
  const list = others.length ? others : from;
  return list[Math.floor(rng() * list.length)]!;
}

export interface Outcome {
  readonly percent: number;
  readonly score: number;
  readonly stage: StageName;
  /** the lights went out before the end */
  readonly down: boolean;
  /** which boss, if it was one */
  readonly boss: number | null;
}
export const cleared = (r: Pick<Outcome, 'percent' | 'stage' | 'down'>): boolean =>
  !r.down && r.percent >= PASS[r.stage];

/** Saves a finished page or fight. Returns whether it beat your best score. */
export function finish(p: Progress, id: string, r: Outcome): boolean {
  const old = levelOf(p, id);
  const next = { ...old };
  // A page counts as read only if you read a good part of it.
  if (r.stage !== 'boss' && r.percent >= 50) next.pages++;
  next.best = Math.max(old.best, r.percent);
  next.score = Math.max(old.score, r.score);
  if (r.boss !== null) next.met = r.boss;
  if (cleared(r)) {
    if (r.boss === null) next.cleared = Math.max(old.cleared, STAGES.indexOf(r.stage) + 1);
    else if (!old.beaten.includes(r.boss)) next.beaten = [...old.beaten, r.boss];
  }
  p.levels[id] = next;
  return old.score > 0 && r.score > old.score;
}

/** What to do next: one stage up, one down if it was too hard, or the next section. */
export interface Step {
  /** none for the next section */
  readonly stage: StageName | null;
  readonly label: string;
}
export function nextStep(
  r: Pick<Outcome, 'percent' | 'stage' | 'down'> & {
    /** the next section's name, if there is one */
    next: string | null;
  },
): Step {
  const { stage } = r;
  if (cleared(r))
    switch (stage) {
      case 'slow':
        return { stage: 'walk', label: 'Walk: new music, with the band' };
      case 'walk':
        return { stage: 'run', label: 'Run: new music, at full speed' };
      case 'run':
        return { stage: 'boss', label: 'Now the final boss' };
      case 'boss':
        return r.next
          ? { stage: null, label: `Next level: ${r.next}` }
          : { stage: 'boss', label: 'Meet another monster' };
    }
  if (stage === 'slow') return { stage, label: 'Try another slow one' };
  if (!r.down && r.percent >= 60) return { stage, label: `Again: aim for ${PASS[stage]}%` };
  if (stage === 'boss') return { stage: 'run', label: 'Get ready with another run' };
  return stage === 'run'
    ? { stage: 'walk', label: 'Slow down to a walk' }
    : { stage: 'slow', label: 'Slow down: no band' };
}
