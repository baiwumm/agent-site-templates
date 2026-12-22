import type { CSSProperties } from 'react';

/** Joins class names, skipping falsy values. */
export const cn = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(' ');

/** Types a record of custom properties as a React style object. */
export const cssVars = (vars: Record<string, string>): CSSProperties => vars as CSSProperties;

/** `4.09`, `14.96` → one decimal from 10 up so matrix columns stay narrow. */
export const formatRatio = (ratio: number): string => (ratio >= 10 ? ratio.toFixed(1) : ratio.toFixed(2));

export const formatChroma = (chroma: number): string => chroma.toFixed(3);

/** `264°` for display, `+14°` / `−10°` when signed. */
export const formatDegrees = (degrees: number, signed = false): string => {
  const rounded = Math.round(degrees);
  if (!signed) return `${rounded}°`;
  if (rounded === 0) return '0°';
  return rounded > 0 ? `+${rounded}°` : `−${Math.abs(rounded)}°`;
};
