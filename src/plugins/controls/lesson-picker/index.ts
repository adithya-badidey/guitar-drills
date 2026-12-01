import type { Control } from '../../../core/plugin';
import Panel from './Panel.svelte';

export type Section = 'steps' | 'focus' | 'hear' | 'links';

export interface LessonPanelSettings {
  /** which sections are expanded, remembered between visits */
  readonly open: Readonly<Record<Section, boolean>>;
}

export const lessonPicker: Control<LessonPanelSettings> = {
  kind: 'control',
  id: 'lesson-picker',
  title: 'Lesson',
  panel: Panel,
  settings: {
    version: 1,
    defaults: { open: { steps: true, focus: true, hear: false, links: false } },
  },
};
