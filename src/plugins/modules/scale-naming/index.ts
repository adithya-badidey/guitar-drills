import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

/** A name for the current, possibly edited, scale, with its parent (FR-32). */
export const scaleNaming: Module = {
  kind: 'module',
  id: 'scale-naming',
  title: 'Scale',
  panel: Panel,
};
