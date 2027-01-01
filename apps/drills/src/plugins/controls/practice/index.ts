import type { Control } from '../../../core/plugin';
import Panel from './Panel.svelte';

export const practiceControl: Control = {
  kind: 'control',
  id: 'practice',
  title: 'Practice',
  panel: Panel,
};

export const DRILL_LENGTHS: readonly { readonly value: number | null; readonly label: string }[] = [
  { value: 30, label: '30 s' },
  { value: 60, label: '1 min' },
  { value: 120, label: '2 min' },
  { value: 180, label: '3 min' },
  { value: 300, label: '5 min' },
  { value: 600, label: '10 min' },
  { value: null, label: 'No limit' },
];
