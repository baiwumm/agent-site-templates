import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { readImageSize } from '../scripts/lib/image-size.mjs';
import { validateRepository, validateTemplate } from '../scripts/lib/repo.mjs';
import { SHOWCASE_END, SHOWCASE_START, renderShowcase } from '../scripts/lib/readme-index.mjs';
import { makeTemplatesDir, pngBytes, writeTemplate } from './helpers.mjs';

function errorsFor(templatesDir, slug) {
  return validateTemplate(slug, templatesDir).errors;
}

function box(type, payload) {
  const buffer = Buffer.alloc(8 + payload.length);
  buffer.writeUInt32BE(buffer.length, 0);
  buffer.write(type, 4, 'ascii');
  payload.copy(buffer, 8);
  return buffer;
}

function jpegBytes(width, height) {
  const app0 = Buffer.from([0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0)]);
  const sof = Buffer.alloc(19);
  sof[0] = 0xff;
  sof[1] = 0xc0;
  sof.writeUInt16BE(17, 2);
  sof[4] = 8;
  sof.writeUInt16BE(height, 5);
  sof.writeUInt16BE(width, 7);
  sof[9] = 3;
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app0, sof, Buffer.from([0xff, 0xd9])]);
}

function webpBytes(chunkType, payload) {
  const header = Buffer.alloc(12);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(4 + 8 + payload.length, 4);
  header.write('WEBP', 8, 'ascii');

  const chunk = Buffer.alloc(8 + payload.length);
  chunk.write(chunkType, 0, 'ascii');
  chunk.writeUInt32LE(payload.length, 4);
  payload.copy(chunk, 8);

  return Buffer.concat([header, chunk]);
}

function webpVp8x(width, height) {
  const payload = Buffer.alloc(10);
  payload.writeUIntLE(width - 1, 4, 3);
  payload.writeUIntLE(height - 1, 7, 3);
  return webpBytes('VP8X', payload);
}

function webpVp8(width, height) {
  const payload = Buffer.alloc(10);
  payload[3] = 0x9d;
  payload[4] = 0x01;
  payload[5] = 0x2a;
  payload.writeUInt16LE(width, 6);
  payload.writeUInt16LE(height, 8);
  return webpBytes('VP8 ', payload);
}

function webpVp8l(width, height) {
  const payload = Buffer.alloc(5);
  payload[0] = 0x2f;
  payload.writeUInt32LE((width - 1) | ((height - 1) << 14), 1);
  return webpBytes('VP8L', payload);
}

function avifBytes(width, height) {
  const ftyp = box('ftyp', Buffer.concat([Buffer.from('avif', 'ascii'), Buffer.alloc(4), Buffer.from('mif1', 'ascii')]));
  const ispePayload = Buffer.alloc(12);
  ispePayload.writeUInt32BE(width, 4);
  ispePayload.writeUInt32BE(height, 8);
  const meta = box('meta', Buffer.concat([Buffer.alloc(4), box('iprp', box('ipco', box('ispe', ispePayload)))]));
  return Buffer.concat([ftyp, meta]);
}

test('readImageSize reads PNG, JPEG, WebP and AVIF headers', () => {
  assert.deepEqual(readImageSize(pngBytes(1440, 900)), { format: 'png', width: 1440, height: 900 });
  assert.deepEqual(readImageSize(jpegBytes(1440, 900)), { format: 'jpeg', width: 1440, height: 900 });
  assert.deepEqual(readImageSize(webpVp8x(1440, 900)), { format: 'webp', width: 1440, height: 900 });
  assert.deepEqual(readImageSize(webpVp8(1440, 900)), { format: 'webp', width: 1440, height: 900 });
  assert.deepEqual(readImageSize(webpVp8l(1440, 900)), { format: 'webp', width: 1440, height: 900 });
  assert.deepEqual(readImageSize(avifBytes(1440, 900)), { format: 'avif', width: 1440, height: 900 });
});

test('readImageSize returns null for unknown data', () => {
  assert.equal(readImageSize(Buffer.alloc(0)), null);
  assert.equal(readImageSize(Buffer.alloc(64)), null);
  assert.equal(readImageSize(Buffer.from('not an image at all, just text')), null);
});

test('a preview that is not 1440×900 fails validation', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'wrong-size', { files: { 'preview.png': pngBytes(1280, 720) } });
  assert.match(errorsFor(templatesDir, 'wrong-size').join('\n'), /must be 1440×900 \(found 1280×720\)/);
});

