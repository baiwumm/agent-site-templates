import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { validateRepository, validateTemplate } from '../scripts/lib/repo.mjs';
import {
  SHOWCASE_END,
  SHOWCASE_START,
  hasIndexBlocks,
  renderShowcase,
  staleIndexBlocks,
  syncReadmeIndex,
} from '../scripts/lib/readme-index.mjs';
import { makeTemplatesDir, writeTemplate } from './helpers.mjs';

function fixtureRepo() {
  const root = makeTemplatesDir();
  const baseDir = path.join(root, 'templates');
  mkdirSync(baseDir, { recursive: true });
  writeTemplate(baseDir, 'fixture-a');
  writeTemplate(baseDir, 'fixture-b', { meta: { featured: true, createdAt: '2026-01-02' } });

  const records = validateRepository({ baseDir, checkReadmeIndex: false }).results.map(
    (result) => result.meta,
  );

  return { root, baseDir, records };
}

function readmeContent(records, locale) {
  return `# Library\n\n${SHOWCASE_START}\n${renderShowcase(records, locale)}\n${SHOWCASE_END}\n`;
}

function writeReadmes(root, records) {
  writeFileSync(path.join(root, 'README.md'), readmeContent(records, 'en'));
  writeFileSync(path.join(root, 'README.zh-CN.md'), readmeContent(records, 'zh'));
}

test('a fresh generated showcase passes the repository check', () => {
  const { root, baseDir, records } = fixtureRepo();
  writeReadmes(root, records);

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.deepEqual(report.errors, []);
});

test('the showcase pins the gallery homepage, not the newest template', () => {
  const { records } = fixtureRepo();
  const showcase = renderShowcase(records, 'en');

  // The hero image is a committed site screenshot and the caption tracks the count;
  // neither may drift when a new template is merged.
  assert.match(showcase, /src="docs\/assets\/site-hero\.png"/);
  assert.match(showcase, /href="https:\/\/templates\.baiwumm\.com\/"/);
  assert.match(showcase, /2 templates, live on GitHub Pages/);
  assert.doesNotMatch(showcase, /templates\/fixture-[ab]/);
  assert.match(renderShowcase(records, 'zh'), /2 个模板/);
});

test('a stale generated showcase fails with a sync hint', () => {
  const { root, baseDir, records } = fixtureRepo();
  writeReadmes(root, records);
  writeFileSync(
    path.join(root, 'README.md'),
    readmeContent(records, 'en').replace('2 templates', '99 templates'),
  );

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.match(report.errors.join('\n'), /README\.md template index .* is out of date; run "npm run sync"/);
  assert.doesNotMatch(report.errors.join('\n'), /README\.zh-CN\.md template index/);

  writeTemplate(baseDir, 'fixture-c');
  const drifted = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.match(drifted.errors.join('\n'), /README\.zh-CN\.md template index \(showcase\) is out of date/);
});

test('syncReadmeIndex repairs a stale showcase and is idempotent', () => {
  const { root, records } = fixtureRepo();
  writeReadmes(root, records);
  const stale = readmeContent(records, 'en').replace('2 templates', '99 templates');
  writeFileSync(path.join(root, 'README.md'), stale);

  const updated = syncReadmeIndex({ readmeDir: root, records });
  assert.deepEqual(updated, ['README.md']);

  const secondPass = syncReadmeIndex({ readmeDir: root, records });
  assert.deepEqual(secondPass, []);

  assert.equal(readFileSync(path.join(root, 'README.md'), 'utf8'), readmeContent(records, 'en'));
});

test('READMEs with a fresh showcase need no per-template rows and are not scanned for stale rows', () => {
  const { root, baseDir, records } = fixtureRepo();
  writeReadmes(root, records);
  const extraLine = '\nSee [templates/listed-somewhere](templates/ghost-template/) for notes.\n';
  writeFileSync(
    path.join(root, 'README.zh-CN.md'),
    readmeContent(records, 'zh') + extraLine,
  );

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.deepEqual(report.errors, []);
});

test('files without showcase markers are reported stale and left untouched by sync', () => {
  const { root, baseDir, records } = fixtureRepo();
  const legacy = '# Library\n\nNo generated markers here.\n';
  writeFileSync(path.join(root, 'README.md'), legacy);
  writeFileSync(path.join(root, 'README.zh-CN.md'), legacy);

  assert.equal(hasIndexBlocks(legacy), false);
  assert.deepEqual(staleIndexBlocks(legacy, records, 'en'), ['showcase']);
  assert.deepEqual(syncReadmeIndex({ readmeDir: root, records }), []);
  assert.equal(readFileSync(path.join(root, 'README.md'), 'utf8'), legacy);

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.match(report.errors.join('\n'), /README\.md template index \(showcase\) is out of date/);
  assert.match(report.errors.join('\n'), /README\.zh-CN\.md template index \(showcase\) is out of date/);
});

test('previewOptional downgrades a missing preview to a warning', () => {
  const { baseDir } = fixtureRepo();
  writeTemplate(baseDir, 'bootstrap-strict', { omit: ['preview.png'] });
  writeTemplate(baseDir, 'bootstrap-optional', { omit: ['preview.png'] });

  const strict = validateTemplate('bootstrap-strict', baseDir);
  assert.match(strict.errors.join('\n'), /preview image not found/);

  const optional = validateTemplate('bootstrap-optional', baseDir, { previewOptional: true });
  assert.deepEqual(optional.errors, []);
  assert.match(optional.warnings.join('\n'), /preview image not found: .*npm run screenshot/);

  const repository = validateRepository({
    baseDir,
    checkReadmeIndex: false,
    previewOptionalSlugs: ['bootstrap-optional'],
  });
  const optionalResult = repository.results.find((result) => result.slug === 'bootstrap-optional');
  assert.deepEqual(optionalResult.errors, []);

  const strictResult = repository.results.find((result) => result.slug === 'bootstrap-strict');
  assert.match(strictResult.errors.join('\n'), /preview image not found/);
});
