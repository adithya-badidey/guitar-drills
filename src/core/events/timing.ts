import type { Swing } from '../model';

/**
 * Where a step falls inside a beat, as a fraction of the beat, with swing
 * applied (design Section 3.3). Grid 4 is 16ths, 3 is triplets, 2 is 8ths.
 */
export function stepOffset(step: number, grid: number, swing: Swing): number {
  const s = Math.min(0.8, Math.max(0.5, swing.amount));
  if (grid === 4) {
    return swing.unit === 16
      ? [0, 0.5 * s, 0.5, 0.5 + 0.5 * s][step]!
      : [0, s / 2, s, s + (1 - s) / 2][step]!;
  }
  if (grid === 3) return [0, 1 / 3, swing.unit === 8 && s > 0.5 ? s : 2 / 3][step]!;
  if (grid === 2) return [0, swing.unit === 8 ? s : 0.5][step]!;
  return step / grid;
}
