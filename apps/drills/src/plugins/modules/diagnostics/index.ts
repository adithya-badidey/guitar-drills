import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

/** Timing health, off by default (FR-39). Everything it shows is worked out from the events. */
export const diagnostics: Module = {
  kind: 'module',
  id: 'diagnostics',
  title: 'Diagnostics',
  panel: Panel,
};
