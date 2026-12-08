/**
 * Versioned storage (Section 7): one record under one key. Storage never stops
 * the app: every failure is reported, and the app runs on its built-in settings.
 */
export interface RecordStore<T> {
  load(): { record: unknown | null; error: string | null };
  save(record: T): string | null;
}

export function localRecordStore<T>(
  key: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeLocalStorage(),
): RecordStore<T> {
  return {
    load() {
      if (!storage)
        return { record: null, error: 'Storage is blocked, so settings won’t be remembered.' };
      try {
        const text = storage.getItem(key);
        return { record: text ? JSON.parse(text) : null, error: null };
      } catch {
        return {
          record: null,
          error: 'Saved settings couldn’t be read, so the built-in settings are used.',
        };
      }
    },
    save(record) {
      if (!storage) return 'Storage is blocked, so settings won’t be remembered.';
      try {
        storage.setItem(key, JSON.stringify(record));
        return null;
      } catch {
        return 'Settings couldn’t be saved (storage may be full).';
      }
    },
  };
}

function safeLocalStorage(): Storage | null {
  try {
    const s = globalThis.localStorage;
    const probe = '__guitar-drills-probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}
