import type { RampParams } from './color/ramp';

export interface SavedPalette {
  id: string;
  name: string;
  params: RampParams;
  /** The 11 hex codes in step order, kept so the list can render without recomputing. */
  hexes: string[];
}

export const STORAGE_KEY = 'chromagrid:palettes';
export const MAX_SAVED = 12;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function isParams(value: unknown): value is RampParams {
  return (
    isRecord(value) &&
    typeof value.hue === 'number' &&
    typeof value.chroma === 'number' &&
    typeof value.spread === 'number' &&
    typeof value.shift === 'number'
  );
}

function isSavedPalette(value: unknown): value is SavedPalette {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isParams(value.params) &&
    Array.isArray(value.hexes) &&
    value.hexes.every((hex) => typeof hex === 'string')
  );
}

/** Reads the saved palettes; anything unreadable or malformed yields an empty list. */
export function loadPalettes(): SavedPalette[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedPalette).slice(0, MAX_SAVED) : [];
  } catch {
    return [];
  }
}

export function persistPalettes(palettes: SavedPalette[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));
  } catch {
    // Storage can be unavailable (private mode, quota); the session state still works.
  }
}

export const sameParams = (a: RampParams, b: RampParams) =>
  a.hue === b.hue && a.chroma === b.chroma && a.spread === b.spread && a.shift === b.shift;

/** `Custom 264°`, then `Custom 264° 2`, `Custom 264° 3`, … */
export function uniqueName(base: string, taken: readonly string[]): string {
  if (!taken.includes(base)) return base;
  let index = 2;
  while (taken.includes(`${base} ${index}`)) index += 1;
  return `${base} ${index}`;
}

export const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
