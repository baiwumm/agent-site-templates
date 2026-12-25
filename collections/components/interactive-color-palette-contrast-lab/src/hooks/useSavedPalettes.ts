import { useEffect, useState } from 'react';
import { loadPalettes, persistPalettes, STORAGE_KEY, type SavedPalette } from '../lib/storage';

/** Palettes saved in `localStorage`, kept in sync with other open tabs. */
export function useSavedPalettes() {
  const [palettes, setPalettes] = useState<SavedPalette[]>(loadPalettes);

  useEffect(() => {
    persistPalettes(palettes);
  }, [palettes]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setPalettes(loadPalettes());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  return [palettes, setPalettes] as const;
}
