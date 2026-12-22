import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { validateRepository, validateTemplate } from '../scripts/lib/repo.mjs';
import {
  SHOWCASE_END,
  SHOWCASE_START,
  TABLE_END,
  TABLE_START,
  renderIndexBlocks,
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
  const { showcase, table } = renderIndexBlocks(records, locale);
  return `${SHOWCASE_START}\n${showcase}\n${SHOWCASE_END}\n\n# Library\n\n${TABLE_START}\n${table}\n${TABLE_END}\n`;
}

function writeReadmes(root, records) {
  writeFileSync(path.join(root, 'README.md'), readmeContent(records, 'en'));
  writeFileSync(path.join(root, 'README.zh-CN.md'), readmeContent(records, 'zh'));
}

test('a fresh generated index passes the repository check', () => {
  const { root, baseDir, records } = fixtureRepo();
  writeReadmes(root, records);

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.deepEqual(report.errors, []);
});

test('the featured template leads the generated table', () => {
  const { records } = fixtureRepo();
  const { table } = renderIndexBlocks(records, 'en');
  const positionA = table.indexOf('fixture-a');
  const positionB = table.indexOf('fixture-b');

  assert.ok(positionB > 0 && positionB < positionA, 'fixture-b is featured and must sort first');
});

test('the showcase pins the gallery homepage, not the newest template', () => {
  const { records } = fixtureRepo();
  const { showcase } = renderIndexBlocks(records, 'en');

  // The hero image is a committed site screenshot and the caption tracks the count;
  // neither may drift when a new template is merged.
  assert.match(showcase, /src="docs\/assets\/site-hero\.png"/);
  assert.match(showcase, /href="https:\/\/templates\.baiwumm\.com\/"/);
  assert.match(showcase, /2 templates, live on GitHub Pages/);
  assert.doesNotMatch(showcase, /templates\/fixture-[ab]/);
});

test('generated demo links omit the trailing slash', () => {
  const { records } = fixtureRepo();
  const { table } = renderIndexBlocks(records, 'en');

  assert.match(table, /\]\(https:\/\/templates\.baiwumm\.com\/fixture-a\)/);
  assert.doesNotMatch(table, /https:\/\/templates\.baiwumm\.com\/[a-z0-9-]+\//);
});

test('a stale generated index fails with a sync hint', () => {
  const { root, baseDir, records } = fixtureRepo();
  writeReadmes(root, records);
  writeFileSync(
    path.join(root, 'README.md'),
    readmeContent(records, 'en').replace('Fixture Template', 'Renamed Template'),
  );

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.match(report.errors.join('\n'), /README\.md template index .* is out of date; run "npm run sync"/);
  assert.doesNotMatch(report.errors.join('\n'), /README\.zh-CN\.md template index/);
});

test('syncReadmeIndex repairs a stale index and is idempotent', () => {
  const { root, records } = fixtureRepo();
  writeReadmes(root, records);
  const stale = readmeContent(records, 'en').replace('fixture-a', 'renamed-a');
  writeFileSync(path.join(root, 'README.md'), stale);

  const updated = syncReadmeIndex({ readmeDir: root, records });
  assert.deepEqual(updated, ['README.md']);

  const secondPass = syncReadmeIndex({ readmeDir: root, records });
  assert.deepEqual(secondPass, []);

  assert.equal(readFileSync(path.join(root, 'README.md'), 'utf8'), readmeContent(records, 'en'));
});

test('files without markers keep the legacy row-presence check', () => {
  const { root, baseDir, records } = fixtureRepo();
  const legacy = [
    '# Library',
    '',
    `| T | [source](templates/fixture-a/) |`,
    '',
    '```',
    'code blocks do not count as rows for missing-row purposes, but the stale-row scan still sees links',
    '```',
    '',
    `generated: ${records.length}`,
  ].join('\n');
  writeFileSync(path.join(root, 'README.md'), legacy);
  writeFileSync(path.join(root, 'README.zh-CN.md'), legacy);

  const report = validateRepository({ baseDir, checkReadmeIndex: true, readmeDir: root });
  assert.match(report.errors.join('\n'), /README\.(zh-CN\.)?md has no row for templates\/fixture-b\//);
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