test('an unreadable preview header only warns', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'unreadable-preview', {
    files: { 'preview.png': Buffer.from('this header cannot be parsed') },
  });
  const result = validateTemplate('unreadable-preview', templatesDir);
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join('\n'), /could not read the dimensions/);
});

test('tokens and private keys in template text fail validation without echoing the value', () => {
  const templatesDir = makeTemplatesDir();
  const token = 'ghp_0123456789abcdefghij0123456789abcdef';
  writeTemplate(templatesDir, 'leaky', {
    files: {
      'src/leak.ts': `export const token = '${token}';\nexport const key = 'AKIAIOSFODNN7EXAMPLE';\n`,
    },
  });

  const errors = errorsFor(templatesDir, 'leaky');
  assert.match(errors.join('\n'), /possible GitHub token in src\/leak\.ts:1/);
  assert.match(errors.join('\n'), /possible AWS access key in src\/leak\.ts:2/);
  assert.ok(!errors.join('\n').includes(token), 'the finding must not repeat the secret');
});

test('local absolute paths and .env files fail validation', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'absolute-paths', {
    files: {
      'src/path.ts': "export const win = 'C:\\\\Users\\\\alice\\\\project';\nexport const mac = '/Users/alice/project/app';\n",
      '.env': 'SECRET_VALUE=1\n',
    },
  });

  const errors = errorsFor(templatesDir, 'absolute-paths').join('\n');
  assert.match(errors, /local Windows user path in src\/path\.ts:1/);
  assert.match(errors, /local home directory path in src\/path\.ts:2/);
  assert.match(errors, /\.env file must not be committed: \.env/);
});

test('a public URL that happens to contain /home/ is not flagged', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'public-url', {
    files: { 'src/link.ts': "export const url = 'https://example.com/home/alice/docs';\n" },
  });
  assert.deepEqual(errorsFor(templatesDir, 'public-url'), []);
});

test('build output and lockfiles are not scanned for content', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'built-noise', {
    meta: { buildOutput: 'dist', stack: ['vite'] },
    files: {
      'package.json': '{"name":"fixture","private":true,"scripts":{"build":"true"}}\n',
      'package-lock.json': `{"lockfileVersion":3,"packages":{"note":"/Users/alice/tmp"}}\n`,
      'dist/app.js': "const t = 'ghp_0123456789abcdefghij0123456789abcdef';\n",
    },
  });
  assert.deepEqual(errorsFor(templatesDir, 'built-noise'), []);
});

test('templates with a non-MIT license need a LICENSE file', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'apache-without-text', { meta: { license: 'Apache-2.0' } });
  assert.match(errorsFor(templatesDir, 'apache-without-text').join('\n'), /must include a LICENSE file/);

  writeTemplate(templatesDir, 'apache-with-text', {
    meta: { license: 'Apache-2.0' },
    files: { 'LICENSE': 'Apache License, Version 2.0. See https://www.apache.org/licenses/LICENSE-2.0\n' },
  });
  assert.deepEqual(errorsFor(templatesDir, 'apache-with-text'), []);
});

test('README showcase check never requires or scans per-template table rows', () => {
  const root = makeTemplatesDir();
  const baseDir = path.join(root, 'templates');
  mkdirSync(baseDir, { recursive: true });
  writeTemplate(baseDir, 'listed-template');

  const records = validateRepository({ baseDir, checkReadmeIndex: false }).results.map(
    (result) => result.meta,
  );
  const readme = (locale) =>
    `${SHOWCASE_START}\n${renderShowcase(records, locale)}\n${SHOWCASE_END}\n\nSee [notes](templates/ghost-template/).\n`;
  writeFileSync(path.join(root, 'README.md'), readme('en'));
  writeFileSync(path.join(root, 'README.zh-CN.md'), readme('zh'));
  assert.deepEqual(validateRepository({ baseDir, readmeDir: root, checkReadmeIndex: true }).errors, []);

  // Only stale showcase counts fail; links to non-existent template folders do not.
  writeTemplate(baseDir, 'second-template');
  const stale = validateRepository({ baseDir, readmeDir: root, checkReadmeIndex: true });
  assert.match(stale.errors.join('\n'), /README\.zh-CN\.md template index \(showcase\) is out of date/);
});

