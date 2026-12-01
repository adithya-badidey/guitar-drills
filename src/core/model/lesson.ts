import type { Pool } from './part';
import type { PartPath } from './music';

/** The recipe for dealing a drill: a pool for each part it sets (design Section 3.1). */
export interface DrillFormat {
  readonly title?: string;
  readonly pools: Readonly<Partial<Record<PartPath, Pool>>>;
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** what you practise, in our own words */
  readonly summary: string;
  /** how to practise it, step by step */
  readonly steps?: readonly string[];
  /** what to pay attention to while you play */
  readonly focus?: readonly string[];
  /** one or more formats; with several, one is picked per drill (a rotation) */
  readonly formats: readonly DrillFormat[];
}

export interface Curriculum {
  readonly id: string;
  readonly title: string;
  readonly source?: string;
  readonly lessons: readonly Lesson[];
}

export type LessonId = string;

/** One dealt exercise: one value per part (design Section 3.1, Drill). */
export interface Drill {
  readonly lesson: LessonId;
  readonly format: number;
  readonly values: Readonly<Record<string, unknown>>;
}

export class LessonError extends Error {
  constructor(lesson: string, part: string, problem: string) {
    super(`Lesson "${lesson}", ${part}: ${problem}`);
  }
}

/** Checks a lesson against the Section 3 rules; throws a LessonError naming the lesson and part. */
export function validateLesson(lesson: Lesson, knownParts: ReadonlySet<string>): void {
  if (lesson.formats.length === 0)
    throw new LessonError(lesson.id, 'formats', 'needs at least one drill format');
  for (const format of lesson.formats) {
    for (const [path, pool] of Object.entries(format.pools)) {
      if (!knownParts.has(path)) throw new LessonError(lesson.id, path, 'is not a known part');
      if (!pool) continue;
      if (Array.isArray(pool.options) && pool.options.length === 0)
        throw new LessonError(lesson.id, path, 'has an empty pool');
      if (!Array.isArray(pool.options)) {
        const { min, max } = pool.options as { min: number; max: number };
        if (min > max) throw new LessonError(lesson.id, path, 'has a minimum above its maximum');
      }
    }
  }
}
