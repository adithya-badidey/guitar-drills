import type { Control } from '../../../core/plugin';
import Panel from './Panel.svelte';

export const lessonPicker: Control = {
  kind: 'control',
  id: 'lesson-picker',
  title: 'Lesson',
  panel: Panel,
};
