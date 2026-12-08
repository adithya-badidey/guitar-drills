import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

/** The progression's chords, with the current one highlighted (FR-24). */
export const progressionDisplay: Module = {
  kind: 'module',
  id: 'progression',
  title: 'Progression',
  panel: Panel,
};
