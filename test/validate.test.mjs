import assert from 'node:assert/strict';
import { readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  CATEGORIES,
  ITEM_TYPES,
  LICENSES,
  META_KEYS,
  RESERVED_SLUGS,
  SOURCE_TYPES,
  validateItem,
  validateRepository,
} from '../scripts/lib/repo.mjs';
import { SHOWCASE_END, SHOWCASE_START, renderShowcase } from '../scripts/lib/readme-index.mjs';
import { makeTemplatesDir, pngBytes, projectFiles, writeTemplate } from './helpers.mjs';

function errorsFor(repoRoot, slug, type = 'templates') {
  return validateItem({ type, slug, baseDir: repoRoot }).errors;
}

test('a valid static template has no errors or warnings', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'valid-static');
  const result = validateItem({ slug: 'valid-static', baseDir: repoRoot });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('a valid project template builds its entry from buildOutput', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'valid-project', {
    meta: { buildOutput: 'dist', stack: ['vite'] },
    files: projectFiles(),
  });
  const result = validateItem({ slug: 'valid-project', baseDir: repoRoot });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('every documented meta field is accepted', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'all-fields', {
    meta: {
      $schema: '../../../schema/template.schema.json',
      featured: true,
      updatedAt: '2026-02-01',
      buildOutput: 'dist',
    },
    files: projectFiles(),
  });
  const result = validateItem({ slug: 'all-fields', baseDir: repoRoot });
  assert.deepEqual(result.errors.filter((error) => error.startsWith('unknown field')), []);
  assert.deepEqual(result.warnings, []);
});

test('items in collections/<type>/<slug> are discovered across all types', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'a-site', { type: 'templates' });
  writeTemplate(repoRoot, 'a-card', { type: 'components' });
  writeTemplate(repoRoot, 'a-shader', { type: 'motion' });
  writeTemplate(repoRoot, 'swiss', { type: 'styles' });

  const report = validateRepository({ baseDir: repoRoot, checkReadmeIndex: false });
  assert.deepEqual(report.errors, []);
  assert.equal(report.count, 4);
  assert.deepEqual(
    report.results.map((result) => result.id).sort(),
    ['components/a-card', 'motion/a-shader', 'styles/swiss', 'templates/a-site'],
  );
});

test('type must match the containing directory', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'misplaced', { type: 'templates' });
  const metaPath = path.join(repoRoot, 'collections', 'templates', 'misplaced', 'meta.json');
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  meta.type = 'components';
  writeFileSync(metaPath, JSON.stringify(meta));
  assert.match(errorsFor(repoRoot, 'misplaced').join('\n'), /must match the containing directory/);
});

test('category is validated per type and optional for styles', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'bad-component-category', { type: 'components', meta: { category: 'landing-page' } });
  assert.match(
    errorsFor(repoRoot, 'bad-component-category', 'components').join('\n'),
    /"category" for components must be one of/,
  );

  writeTemplate(repoRoot, 'good-component-category', { type: 'components', meta: { category: 'navigation' } });
  assert.deepEqual(errorsFor(repoRoot, 'good-component-category', 'components'), []);

  writeTemplate(repoRoot, 'motion-ok', { type: 'motion', meta: { category: 'shader' } });
  assert.deepEqual(errorsFor(repoRoot, 'motion-ok', 'motion'), []);

  writeTemplate(repoRoot, 'swiss-no-category', { type: 'styles' });
  assert.deepEqual(errorsFor(repoRoot, 'swiss-no-category', 'styles'), []);
});

test('style is required for non-styles types and must be kebab-case', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'no-style', { type: 'components' });
  const metaPath = path.join(repoRoot, 'collections', 'components', 'no-style', 'meta.json');
  const raw = JSON.parse(readFileSync(metaPath));
  delete raw.style;
  writeFileSync(metaPath, JSON.stringify(raw));
  assert.match(errorsFor(repoRoot, 'no-style', 'components').join('\n'), /"style" must be a lowercase kebab-case/);

  writeTemplate(repoRoot, 'bad-style', { meta: { style: 'Warm Paper' } });
  assert.match(errorsFor(repoRoot, 'bad-style').join('\n'), /"style" must be a lowercase kebab-case/);
});


