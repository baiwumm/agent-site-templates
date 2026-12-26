export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Formats a whole-second count as MM:SS (e.g. 09:05). */
export function formatMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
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

/**
 * Clipboard write that survives sandboxed iframes and denied clipboard permissions
 * without ever throwing an uncaught error.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the legacy execCommand path below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function printWhenFontsReady(): void {
  try {
    const ready = document.fonts?.ready;
    if (ready && typeof ready.then === 'function') {
      ready.then(() => window.print()).catch(() => window.print());
    } else {
      window.print();
    }
  } catch {
    window.print();
  }
}
