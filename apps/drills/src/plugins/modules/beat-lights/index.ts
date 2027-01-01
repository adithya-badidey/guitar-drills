import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

export const beatLights: Module = {
  kind: 'module',
  id: 'beat-lights',
  title: 'Beat',
  panel: Panel,
};
