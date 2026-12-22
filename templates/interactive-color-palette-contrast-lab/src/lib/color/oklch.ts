// Oklab ↔ linear sRGB and the sRGB transfer curve. The constants are the published
// reference matrices (Björn Ottosson, "A perceptual color space for image processing",
// 2020) and the IEC 61966-2-1 sRGB opto-electronic transfer functions.

/** Linear-light sRGB, each channel nominally in 0..1 (intermediates may leave the range). */
export type Linear = readonly [number, number, number];

export interface Oklch {
  L: number;
  C: number;
  /** Hue angle in degrees. */
  H: number;
}

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

export function oklabToLinear(L: number, a: number, b: number): Linear {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function linearToOklab([r, g, b]: Linear): { L: number; a: number; b: number } {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function oklchToLinear({ L, C, H }: Oklch): Linear {
  const radians = (H * Math.PI) / 180;
  return oklabToLinear(L, C * Math.cos(radians), C * Math.sin(radians));
}

export function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function inGamut([r, g, b]: Linear): boolean {
  return r >= 0 && r <= 1 && g >= 0 && g <= 1 && b >= 0 && b <= 1;
}

/**
 * Resolves an OKLCH colour for the sRGB gamut: out-of-gamut colours keep their
 * lightness and hue while chroma is binary-searched down to the gamut edge.
 */
export function fitGamut(color: Oklch): Oklch & { clamped: boolean } {
  if (inGamut(oklchToLinear(color))) return { ...color, clamped: false };

  let low = 0;
  let high = color.C;
  for (let iteration = 0; iteration < 18; iteration += 1) {
    const mid = (low + high) / 2;
    if (inGamut(oklchToLinear({ L: color.L, C: mid, H: color.H }))) low = mid;
    else high = mid;
  }

  return { L: color.L, C: low, H: color.H, clamped: true };
}

/** 8-bit uppercase hex (`#RRGGBB`) of a linear-light colour; channels are clamped. */
export function linearToHex([r, g, b]: Linear): string {
  const channel = (c: number) =>
    Math.round(clamp01(linearToSrgb(c)) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

export function hexToLinear(hex: string): Linear {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((offset) =>
    srgbToLinear(Number.parseInt(value.slice(offset, offset + 2), 16) / 255),
  );
  return [r, g, b];
}