test('styles items must include substantive DESIGN.md and valid tokens.json', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'swiss', { type: 'styles', omit: ['DESIGN.md', 'tokens.json'] });
  const missing = errorsFor(repoRoot, 'swiss', 'styles').join('\n');
  assert.match(missing, /missing DESIGN\.md/);
  assert.match(missing, /styles must include tokens\.json/);

  writeTemplate(repoRoot, 'thin-design', { type: 'styles', files: { 'DESIGN.md': 'too short\n', 'tokens.json': '[]' } });
  const invalid = errorsFor(repoRoot, 'thin-design', 'styles').join('\n');
  assert.match(invalid, /DESIGN\.md should be substantive/);
  assert.match(invalid, /tokens\.json must contain a JSON object/);
});

test('slugs must be globally unique across types', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'shared-name', { type: 'templates' });
  writeTemplate(repoRoot, 'shared-name', { type: 'components' });
  const report = validateRepository({ baseDir: repoRoot, checkReadmeIndex: false });
  assert.match(report.errors.join('\n'), /slugs must be globally unique/);
});

test('the slug must match the folder name', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'folder-name', { meta: { slug: 'other-name' } });
  assert.match(errorsFor(repoRoot, 'folder-name').join('\n'), /must match the folder name/);
});

test('a slug that collides with a generated site path is rejected', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'previews');
  assert.match(errorsFor(repoRoot, 'previews').join('\n'), /reserved for the generated site/);
});

test('adapted templates need CREDITS.md', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'adapted-no-credits', {
    meta: { source: { type: 'adapted', url: 'https://example.com/source', license: 'MIT' } },
  });
  assert.match(errorsFor(repoRoot, 'adapted-no-credits').join('\n'), /CREDITS\.md/);

  writeTemplate(repoRoot, 'adapted-with-credits', {
    meta: { source: { type: 'adapted', url: 'https://example.com/source', license: 'MIT' } },
    files: { 'CREDITS.md': `# Credits\n\n${'Source and licence notes.'.repeat(3)}\n` },
  });
  assert.deepEqual(errorsFor(repoRoot, 'adapted-with-credits'), []);
});

test('source declarations are enforced per type', () => {
  const repoRoot = makeTemplatesDir();

  writeTemplate(repoRoot, 'original-with-url', {
    meta: { source: { type: 'original', url: 'https://example.com' } },
  });
  assert.match(errorsFor(repoRoot, 'original-with-url').join('\n'), /must be omitted/);

  writeTemplate(repoRoot, 'inspired-without-url', {
    meta: { source: { type: 'inspired-by' } },
  });
  assert.match(errorsFor(repoRoot, 'inspired-without-url').join('\n'), /"source\.url" is required/);

  writeTemplate(repoRoot, 'adapted-without-license', {
    meta: { source: { type: 'adapted', url: 'https://example.com' } },
    files: { 'CREDITS.md': `# Credits\n\n${'Source and licence notes.'.repeat(3)}\n` },
  });
  assert.match(
    errorsFor(repoRoot, 'adapted-without-license').join('\n'),
    /"source\.license" is required/,
  );
});

test('unknown meta fields are rejected', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'unknown-field', { meta: { colour: 'green' } });
  assert.match(errorsFor(repoRoot, 'unknown-field').join('\n'), /unknown field "meta\.colour"/);
});

test('the preview must exist, be under 2 MB, and warn above 1 MB', () => {
  const repoRoot = makeTemplatesDir();

  writeTemplate(repoRoot, 'no-preview', { omit: ['preview.png'] });
  assert.match(errorsFor(repoRoot, 'no-preview').join('\n'), /preview image not found/);

  const png = pngBytes(1440, 900);
  const paddedPng = (bytes) => Buffer.concat([png, Buffer.alloc(bytes - png.length)]);
  writeTemplate(repoRoot, 'huge-preview', { files: { 'preview.png': paddedPng(2 * 1024 * 1024 + 1) } });
  assert.match(errorsFor(repoRoot, 'huge-preview').join('\n'), /maximum is 2\.00 MB/);

  writeTemplate(repoRoot, 'big-preview', { files: { 'preview.png': paddedPng(1024 * 1024 + 1) } });
  const result = validateItem({ slug: 'big-preview', baseDir: repoRoot });
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join('\n'), /consider compressing/);
});

test('project templates need a lockfile and a build script', () => {
  const repoRoot = makeTemplatesDir();

  writeTemplate(repoRoot, 'no-lock', {
    meta: { buildOutput: 'dist' },
    files: projectFiles(),
    omit: ['package-lock.json'],
  });
  assert.match(errorsFor(repoRoot, 'no-lock').join('\n'), /must include package-lock\.json/);

  writeTemplate(repoRoot, 'no-build-script', {
    meta: { buildOutput: 'dist' },
    files: {
      ...projectFiles(),
      'package.json': '{"name":"fixture","private":true,"scripts":{}}\n',
    },
  });
  assert.match(
    errorsFor(repoRoot, 'no-build-script').join('\n'),
    /must define "scripts\.build"/,
  );
});

