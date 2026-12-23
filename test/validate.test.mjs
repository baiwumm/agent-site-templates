import assert from 'node:assert/strict';
import { symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  CATEGORIES,
  LICENSES,
  META_KEYS,
  RESERVED_SLUGS,
  SOURCE_TYPES,
  validateRepository,
  validateTemplate,
} from '../scripts/lib/repo.mjs';
import { SHOWCASE_END, SHOWCASE_START, renderShowcase } from '../scripts/lib/readme-index.mjs';
import { makeTemplatesDir, projectFiles, writeTemplate } from './helpers.mjs';

function errorsFor(templatesDir, slug) {
  return validateTemplate(slug, templatesDir).errors;
}

test('a valid static template has no errors or warnings', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'valid-static');
  const result = validateTemplate('valid-static', templatesDir);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('a valid project template builds its entry from buildOutput', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'valid-project', {
    meta: { buildOutput: 'dist', stack: ['vite'] },
    files: projectFiles(),
  });
  const result = validateTemplate('valid-project', templatesDir);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('every documented meta field is accepted', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'all-fields', {
    meta: {
      $schema: '../../schema/template.schema.json',
      featured: true,
      updatedAt: '2026-02-01',
      buildOutput: 'dist',
    },
    files: projectFiles(),
  });
  const result = validateTemplate('all-fields', templatesDir);
  assert.deepEqual(result.errors.filter((error) => error.startsWith('unknown field')), []);
  assert.deepEqual(result.warnings, []);
});

test('the slug must match the folder name', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'folder-name', { meta: { slug: 'other-name' } });
  assert.match(errorsFor(templatesDir, 'folder-name').join('\n'), /must match the folder name/);
});

test('a slug that collides with a generated site path is rejected', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'assets');
  assert.match(errorsFor(templatesDir, 'assets').join('\n'), /reserved for the generated site/);
});

test('adapted templates need CREDITS.md', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'adapted-no-credits', {
    meta: { source: { type: 'adapted', url: 'https://example.com/source', license: 'MIT' } },
  });
  assert.match(errorsFor(templatesDir, 'adapted-no-credits').join('\n'), /CREDITS\.md/);

  writeTemplate(templatesDir, 'adapted-with-credits', {
    meta: { source: { type: 'adapted', url: 'https://example.com/source', license: 'MIT' } },
    files: { 'CREDITS.md': `# Credits\n\n${'Source and licence notes.'.repeat(3)}\n` },
  });
  assert.deepEqual(errorsFor(templatesDir, 'adapted-with-credits'), []);
});

test('source declarations are enforced per type', () => {
  const templatesDir = makeTemplatesDir();

  writeTemplate(templatesDir, 'original-with-url', {
    meta: { source: { type: 'original', url: 'https://example.com' } },
  });
  assert.match(errorsFor(templatesDir, 'original-with-url').join('\n'), /must be omitted/);

  writeTemplate(templatesDir, 'inspired-without-url', {
    meta: { source: { type: 'inspired-by' } },
  });
  assert.match(errorsFor(templatesDir, 'inspired-without-url').join('\n'), /"source\.url" is required/);

  writeTemplate(templatesDir, 'adapted-without-license', {
    meta: { source: { type: 'adapted', url: 'https://example.com' } },
    files: { 'CREDITS.md': `# Credits\n\n${'Source and licence notes.'.repeat(3)}\n` },
  });
  assert.match(
    errorsFor(templatesDir, 'adapted-without-license').join('\n'),
    /"source\.license" is required/,
  );
});

test('unknown meta fields are rejected', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'unknown-field', { meta: { colour: 'green' } });
  assert.match(errorsFor(templatesDir, 'unknown-field').join('\n'), /unknown field "meta\.colour"/);
});

test('the preview must exist, be under 2 MB, and warn above 1 MB', () => {
  const templatesDir = makeTemplatesDir();

  writeTemplate(templatesDir, 'no-preview', { omit: ['preview.png'] });
  assert.match(errorsFor(templatesDir, 'no-preview').join('\n'), /preview image not found/);

  writeTemplate(templatesDir, 'huge-preview', { files: { 'preview.png': Buffer.alloc(2 * 1024 * 1024 + 1) } });
  assert.match(errorsFor(templatesDir, 'huge-preview').join('\n'), /maximum is 2\.00 MB/);

  writeTemplate(templatesDir, 'big-preview', { files: { 'preview.png': Buffer.alloc(1024 * 1024 + 1) } });
  const result = validateTemplate('big-preview', templatesDir);
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join('\n'), /consider compressing/);
});

