import type { Linear } from './oklch';

/** WCAG 2.1 relative luminance (0..1) of a linear-light sRGB colour. */
export function relativeLuminance([r, g, b]: Linear): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio, (L1 + 0.05) / (L2 + 0.05), with the lighter colour first. */
export function contrastRatio(y1: number, y2: number): number {
  return (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);
}

export const WCAG = Object.freeze({
  /** Normal text, AA. */
  aa: 4.5,
  /** Normal text, AAA. */
  aaa: 7,
  /** Large text (18pt regular or 14pt bold) and UI components / graphical objects. */
  large: 3,
});

export type Grade = 'aaa' | 'aa' | 'fail';

/** Grades a ratio against the normal-text thresholds. */
export function grade(ratio: number): Grade {
  if (ratio >= WCAG.aaa) return 'aaa';
  if (ratio >= WCAG.aa) return 'aa';
  return 'fail';
}
