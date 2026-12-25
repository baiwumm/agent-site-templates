export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Formats seconds as HH:MM:SS (e.g. 00:06:41). */
export function formatHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

/** Formats seconds as MM:SS (e.g. 09:59). */
export function formatMS(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatInt(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

/**
 * Release focus after a pointer click (event.detail > 0) so a subsequent Spacebar
 * presentation clicker advances the slide instead of re-activating the clicked button.
 * Keyboard activation (detail === 0) keeps focus for accessible Tab navigation.
 */
export function releasePointerFocus(event: { detail: number; currentTarget: unknown }): void {
  if (event.detail > 0) {
    const el = event.currentTarget as { blur?: () => void } | null;
    el?.blur?.();
  }
}