test('project templates need a lockfile and a build script', () => {
  const templatesDir = makeTemplatesDir();

  writeTemplate(templatesDir, 'no-lock', {
    meta: { buildOutput: 'dist' },
    files: projectFiles(),
    omit: ['package-lock.json'],
  });
  assert.match(errorsFor(templatesDir, 'no-lock').join('\n'), /must include package-lock\.json/);

  writeTemplate(templatesDir, 'no-build-script', {
    meta: { buildOutput: 'dist' },
    files: {
      ...projectFiles(),
      'package.json': '{"name":"fixture","private":true,"scripts":{}}\n',
    },
  });
  assert.match(
    errorsFor(templatesDir, 'no-build-script').join('\n'),
    /must define "scripts\.build"/,
  );
});

test('buildOutput on a static template only warns', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'static-build-output', { meta: { buildOutput: 'dist' } });
  const result = validateTemplate('static-build-output', templatesDir);
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join('\n'), /only used for templates with a package\.json/);
});

test('updatedAt must be a valid date that is not before createdAt', () => {
  const templatesDir = makeTemplatesDir();

  writeTemplate(templatesDir, 'bad-updated', { meta: { updatedAt: '2025-12-31' } });
  assert.match(errorsFor(templatesDir, 'bad-updated').join('\n'), /must not be earlier/);

  writeTemplate(templatesDir, 'malformed-updated', { meta: { updatedAt: '2026-13-01' } });
  assert.match(errorsFor(templatesDir, 'malformed-updated').join('\n'), /"updatedAt" must be a valid date/);
});

test('symlinks inside a template are rejected', (t) => {
  const templatesDir = makeTemplatesDir();
  const templateDir = writeTemplate(templatesDir, 'with-symlink');

  try {
    symlinkSync(path.join(templateDir, 'index.html'), path.join(templateDir, 'alias.html'), 'file');
  } catch (error) {
    if (
      error.code === 'EPERM' ||
      error.code === 'EACCES' ||
      (process.platform === 'win32' && error.code === 'EBADF')
    ) {
      t.skip(`creating symlinks is unavailable on this machine (${error.code})`);
      return;
    }
    throw error;
  }

  assert.match(errorsFor(templatesDir, 'with-symlink').join('\n'), /symlinks are not allowed/);
});

test('the repository check keeps the README showcase blocks in sync when enabled', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'first-in-library');
  // The check compares against these fixture READMEs, not the repository's own.
  const records = validateRepository({ baseDir: templatesDir, checkReadmeIndex: false }).results.map(
    (result) => result.meta,
  );
  writeFileSync(
    path.join(templatesDir, 'README.md'),
    `${SHOWCASE_START}\n${renderShowcase(records, 'en')}\n${SHOWCASE_END}\n`,
  );
  writeFileSync(
    path.join(templatesDir, 'README.zh-CN.md'),
    `${SHOWCASE_START}\n${renderShowcase(records, 'zh')}\n${SHOWCASE_END}\n`,
  );
  assert.deepEqual(
    validateRepository({ baseDir: templatesDir, checkReadmeIndex: true, readmeDir: templatesDir }).errors,
    [],
  );

  // Adding a template changes the expected showcase count, making both READMEs stale.
  writeTemplate(templatesDir, 'second-template');
  const checked = validateRepository({
    baseDir: templatesDir,
    checkReadmeIndex: true,
    readmeDir: templatesDir,
  });
  assert.match(checked.errors.join('\n'), /README\.md template index \(showcase\) is out of date/);
  assert.match(checked.errors.join('\n'), /README\.zh-CN\.md template index \(showcase\) is out of date/);

  const unchecked = validateRepository({
    baseDir: templatesDir,
    checkReadmeIndex: false,
    readmeDir: templatesDir,
  });
  assert.deepEqual(unchecked.errors, []);
});

test('the real repository validates cleanly, README showcase included', () => {
  const report = validateRepository();
  assert.deepEqual(report.errors, []);
});

test('validator constants stay in step with the schema and the site', () => {
  assert.ok(RESERVED_SLUGS.has('templates'));
  assert.ok(RESERVED_SLUGS.has('previews'));
  assert.ok(RESERVED_SLUGS.has('assets'));
  assert.ok(RESERVED_SLUGS.has('zh'), 'the Chinese gallery route must be reserved');
  assert.ok(!RESERVED_SLUGS.has('index.html'), 'names with dots cannot be slugs');

  for (const field of ['slug', 'title', 'description', 'category', 'tags', 'createdAt', 'updatedAt', 'stack', 'models', 'source', 'license', 'entry', 'preview', 'buildOutput', 'featured']) {
    assert.ok(META_KEYS.has(field), `META_KEYS is missing ${field}`);
  }

  assert.ok(CATEGORIES.includes('landing-page'));
  assert.ok(LICENSES.includes('MIT'));
  assert.deepEqual(SOURCE_TYPES, ['original', 'inspired-by', 'adapted']);
});
