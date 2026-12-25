import assert from 'node:assert/strict';
import { test } from 'node:test';

import path from 'node:path';
import { validateItem } from '../scripts/lib/repo.mjs';
import {
  findNonCanonicalClasses,
  scanTemplateClasses,
} from '../scripts/lib/tailwind-classes.mjs';
import { makeTemplatesDir, writeTemplate } from './helpers.mjs';

function replacements(text) {
  return findNonCanonicalClasses(text).map((issue) => [issue.found, issue.replacement]);
}

test('spacing brackets with an exact numeric utility are flagged', () => {
  assert.deepEqual(replacements('class="max-w-[210px] h-[7px] min-h-[205px] p-[2px]"'), [
    ['max-w-[210px]', 'max-w-52.5'],
    ['h-[7px]', 'h-1.75'],
    ['min-h-[205px]', 'min-h-51.25'],
    ['p-[2px]', 'p-0.5'],
  ]);
});

test('negative spacing keeps its sign in the suggestion', () => {
  assert.deepEqual(replacements('class="-mt-[4px] left-[-8px]"'), [
    ['-mt-[4px]', '-mt-1'],
    ['left-[-8px]', '-left-2'],
  ]);
});

test('decimal opacity brackets become integer percentages', () => {
  assert.deepEqual(replacements('class="bg-white/[0.06] bg-emerald/[0.07] text-black/[0.5]"'), [
    ['/[0.06]', '/6'],
    ['/[0.07]', '/7'],
    ['/[0.5]', '/50'],
  ]);
});

test('rotate, scale and z-index brackets become numeric utilities', () => {
  assert.deepEqual(replacements('class="rotate-[-4deg] hover:rotate-[-1deg] active:scale-[0.98] z-[70]"'), [
    ['rotate-[-4deg]', '-rotate-4'],
    ['rotate-[-1deg]', '-rotate-1'],
    ['scale-[0.98]', 'scale-98'],
    ['z-[70]', 'z-70'],
  ]);
});

test('values without a canonical Tailwind equivalent are left alone', () => {
  const text = [
    'text-[13px]',
    'rounded-[18px]',
    'grid-cols-[64px_1fr]',
    'max-w-[calc(100vw-32px)]',
    'border-[#E2D5C3]',
    'shadow-[0_2px_0_#1749b5]',
    'ease-[cubic-bezier(0.22,1,0.36,1)]',
    'leading-[1.65]',
    'tracking-[0.12em]',
  ].join(' ');

  assert.deepEqual(replacements(text), []);
});

test('scanning skips dependencies, build output and non-code files', () => {
  const root = makeTemplatesDir();
  writeTemplate(root, 'scan-skip', {
    files: {
      'index.html': '<div class="max-w-[210px]"></div>\n',
      'node_modules/pkg/index.html': '<div class="h-[7px]"></div>\n',
      'dist/index.html': '<div class="w-[136px]"></div>\n',
      'README.md': 'Example: `z-[70]`\n',
    },
  });

  const issues = scanTemplateClasses(path.join(root, 'collections', 'templates', 'scan-skip'));
  assert.deepEqual(issues.map((issue) => issue.found), ['max-w-[210px]']);
});

test('validateItem rejects non-canonical classes with a replacement hint', () => {
  const root = makeTemplatesDir();
  writeTemplate(root, 'bad-classes', {
    files: {
      'index.html': '<div class="max-w-[210px] bg-white/[0.06]"></div>\n',
      'src/app.css': '.chip { @apply active:scale-[0.98]; }\n',
    },
  });

  const result = validateItem({ slug: 'bad-classes', baseDir: root });
  const errors = result.errors.join('\n');

  assert.match(errors, /non-canonical Tailwind class "max-w-\[210px\]".*use "max-w-52\.5"/);
  assert.match(errors, /non-canonical Tailwind class "\/\[0\.06\]".*use "\/6"/);
  assert.match(errors, /non-canonical Tailwind class "scale-\[0\.98\]".*use "scale-98"/);
  assert.match(errors, /src\/app\.css/);
});

test('validateItem accepts canonical classes', () => {
  const root = makeTemplatesDir();
  writeTemplate(root, 'good-classes', {
    files: {
      'index.html': '<div class="max-w-52.5 bg-white/6 active:scale-98 -rotate-4 z-70"></div>\n',
    },
  });

  const result = validateItem({ slug: 'good-classes', baseDir: root });
  assert.deepEqual(result.errors, []);
});