import type { RampStep } from './color/ramp';

/** `Studio Indigo` → `studio-indigo`; always falls back to a usable token name. */
export function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'palette';
}

export type TokenFormat = 'css' | 'tailwind' | 'json';

const lines = (ramp: RampStep[], slug: string) =>
  ramp.map(({ step, hex, lch }) => {
    const note = `/* oklch(${(lch.L * 100).toFixed(1)}% ${(lch.C * 100).toFixed(2)}% ${lch.H.toFixed(1)}) */`;
    return `  --color-${slug}-${step}: ${hex.toLowerCase()}; ${note}`;
  });

export function buildCssVariables(ramp: RampStep[], name: string): string {
  return [
    `/* ${name} — 11-step OKLCH ramp exported from Nightshift */`,
    ':root {',
    ...lines(ramp, slugify(name)),
    '}',
    '',
  ].join('\n');
}

export function buildTailwindTheme(ramp: RampStep[], name: string): string {
  return [
    `/* ${name} — Tailwind CSS 4 theme; paste into your main CSS file */`,
    '@theme {',
    ...lines(ramp, slugify(name)),
    '}',
    '',
  ].join('\n');
}

export function buildTokensJson(ramp: RampStep[], name: string): string {
  const tokens = Object.fromEntries(
    ramp.map(({ step, hex }) => [String(step), { $value: hex.toLowerCase(), $type: 'color' }]),
  );
  return `${JSON.stringify({ color: { [slugify(name)]: tokens } }, null, 2)}\n`;
}

export const buildTokens = (format: TokenFormat, ramp: RampStep[], name: string): string => {
  switch (format) {
    case 'tailwind':
      return buildTailwindTheme(ramp, name);
    case 'json':
      return buildTokensJson(ramp, name);
    default:
      return buildCssVariables(ramp, name);
  }
};

export function exportFilename(format: TokenFormat, name: string): string {
  const slug = slugify(name);
  switch (format) {
    case 'tailwind':
      return `${slug}.tailwind.css`;
    case 'json':
      return `${slug}.tokens.json`;
    default:
      return `${slug}.css`;
  }
}
