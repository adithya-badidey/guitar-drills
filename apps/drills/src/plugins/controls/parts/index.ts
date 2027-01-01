import type { Control } from '../../../core/plugin';
import Panel from './Panel.svelte';

export interface PartsSettings {
  /** which parts this panel shows, by path prefix */
  readonly prefixes: readonly string[];
}

/**
 * One control for any part: its value, its pin and its pool. Because every part
 * has the same shape, one panel serves harmony, rhythm and any instrument (D-7).
 */
export function partsControl(
  id: string,
  title: string,
  prefixes: readonly string[],
): Control<PartsSettings> {
  return {
    kind: 'control',
    id,
    title,
    panel: Panel,
    settings: { version: 1, defaults: { prefixes } },
  };
}

export const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
