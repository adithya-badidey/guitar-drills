/**
 * Every plug-in, one registration line each (G-5, QR-14). The shell is the only
 * package that knows about all the others.
 */
import type { AnyControl, AnyModule, CurriculumPlugIn, Instrument } from '../core/plugin';
import { advancingGuitarist } from '../plugins/curricula/advancing-guitarist';
import { transport } from '../plugins/controls/transport';
import { lessonPicker } from '../plugins/controls/lesson-picker';
import { practiceControl } from '../plugins/controls/practice';
import { drillDisplay } from '../plugins/modules/drill-display';
import { timerDisplay } from '../plugins/modules/timer-display';
import { beatLights } from '../plugins/modules/beat-lights';
import { click } from '../plugins/modules/click';
import { cues } from '../plugins/modules/cues';
import { diagnostics } from '../plugins/modules/diagnostics';

export const curricula: readonly CurriculumPlugIn[] = [advancingGuitarist];

export const instruments: readonly Instrument[] = [];

export const controls: readonly AnyControl[] = [transport, lessonPicker, practiceControl];

export const modules: readonly AnyModule[] = [
  drillDisplay,
  timerDisplay,
  beatLights,
  click,
  cues,
  diagnostics,
];

/** Modules hidden until you turn them on. */
export const hiddenByDefault: ReadonlySet<string> = new Set(['diagnostics']);
