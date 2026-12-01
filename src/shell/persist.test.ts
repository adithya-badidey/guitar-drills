import { describe, expect, it } from 'vitest';
import { EMPTY, migrate, pluginSettings } from './persist';

describe('saved record (Section 7.3)', () => {
  it('gives the built-in settings for nothing, junk or a future version', () => {
    expect(migrate(null)).toEqual(EMPTY);
    expect(migrate('junk')).toEqual(EMPTY);
    expect(migrate({ version: 99 })).toEqual(EMPTY);
  });

  it('migrates one step at a time', () => {
    const steps = {
      1: (r: Record<string, unknown>) => ({ ...r, display: { scale: 1.25 } }),
      2: (r: Record<string, unknown>) => ({ ...r, savedBy: 'v3' }),
    };
    const out = migrate({ version: 1, plugins: {} }, steps, 3);
    expect(out.version).toBe(3);
    expect(out.display.scale).toBe(1.25);
    expect(out.savedBy).toBe('v3');
  });

  it('lets each plug-in migrate its own settings, and resets only that plug-in on failure', () => {
    const drums = {
      version: 2,
      defaults: { feel: 0, volume: 0.8 },
      migrate: (saved: unknown, from: number) =>
        from === 1 ? { feel: (saved as { looseness: number }).looseness } : null,
    };
    expect(pluginSettings(drums, { version: 1, settings: { looseness: 30 } })).toEqual({
      feel: 30,
      volume: 0.8,
    });
    expect(pluginSettings({ ...drums, migrate: () => null }, { version: 1, settings: {} })).toEqual(
      { feel: 0, volume: 0.8 },
    );
  });
});
