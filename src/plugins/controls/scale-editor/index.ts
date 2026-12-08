import type { Control } from '../../../core/plugin';
import Panel from './Panel.svelte';

/** Add or remove notes in the current scale, with the root fixed (FR-5). */
export const scaleEditor: Control = {
  kind: 'control',
  id: 'scale-editor',
  title: 'Scale notes',
  panel: Panel,
};
