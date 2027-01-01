import type { Module } from '../../../core/plugin';
import Panel from './Panel.svelte';

export const timerDisplay: Module = {
  kind: 'module',
  id: 'timer-display',
  title: 'Timer',
  panel: Panel,
};

export const clockText = (seconds: number): string => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