test('models is optional and accepts initial-build host:model entries', () => {
  const templatesDir = makeTemplatesDir();
  writeTemplate(templatesDir, 'no-models');
  assert.deepEqual(errorsFor(templatesDir, 'no-models'), []);

  writeTemplate(templatesDir, 'single-model', {
    meta: { models: ['ZCode:GLM-5.4'] },
  });
  assert.deepEqual(errorsFor(templatesDir, 'single-model'), []);

  writeTemplate(templatesDir, 'multi-model', {
    meta: {
      models: [
        'DeepSeek Harness:loomy/deepseek-v4.1-flash-1214',
        'Doubao:Kimi K3.2 Flash',
      ],
    },
  });
  assert.deepEqual(errorsFor(templatesDir, 'multi-model'), []);
});

test('models rejects wrong shapes, bad host:model format, and duplicates', () => {
  const templatesDir = makeTemplatesDir();
  const cases = [
    ['models-not-array', 'ZCode:GLM-5.4', /"models" is required and must be an array/],
    ['models-empty', [], /"models" must contain 1–8 items/],
    ['models-too-many', Array.from({ length: 9 }, (_, i) => `Host${i}:m${i}`), /"models" must contain 1–8 items/],
    ['models-duplicate', ['ZCode:GLM-5.4', 'ZCode:GLM-5.4'], /duplicate value "ZCode:GLM-5.4"/],
    ['models-no-colon', ['GLM-5.4'], /"models\[0\]" must be in host:model format/],
    ['models-empty-host', [':GLM-5.4'], /"models\[0\]" must be in host:model format/],
    ['models-empty-model', ['ZCode:'], /"models\[0\]" must be in host:model format/],
    ['models-space-after-colon', ['ZCode: GLM-5.4'], /"models\[0\]" must be in host:model format/],
    ['models-space-before-colon', ['ZCode :GLM-5.4'], /must not have a space before the colon/],
    ['models-leading-space', [' ZCode:GLM-5.4'], /must not have leading or trailing spaces/],
    ['models-trailing-space', ['ZCode:GLM-5.4 '], /must not have leading or trailing spaces/],
    ['models-too-long', [`ZCode:${'m'.repeat(105)}`], /must be at most 100 characters/],
    ['models-non-string', [42], /"models\[0\]" must be a non-empty string/],
  ];

  for (const [slug, models, expected] of cases) {
    writeTemplate(templatesDir, slug, { meta: { models } });
    const errors = errorsFor(templatesDir, slug).join('\n');
    assert.match(errors, expected, `${slug} should fail validation: ${errors}`);
  }
});

test('setup:hooks installs a LF pre-commit hook, refuses foreign hooks, and cleans up', () => {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const installerPath = path.join(rootDir, 'scripts', 'install-hooks.mjs');
  const tempRoot = mkdtempSync(path.join(tmpdir(), 'precommit-hook-test-'));

  try {
    const customHooks = path.join(tempRoot, 'nested-hooks');
    execFileSync(process.execPath, [installerPath, '--dir', customHooks], { cwd: rootDir, stdio: 'pipe' });
    const hookPath = path.join(customHooks, 'pre-commit');
    assert.ok(existsSync(hookPath));
    const installed = readFileSync(hookPath, 'utf8');
    assert.ok(installed.startsWith('#!/bin/sh\n'));
    assert.ok(!installed.includes('\r'), 'hook must use LF line endings');
    assert.ok(installed.includes('agent-site-templates pre-commit'));
    assert.ok(installed.includes('node scripts/validate.mjs'));

    // Idempotent re-install over our own hook succeeds.
    execFileSync(process.execPath, [installerPath, '--dir', customHooks], { cwd: rootDir, stdio: 'pipe' });

    // A foreign pre-commit hook is never overwritten without --force.
    writeFileSync(hookPath, '#!/bin/sh\necho custom\n', 'utf8');
    assert.throws(() => {
      execFileSync(process.execPath, [installerPath, '--dir', customHooks], { cwd: rootDir, stdio: 'pipe' });
    });
    assert.equal(readFileSync(hookPath, 'utf8'), '#!/bin/sh\necho custom\n');

    // Repo-tracked hook template itself stays LF with the shebang first.
    const tracked = readFileSync(path.join(rootDir, 'scripts', 'git-hooks', 'pre-commit'), 'utf8');
    assert.ok(tracked.startsWith('#!/bin/sh\n') && !tracked.includes('\r'));
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
