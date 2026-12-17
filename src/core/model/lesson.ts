import type { Pool } from './part';
import type { PartPath } from './music';

/** The recipe for dealing a drill: a pool for each part it sets (design Section 3.1). */
export interface DrillFormat {
  readonly title?: string;
  readonly pools: Readonly<Partial<Record<PartPath, Pool>>>;
}

/**
 * A pointer to music or teaching outside the app. Recordings and video lessons
 * are searches, so they never go stale; reading links are sources we cite.
 */
export type LessonLink =
  /** a recording to listen to, e.g. "Miles Davis – So What" */
  | { readonly kind: 'listen'; readonly label: string }
  /** video lessons on the topic, found by a search */
  | { readonly kind: 'watch'; readonly label: string; readonly query: string }
  /** one particular video that a lesson is based on */
  | { readonly kind: 'watch'; readonly label: string; readonly url: string }
  | { readonly kind: 'read'; readonly label: string; readonly url: string };

export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** what you practise, in our own words */
  readonly summary: string;
  /** how to practise it, step by step */
  readonly steps?: readonly string[];
  /** what to pay attention to while you play */
  readonly focus?: readonly string[];
  /** where to hear it and learn more */
  readonly links?: readonly LessonLink[];
  /** how many drills the lesson lasts; without it, drills keep coming until you stop */
  readonly drills?: number;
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
  if (lesson.drills !== undefined && !(Number.isInteger(lesson.drills) && lesson.drills > 0))
    throw new LessonError(lesson.id, 'drills', 'must be a whole number above 0');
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
