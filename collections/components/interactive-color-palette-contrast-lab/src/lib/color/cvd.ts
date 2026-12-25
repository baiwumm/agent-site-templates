import { hexToLinear, linearToHex, type Linear } from './oklch';
import { relativeLuminance } from './contrast';

export type Cvd = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'mono';

/**
 * Simulates how a colour-blind observer sees a linear-light sRGB colour.
 *
 * - Protanopia and deuteranopia follow Viénot, Brettel & Mollon (1999), "Digital video
 *   colourmaps for checking the legibility of displays by dichromats": the colour is
 *   expressed in Smith–Pokorny cone fundamentals (eq. 4), the missing cone's response is
 *   replaced by its projection on the reduced plane (eq. 5), and the result is mapped
 *   back to RGB (eq. 6). The paper's optional gamut pre-scaling is left out so the
 *   neutral axis stays fixed; out-of-gamut results are clamped instead.
 * - Tritanopia is not defined by Viénot et al.; it uses the severity-1.0 matrix of
 *   Machado, Oliveira & Fernandes (2009), "A physiologically-based model for simulation
 *   of color vision deficiency", applied in linear RGB.
 * - Mono keeps only WCAG relative luminance (achromatopsia-style preview).
 *
 * Results may leave the sRGB gamut; `simulateHex` clamps them.
 */
export function simulateLinear([r, g, b]: Linear, cvd: Cvd): Linear {
  if (cvd === 'normal') return [r, g, b];

  if (cvd === 'mono') {
    const y = relativeLuminance([r, g, b]);
    return [y, y, y];
  }

  if (cvd === 'tritanopia') {
    return [
      1.255528 * r - 0.076749 * g - 0.178779 * b,
      -0.078411 * r + 0.930809 * g + 0.147602 * b,
      0.004733 * r + 0.691367 * g + 0.3039 * b,
    ];
  }

  // eq. 4 — linear sRGB → (L, M, S)
  const l = 17.8824 * r + 43.5161 * g + 4.11935 * b;
  const m = 3.45565 * r + 27.1554 * g + 3.86714 * b;
  const s = 0.0299566 * r + 0.184309 * g + 1.46709 * b;

  // eq. 5 — replace the response of the missing photopigment
  const l2 = cvd === 'protanopia' ? 2.02344 * m - 2.52581 * s : l;
  const m2 = cvd === 'deuteranopia' ? 0.494207 * l + 1.24827 * s : m;

  // eq. 6 — (L', M', S') → linear sRGB
  return [
    0.080944 * l2 - 0.130504 * m2 + 0.116721 * s,
    -0.0102485 * l2 + 0.0540194 * m2 - 0.113615 * s,
    -0.000365294 * l2 - 0.00412163 * m2 + 0.693513 * s,
  ];
}

/** Hex convenience wrapper around `simulateLinear`; `normal` returns the input unchanged. */
export function simulateHex(hex: string, cvd: Cvd): string {
  if (cvd === 'normal') return hex;
  return linearToHex(simulateLinear(hexToLinear(hex), cvd));
}
