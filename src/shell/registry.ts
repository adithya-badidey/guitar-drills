/**
 * Every plug-in, one registration line each (G-5, QR-14). The shell is the only
 * package that knows about all the others.
 */
import type { AnyControl, AnyModule, CurriculumPlugIn, Instrument } from '../core/plugin';
import { advancingGuitarist } from '../plugins/curricula/advancing-guitarist';
import { jazz } from '../plugins/curricula/jazz';
import { neoSoul } from '../plugins/curricula/neo-soul';
import { guitar } from '../plugins/instruments/guitar';
import { transport } from '../plugins/controls/transport';
import { lessonPicker } from '../plugins/controls/lesson-picker';
import { practiceControl } from '../plugins/controls/practice';
import { partsControl } from '../plugins/controls/parts';
import { scaleEditor } from '../plugins/controls/scale-editor';
import { drillDisplay } from '../plugins/modules/drill-display';
import { timerDisplay } from '../plugins/modules/timer-display';
import { beatLights } from '../plugins/modules/beat-lights';
import { click } from '../plugins/modules/click';
import { cues } from '../plugins/modules/cues';
import { drone } from '../plugins/modules/drone';
import { scaleNaming } from '../plugins/modules/scale-naming';
import { diagnostics } from '../plugins/modules/diagnostics';
import { drums } from '../plugins/modules/drums';
import { chords } from '../plugins/modules/chords';
import { bass } from '../plugins/modules/bass';
import { progressionDisplay } from '../plugins/modules/progression';

export const curricula: readonly CurriculumPlugIn[] = [advancingGuitarist, jazz, neoSoul];

export const instruments: readonly Instrument[] = [guitar];

export const controls: readonly AnyControl[] = [
  transport,
  lessonPicker,
  partsControl('harmony', 'Harmony', ['harmony.', 'backing']),
  ...instruments.map((i) => partsControl(i.id, i.title, [`${i.id}.`])),
  partsControl('rhythm', 'Rhythm', ['rhythm.']),
  practiceControl,
  scaleEditor,
  ...instruments.flatMap((i) => i.controls),
];

export const modules: readonly AnyModule[] = [
  drillDisplay,
  timerDisplay,
  ...instruments.flatMap((i) => i.modules),
  progressionDisplay,
  beatLights,
  scaleNaming,
  drums,
  chords,
  bass,
  drone,
  click,
  cues,
  diagnostics,
];

/** Panels hidden until you turn them on. */
export const hiddenByDefault: ReadonlySet<string> = new Set([
  'diagnostics',
  'scale-editor',
  'scale-naming',
]);

/** Panels that take the full width of the module area. */
export const widePanels: ReadonlySet<string> = new Set(['fretboard']);
