import { fitGamut, hexToLinear, linearToHex, oklchToLinear, type Oklch } from './oklch';
import { relativeLuminance } from './contrast';

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];

export interface RampParams {
  /** Base OKLCH hue in degrees. */
  hue: number;
  /** Peak OKLCH chroma reached at the middle of the ramp. */
  chroma: number;
  /** Lightness distance between step 50 and step 950. */
  spread: number;
  /** Hue drift in degrees: step 50 sits at `hue − shift`, step 950 at `hue + shift`. */
  shift: number;
}

export interface RampStep {
  step: Step;
  /** 8-bit sRGB hex after gamut fitting. */
  hex: string;
  /** The OKLCH coordinates actually reached. */
  lch: Oklch;
  /** Chroma asked for before gamut fitting. */
  requestedC: number;
  clamped: boolean;
  /** WCAG relative luminance of the 8-bit colour. */
  luminance: number;
}

export const LIMITS = Object.freeze({
  hue: { min: 0, max: 360, step: 1 },
  chroma: { min: 0, max: 0.3, step: 0.005 },
  spread: { min: 0.4, max: 0.8, step: 0.01 },
  shift: { min: -30, max: 30, step: 1 },
});

// Lightness runs from a near-white top down a gently eased curve, so the mid steps
// get slightly more room than a straight line would give them.
const LIGHTNESS_TOP = 0.975;
const LIGHTNESS_GAMMA = 0.9;
// Chroma follows a sine hump peaking at step 500 with a generous floor, so the
// dark steps keep enough chroma to read as ink rather than grey.
const CHROMA_FLOOR = 0.22;
const CHROMA_POWER = 1.15;

export const normalizeHue = (hue: number) => ((hue % 360) + 360) % 360;

/** Generates the 11-step OKLCH ramp described by `params`. */
export function buildRamp(params: RampParams): RampStep[] {
  return STEPS.map((step, index) => {
    const t = index / (STEPS.length - 1);
    const L = LIGHTNESS_TOP - params.spread * Math.pow(t, LIGHTNESS_GAMMA);
    const hump = CHROMA_FLOOR + (1 - CHROMA_FLOOR) * Math.pow(Math.sin(Math.PI * t), CHROMA_POWER);
    const C = params.chroma * hump;
    const H = normalizeHue(params.hue + params.shift * (t - 0.5) * 2);

    const fitted = fitGamut({ L, C, H });
    const hex = linearToHex(oklchToLinear(fitted));

    return {
      step,
      hex,
      lch: { L: fitted.L, C: fitted.C, H: fitted.H },
      requestedC: C,
      clamped: fitted.clamped,
      luminance: relativeLuminance(hexToLinear(hex)),
    };
  });
}
