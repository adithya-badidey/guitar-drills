import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

export const drillDisplay: Module = {
  kind: 'module',
  id: 'drill-display',
  title: 'Drill',
  panel: Panel,
};
