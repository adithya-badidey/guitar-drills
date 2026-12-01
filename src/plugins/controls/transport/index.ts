import type { Control } from '../../../core/plugin';
import type { Controller } from '../../../core/controller';
import Panel from './Panel.svelte';

export const transport: Control = {
  kind: 'control',
  id: 'transport',
  title: 'Transport',
  panel: Panel,
};

/** Keyboard shortcuts (FR-10): Space starts or pauses, R deals, B turns musical time on or off. */
export function shortcuts(controller: Controller, target: Window = window): () => void {
  let lastMusical: 'always' | 'synced' = 'synced';
  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)))
      return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const s = controller.state.get();
    if (e.code === 'Space') {
      e.preventDefault();
      if (s.transport === 'running') controller.transport('pause');
      else if (s.transport === 'time up') controller.transport('reset');
      else controller.transport('start');
    } else if (e.key === 'r' || e.key === 'R') {
      controller.transport('deal');
    } else if (e.key === 'b' || e.key === 'B') {
      const m = s.practice.musicalTime;
      if (m !== 'off') lastMusical = m;
      controller.practice({ musicalTime: m === 'off' ? lastMusical : 'off' });
    }
  };
  target.addEventListener('keydown', onKey);
  return () => target.removeEventListener('keydown', onKey);
}
