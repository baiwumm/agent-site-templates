import { contrastRatio, relativeLuminance } from './color/contrast';
import type { Oklch } from './color/oklch';
import { hexToLinear } from './color/oklch';
import type { RampStep, Step } from './color/ramp';

/** Anything that can be a side of a contrast pair: a ramp step plus the two neutrals. */
export type Key = 'white' | Step | 'black';

/** The steps the contrast matrix covers, in display order. */
export const MATRIX_KEYS: readonly Key[] = [
  'white', 50, 100, 200, 400, 500, 600, 700, 800, 900, 950, 'black',
];

export interface Swatch {
  hex: string;
  /** WCAG relative luminance of the 8-bit colour. */
  luminance: number;
}

export interface Palette {
  steps: Record<Step, Swatch>;
  swatches: Record<Key, Swatch>;
  /** OKLCH coordinates per key; the neutrals get their nominal values. */
  ramp: Record<Key, Oklch>;
}

/** A contrast pair: `fg` is used on top of `bg`. */
export interface Pair {
  fg: Key;
  bg: Key;
}

export const labelOf = (key: Key): string => (key === 'white' ? 'White' : key === 'black' ? 'Black' : String(key));

/** Collects the ramp plus pure white and black into one lookup for the matrix. */
export function buildPalette(ramp: RampStep[]): Palette {
  const steps = {} as Record<Step, Swatch>;
  const rampLch = {} as Record<Key, Oklch>;
  for (const { step, hex, luminance, lch } of ramp) {
    steps[step] = { hex, luminance };
    rampLch[step] = lch;
  }
  const swatches = {
    ...steps,
    white: { hex: '#FFFFFF', luminance: 1 },
    black: { hex: '#000000', luminance: 0 },
  } as Record<Key, Swatch>;
  rampLch.white = { L: 1, C: 0, H: 0 };
  rampLch.black = { L: 0, C: 0, H: 0 };
  return { steps, swatches, ramp: rampLch };
}

/** Relative luminance of a hex colour. */
export const luminanceOf = (hex: string): number => relativeLuminance(hexToLinear(hex));

/** White or ink, whichever reads better on a colour with this luminance. */
export function inkFor(luminance: number): string {
  return contrastRatio(luminance, 1) >= contrastRatio(luminance, 0.003) ? '#FFFFFF' : '#0A0A0C';
}
