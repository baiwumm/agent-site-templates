import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The validator reads preview headers for format and 1440×900 dimensions; it does not
// decode pixels, so a signature plus an IHDR chunk is enough for fixtures. The CRC is
// left at zero on purpose.
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex');

export function pngBytes(width = 1440, height = 900) {
  const chunk = Buffer.alloc(25);
  chunk.writeUInt32BE(13, 0);
  chunk.write('IHDR', 4, 'ascii');
  chunk.writeUInt32BE(width, 8);
  chunk.writeUInt32BE(height, 12);
  chunk[16] = 8; // bit depth
  chunk[17] = 2; // colour type: truecolour
  return Buffer.concat([PNG_SIGNATURE, chunk]);
}

export const PREVIEW_BYTES = pngBytes();

export const SUBSTANTIAL_TEXT =
  'A fixture file with enough text to pass the substantive-content check in the validator.';

export const SUBSTANTIAL_DESIGN = `# Fixture design system\n\nColors: #FFFFFF #111111.\n\n${SUBSTANTIAL_TEXT} ${SUBSTANTIAL_TEXT} ${SUBSTANTIAL_TEXT}\n`;

export function makeTemplatesDir() {
  return mkdtempSync(path.join(tmpdir(), 'vibe-kit-test-'));
}

export function defaultCategoryFor(type) {
  if (type === 'components') return 'cards';
  if (type === 'motion') return 'text';
  if (type === 'styles') return undefined;
  return 'landing-page';
}

export function baseMeta(slug, overrides = {}) {
  const type = overrides.type ?? 'templates';
  const meta = {
    type,
    slug,
    title: 'Fixture Entry',
    description: 'A fixture entry used by the validator test suite.',
    style: 'minimal',
    tags: ['fixture'],
    createdAt: '2026-01-01',
    stack: ['html'],
    source: { type: 'original' },
    license: 'MIT',
    entry: 'index.html',
    preview: 'preview.png',
    ...overrides,
  };
  if (type === 'styles' && !('category' in overrides)) {
    delete meta.category;
  } else {
    meta.category = overrides.category ?? defaultCategoryFor(type);
  }
  return meta;
}

export function projectFiles() {
  return {
    'package.json': `${JSON.stringify({
      name: 'fixture',
      private: true,
      scripts: { build: 'mkdir -p dist && cp index.html dist/index.html' },
    })}\n`,
    'package-lock.json': '{\n  "name": "fixture",\n  "lockfileVersion": 3,\n  "requires": true,\n  "packages": {}\n}\n',
    'dist/index.html': '<!doctype html><title>Fixture</title>\n',
  };
}

/**
 * Writes one item folder at `<baseDir>/collections/<type>/<slug>/`. `meta` is merged
 * over a valid base meta, `files` is merged over the default file set, and `omit`
 * removes default files by name.
 */
export function writeTemplate(baseDir, slug, { type = 'templates', meta = {}, files = {}, omit = [] } = {}) {
  const resolvedType = meta.type ?? type;
  const itemDir = path.join(baseDir, 'collections', resolvedType, slug);
  mkdirSync(itemDir, { recursive: true });

  const contents = {
    'meta.json': `${JSON.stringify(baseMeta(slug, { ...meta, type: resolvedType }), null, 2)}\n`,
    'README.md': `# Fixture\n\n${SUBSTANTIAL_TEXT}\n`,
    'prompt.md': `# Brief\n\n${SUBSTANTIAL_TEXT}\n`,
    'preview.png': PREVIEW_BYTES,
    'index.html': '<!doctype html><title>Fixture</title>\n',
    ...(resolvedType === 'styles'
      ? { 'DESIGN.md': SUBSTANTIAL_DESIGN, 'tokens.json': '{"color":{"$type":"color","paper":{"$value":"#FFFFFF"},"ink":{"$value":"#111111"}}}\n' }
      : {}),
    ...files,
  };

  for (const [name, content] of Object.entries(contents)) {
    if (omit.includes(name)) continue;
    const target = path.join(itemDir, name);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }

  return itemDir;
}
