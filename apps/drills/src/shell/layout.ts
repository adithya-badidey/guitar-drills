/**
 * Layouts (FR-35): compact, expanded and stage are three arrangements of the
 * same panels, each remembered on its own (Q-60). Pure functions, so they're
 * tested without a browser.
 */
import type { PanelPlacement, Presentation } from './persist';

export const PRESENTATIONS: readonly { readonly id: Presentation; readonly label: string }[] = [
  { id: 'compact', label: 'Compact' },
  { id: 'expanded', label: 'Expanded' },
  { id: 'stage', label: 'Stage' },
];

/** What each presentation shows when you first use it. */
const STARTING: Record<Presentation, ReadonlySet<string> | 'all'> = {
  expanded: 'all',
  compact: new Set([
    'transport',
    'lesson-picker',
    'drill-display',
    'timer-display',
    'fretboard',
    'progression',
    'beat-lights',
  ]),
  stage: new Set(['transport', 'drill-display', 'timer-display', 'fretboard']),
};

export type Layout = Record<Presentation, PanelPlacement[]>;

/**
 * Brings a saved arrangement in line with today's plug-ins: keeps the saved
 * order, adds new panels at the end, and forgets panels that no longer exist.
 */
export function arrange(
  presentation: Presentation,
  saved: readonly PanelPlacement[] | undefined,
  ids: readonly string[],
  hiddenByDefault: ReadonlySet<string>,
): PanelPlacement[] {
  const start = STARTING[presentation];
  const fresh = (id: string): PanelPlacement => ({
    id,
    shown: start === 'all' ? !hiddenByDefault.has(id) : start.has(id),
  });
  const kept = (saved ?? []).filter((p) => ids.includes(p.id));
  const added = ids.filter((id) => !kept.some((p) => p.id === id)).map(fresh);
  return [...kept, ...added];
}

/** Moves a panel one place up or down among the panels of its own area. */
export function move(
  list: readonly PanelPlacement[],
  id: string,
  by: -1 | 1,
  sameArea: (a: string, b: string) => boolean,
): PanelPlacement[] {
  const from = list.findIndex((p) => p.id === id);
  if (from < 0) return [...list];
  let to = from + by;
  while (to >= 0 && to < list.length && !(list[to]!.shown && sameArea(list[to]!.id, id))) to += by;
  if (to < 0 || to >= list.length) return [...list];
  const out = [...list];
  [out[from], out[to]] = [out[to]!, out[from]!];
  return out;
}

/** Puts a dragged panel just before another one. */
export function dropBefore(
  list: readonly PanelPlacement[],
  id: string,
  before: string,
): PanelPlacement[] {
  if (id === before) return [...list];
  const moving = list.find((p) => p.id === id);
  if (!moving) return [...list];
  const rest = list.filter((p) => p.id !== id);
  const at = rest.findIndex((p) => p.id === before);
  rest.splice(at < 0 ? rest.length : at, 0, moving);
  return rest;
}

export const setShown = (
  list: readonly PanelPlacement[],
  id: string,
  shown: boolean,
): PanelPlacement[] => list.map((p) => (p.id === id ? { ...p, shown } : p));
