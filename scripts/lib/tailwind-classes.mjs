import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Only code files are scanned: README/prompt examples may legitimately show arbitrary
// values, and built output or dependencies are not authored here.
const CODE_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
]);
const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist', '_site', '.git']);

// Utilities whose numeric form is `value / 4` because Tailwind's spacing unit is
// 0.25rem (4px). Order matters: longer names come before their suffixes.
const SPACING_UTILITIES = [
  'min-w',
  'min-h',
  'max-w',
  'max-h',
  'inset-x',
  'inset-y',
  'gap-x',
  'gap-y',
  'space-x',
  'space-y',
  'translate-x',
  'translate-y',
  'basis',
  'inset',
  'size',
  'left',
  'right',
  'top',
  'bottom',
  'gap',
  'px',
  'py',
  'pt',
  'pr',
  'pb',
  'pl',
  'mx',
  'my',
  'mt',
  'mr',
  'mb',
  'ml',
  'w',
  'h',
  'p',
  'm',
];

/** Formats a spacing multiplier without trailing zeros (52.50 -> 52.5). */
function formatNumber(value) {
  return Number(value.toFixed(2)).toString();
}

function spacingSuggestions(text) {
  const suggestions = [];
  const pattern = new RegExp(
    `(?<![\\w-])(-)?(${SPACING_UTILITIES.join('|')})-\\[(-?\\d+(?:\\.\\d+)?)px\\]`,
    'g',
  );

  for (const match of text.matchAll(pattern)) {
    const [, negativePrefix, utility, rawValue] = match;
    const pixels = Number(rawValue);
    if (!Number.isFinite(pixels) || !Number.isInteger(pixels)) continue;

    const signed = (negativePrefix ? -1 : 1) * (pixels / 4);
    const replacement = `${signed < 0 ? '-' : ''}${utility}-${formatNumber(Math.abs(signed))}`;
    suggestions.push({ found: match[0], replacement });
  }

  return suggestions;
}

function opacitySuggestions(text) {
  const suggestions = [];

  for (const match of text.matchAll(/\/\[0?\.(\d{1,2})\]/g)) {
    const percent = Number(`0.${match[1]}`) * 100;
    suggestions.push({ found: match[0], replacement: `/${formatNumber(percent)}` });
  }

  return suggestions;
}

function rotationSuggestions(text) {
  const suggestions = [];

  for (const match of text.matchAll(/(?<![\w-])(-)?rotate-\[(-?\d+(?:\.\d+)?)deg\]/g)) {
    const [, negativePrefix, rawValue] = match;
    const degrees = (negativePrefix ? -1 : 1) * Number(rawValue);
    const replacement = `${degrees < 0 ? '-' : ''}rotate-${formatNumber(Math.abs(degrees))}`;
    suggestions.push({ found: match[0], replacement });
  }

  return suggestions;
}

function scaleSuggestions(text) {
  const suggestions = [];

  for (const match of text.matchAll(/(?<![\w-])scale-\[(-?\d+(?:\.\d+)?)(%?)\]/g)) {
    const [, rawValue, hasPercent] = match;
    const value = Number(rawValue);
    const percent = hasPercent ? value : value * 100;
    if (!Number.isFinite(percent)) continue;
    suggestions.push({ found: match[0], replacement: `scale-${formatNumber(percent)}` });
  }

  return suggestions;
}

function zIndexSuggestions(text) {
  const suggestions = [];

  for (const match of text.matchAll(/(?<![\w-])z-\[(\d+)\]/g)) {
    suggestions.push({ found: match[0], replacement: `z-${match[1]}` });
  }

  return suggestions;
}

/**
 * Returns every Tailwind arbitrary value that has an exact canonical utility, with the
 * replacement. Covers the deterministic cases: spacing brackets, decimal opacity
 * brackets, rotate/scale degrees-percent values and integer z-index brackets. Colors,
 * shadows, grid templates, type sizes and other custom values are intentionally left
 * alone because Tailwind has no canonical equivalent for them.
 */
export function findNonCanonicalClasses(text) {
  return [
    ...spacingSuggestions(text),
    ...opacitySuggestions(text),
    ...rotationSuggestions(text),
    ...scaleSuggestions(text),
    ...zIndexSuggestions(text),
  ];
}

function* codeFiles(directory, skipped) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (skipped.has(entry.name)) continue;
      yield* codeFiles(path.join(directory, entry.name), skipped);
      continue;
    }

    if (entry.isFile() && CODE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      yield path.join(directory, entry.name);
    }
  }
}

/** Scans a template folder for non-canonical Tailwind classes, with relative paths. */
export function scanTemplateClasses(directory, { skipDirectories = [] } = {}) {
  const issues = [];
  const skipped = new Set([...IGNORED_DIRECTORIES, ...skipDirectories]);

  for (const file of codeFiles(directory, skipped)) {
    const text = readFileSync(file, 'utf8');
    for (const { found, replacement } of findNonCanonicalClasses(text)) {
      issues.push({
        file: path.relative(directory, file).split(path.sep).join('/'),
        found,
        replacement,
      });
    }
  }

  return issues;
}
