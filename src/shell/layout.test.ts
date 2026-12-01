import { describe, expect, it } from 'vitest';
import { arrange, dropBefore, move, setShown } from './layout';

const ids = ['transport', 'lesson-picker', 'drill-display', 'timer-display', 'diagnostics'];
const sameArea = () => true;

describe('layouts (FR-18, FR-35, Q-60)', () => {
  it('starts each presentation with its own panels', () => {
    const expanded = arrange('expanded', undefined, ids, new Set(['diagnostics']));
    expect(expanded.filter((p) => p.shown).map((p) => p.id)).toEqual(ids.slice(0, 4));
    const stage = arrange('stage', undefined, ids, new Set());
    expect(stage.filter((p) => p.shown).map((p) => p.id)).toEqual([
      'transport',
      'drill-display',
      'timer-display',
    ]);
  });

  it('keeps a saved order, adds new panels and forgets removed ones', () => {
    const saved = [
      { id: 'timer-display', shown: true },
      { id: 'gone', shown: true },
      { id: 'transport', shown: false },
    ];
    expect(arrange('expanded', saved, ids, new Set()).map((p) => p.id)).toEqual([
      'timer-display',
      'transport',
      'lesson-picker',
      'drill-display',
      'diagnostics',
    ]);
  });

  it('moves a panel past hidden ones, and drops a panel before another', () => {
    let list = arrange('expanded', undefined, ids, new Set());
    list = setShown(list, 'lesson-picker', false);
    expect(
      move(list, 'drill-display', -1, sameArea)
        .map((p) => p.id)
        .slice(0, 3),
    ).toEqual(['drill-display', 'lesson-picker', 'transport']);
    expect(dropBefore(list, 'diagnostics', 'transport')[0]!.id).toBe('diagnostics');
  });
});
