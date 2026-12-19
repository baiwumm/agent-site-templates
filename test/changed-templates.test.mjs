import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classifyChanges } from '../scripts/changed-templates.mjs';

const existingSlugs = new Set(['aurora-landing', 'orbit-studio']);

test('changes inside template folders select only those templates', () => {
  const result = classifyChanges(
    ['templates/orbit-studio/src/main.tsx', 'templates/aurora-landing/meta.json', 'docs/workflow.md'],
    { existingSlugs },
  );
  assert.deepEqual(result, { mode: 'changed', slugs: ['aurora-landing', 'orbit-studio'] });
});

test('changes outside template folders that do not affect builds select nothing', () => {
  const result = classifyChanges(
    ['docs/template-spec.md', 'README.md', 'README.zh-CN.md', '.github/CODEOWNERS', 'templates/README.md'],
    { existingSlugs },
  );
  assert.deepEqual(result, { mode: 'changed', slugs: [] });
});

test('a deleted template folder has nothing to build', () => {
  const result = classifyChanges(['templates/removed-template/index.html', 'templates/removed-template/meta.json'], {
    existingSlugs,
  });
  assert.deepEqual(result, { mode: 'changed', slugs: [] });
});

test('shared build inputs trigger a full build', () => {
  for (const path of [
    'scripts/build-site.mjs',
    'site/locales/zh.mjs',
    'site/app.js',
    'schema/template.schema.json',
    '.github/workflows/pages.yml',
    'package.json',
    'package-lock.json',
  ]) {
    assert.deepEqual(
      classifyChanges([path, 'templates/aurora-landing/index.html'], { existingSlugs }),
      { mode: 'all', slugs: [] },
      `${path} should trigger a full build`,
    );
  }
});