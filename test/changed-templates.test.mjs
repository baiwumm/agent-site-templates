import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classifyChanges } from '../scripts/changed-templates.mjs';

const existingIds = new Set(['templates/aurora-landing', 'components/orbit-slider']);

test('changes inside collections/<type>/<slug> select only those items as type/slug ids', () => {
  const result = classifyChanges(
    [
      'collections/components/orbit-slider/src/main.tsx',
      'collections/templates/aurora-landing/meta.json',
      'docs/workflow.md',
    ],
    { existingIds },
  );
  assert.deepEqual(result, {
    mode: 'changed',
    slugs: ['components/orbit-slider', 'templates/aurora-landing'],
  });
});

test('changes outside item folders or to folder READMEs select nothing', () => {
  const result = classifyChanges(
    [
      'docs/template-spec.md',
      'README.md',
      'README.en.md',
      '.github/CODEOWNERS',
      'collections/README.md',
      'collections/templates/README.md',
      'templates/old-layout/index.html',
    ],
    { existingIds },
  );
  assert.deepEqual(result, { mode: 'changed', slugs: [] });
});

test('an unknown type directory does not match item targets', () => {
  const result = classifyChanges(['collections/blocks/hero/index.html'], {
    existingIds: new Set(['blocks/hero']),
  });
  assert.deepEqual(result, { mode: 'changed', slugs: [] });
});

test('a deleted item folder has nothing to build', () => {
  const result = classifyChanges(
    ['collections/motion/removed-motion/index.html', 'collections/motion/removed-motion/meta.json'],
    { existingIds },
  );
  assert.deepEqual(result, { mode: 'changed', slugs: [] });
});

test('model brand logo changes only rebuild gallery pages, never all demos', () => {
  assert.deepEqual(
    classifyChanges(['scripts/lib/model-brands.mjs', 'test/model-brands.test.mjs'], { existingIds }),
    { mode: 'changed', slugs: [] },
  );
  assert.deepEqual(
    classifyChanges(
      ['scripts/lib/model-brands.mjs', 'collections/components/orbit-slider/src/main.tsx'],
      { existingIds },
    ),
    { mode: 'changed', slugs: ['components/orbit-slider'] },
  );
});

test('shared build inputs trigger a full build', () => {
  for (const filePath of [
    'scripts/build-site.mjs',
    'site/locales/zh.mjs',
    'site/app.js',
    'schema/template.schema.json',
    '.github/workflows/pages.yml',
    'package.json',
    'package-lock.json',
  ]) {
    assert.deepEqual(
      classifyChanges([filePath, 'collections/templates/aurora-landing/index.html'], { existingIds }),
      { mode: 'all', slugs: [] },
      `${filePath} should trigger a full build`,
    );
  }
});
