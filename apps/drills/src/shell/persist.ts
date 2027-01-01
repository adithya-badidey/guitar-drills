/** The saved record and its migrations (design Section 7.3). */
import type { SavedController } from '../core/controller';
import type { SettingsSpec } from '../core/plugin';

export const RECORD_VERSION = 1;

export type Presentation = 'compact' | 'expanded' | 'stage';

export interface PanelPlacement {
  readonly id: string;
  readonly shown: boolean;
}

export interface SavedState {
  readonly version: number;
  readonly savedBy: string;
  readonly controller: SavedController | null;
  readonly plugins: Readonly<
    Record<string, { readonly version: number; readonly settings: unknown }>
  >;
  readonly layout: {
    readonly presentation: Presentation;
    readonly panels: Readonly<Partial<Record<Presentation, readonly PanelPlacement[]>>>;
  };
  readonly display: { readonly scale: number; readonly theme: 'light' | 'dark' | 'system' };
  /** each sound module's volume and mute */
  readonly mixer: Readonly<Record<string, { readonly volume: number; readonly muted: boolean }>>;
}

export const EMPTY: SavedState = {
  version: RECORD_VERSION,
  savedBy: '',
  controller: null,
  plugins: {},
  layout: { presentation: 'expanded', panels: {} },
  display: { scale: 1, theme: 'system' },
  mixer: {},
};

/** One small step per version: MIGRATIONS[n] turns a version-n record into version n+1. */
export const MIGRATIONS: Readonly<
  Record<number, (record: Record<string, unknown>) => Record<string, unknown>>
> = {};

/** Migrates a saved record one step at a time. Anything unusable gives the built-in settings. */
export function migrate(
  record: unknown,
  migrations = MIGRATIONS,
  target = RECORD_VERSION,
): SavedState {
  if (!record || typeof record !== 'object') return EMPTY;
  let r = record as Record<string, unknown>;
  let version = typeof r.version === 'number' ? r.version : 0;
  if (version > target || version < 1) return EMPTY;
  while (version < target) {
    const step = migrations[version];
    if (!step) return EMPTY;
    r = step(r);
    version += 1;
  }
  return {
    ...EMPTY,
    ...(r as Partial<SavedState>),
    version: target,
    layout: { ...EMPTY.layout, ...((r.layout as SavedState['layout']) ?? {}) },
    display: { ...EMPTY.display, ...((r.display as SavedState['display']) ?? {}) },
    mixer: { ...((r.mixer as SavedState['mixer']) ?? {}) },
  };
}

/** A plug-in's saved settings, migrated by the plug-in itself; only it resets if that fails. */
export function pluginSettings<S>(
  spec: SettingsSpec<S> | undefined,
  saved: { version: number; settings: unknown } | undefined,
): S {
  const defaults = (spec?.defaults ?? {}) as S;
  if (!spec || !saved || typeof saved.settings !== 'object' || saved.settings === null)
    return { ...defaults };
  if (saved.version === spec.version) return { ...defaults, ...(saved.settings as Partial<S>) };
  if (saved.version > spec.version || !spec.migrate) return { ...defaults };
  return { ...defaults, ...(spec.migrate(saved.settings, saved.version) ?? {}) };
}