test('buildOutput on a static template fails validation', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'static-build-output', { meta: { buildOutput: 'dist' } });
  const result = validateItem({ slug: 'static-build-output', baseDir: repoRoot });
  assert.match(result.errors.join('\n'), /"buildOutput" is only allowed for project items/);
  assert.deepEqual(result.warnings, []);
});

test('updatedAt must be a valid date that is not before createdAt', () => {
  const repoRoot = makeTemplatesDir();

  writeTemplate(repoRoot, 'bad-updated', { meta: { updatedAt: '2025-12-31' } });
  assert.match(errorsFor(repoRoot, 'bad-updated').join('\n'), /must not be earlier/);

  writeTemplate(repoRoot, 'malformed-updated', { meta: { updatedAt: '2026-13-01' } });
  assert.match(errorsFor(repoRoot, 'malformed-updated').join('\n'), /"updatedAt" must be a valid date/);
});

test('symlinks inside a template are rejected', (t) => {
  const repoRoot = makeTemplatesDir();
  const itemDir = writeTemplate(repoRoot, 'with-symlink');

  try {
    symlinkSync(path.join(itemDir, 'index.html'), path.join(itemDir, 'alias.html'), 'file');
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

  assert.match(errorsFor(repoRoot, 'with-symlink').join('\n'), /symlinks are not allowed/);
});

test('the repository check keeps the README showcase blocks in sync when enabled', () => {
  const repoRoot = makeTemplatesDir();
  writeTemplate(repoRoot, 'first-in-library');
  const records = validateRepository({ baseDir: repoRoot, checkReadmeIndex: false }).results.map(
    (result) => result.meta,
  );
  writeFileSync(
    path.join(repoRoot, 'README.md'),
    `${SHOWCASE_START}\n${renderShowcase(records, 'zh')}\n${SHOWCASE_END}\n`,
  );
  writeFileSync(
    path.join(repoRoot, 'README.en.md'),
    `${SHOWCASE_START}\n${renderShowcase(records, 'en')}\n${SHOWCASE_END}\n`,
  );
  assert.deepEqual(
    validateRepository({ baseDir: repoRoot, checkReadmeIndex: true, readmeDir: repoRoot }).errors,
    [],
  );

  writeTemplate(repoRoot, 'second-template', { type: 'components' });
  const checked = validateRepository({
    baseDir: repoRoot,
    checkReadmeIndex: true,
    readmeDir: repoRoot,
  });
  assert.match(checked.errors.join('\n'), /README\.md template index \(showcase\) is out of date/);
  assert.match(checked.errors.join('\n'), /README\.en\.md template index \(showcase\) is out of date/);

  const unchecked = validateRepository({
    baseDir: repoRoot,
    checkReadmeIndex: false,
    readmeDir: repoRoot,
  });
  assert.deepEqual(unchecked.errors, []);
});

test('the real repository validates cleanly, README showcase and dependabot included', () => {
  const report = validateRepository();
  assert.deepEqual(report.errors, []);
});

test('validator constants stay in step with the schema and the site', () => {
  assert.ok(RESERVED_SLUGS.has('previews'));
  assert.ok(RESERVED_SLUGS.has('prompts'));
  assert.ok(RESERVED_SLUGS.has('assets'));
  assert.ok(RESERVED_SLUGS.has('en'), 'the English gallery route must be reserved');
  assert.ok(!RESERVED_SLUGS.has('index.html'), 'names with dots cannot be slugs');

  for (const field of ['type', 'slug', 'title', 'description', 'category', 'style', 'tags', 'createdAt', 'updatedAt', 'stack', 'models', 'source', 'license', 'entry', 'preview', 'buildOutput', 'featured']) {
    assert.ok(META_KEYS.has(field), `META_KEYS is missing ${field}`);
  }

  assert.ok(ITEM_TYPES.includes('templates') && ITEM_TYPES.includes('motion'));
  assert.ok(CATEGORIES.includes('landing-page') && CATEGORIES.includes('cards') && CATEGORIES.includes('shader'));
  assert.ok(LICENSES.includes('MIT'));
  assert.deepEqual(SOURCE_TYPES, ['original', 'inspired-by', 'adapted']);
});
