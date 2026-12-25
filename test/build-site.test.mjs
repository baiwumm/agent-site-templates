import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { buildRecord, readTokenColors, renderCard, summarizeStyles } from '../scripts/build-site.mjs';
import { REPO_ROOT, validateRepository } from '../scripts/lib/repo.mjs';
import { defaultLocale } from '../site/locales/index.mjs';

test('buildRecord extracts real token colors for styles items', () => {
  const report = validateRepository({ checkReadmeIndex: false, checkDependabot: false });
  const swiss = report.results.find((result) => result.type === 'styles' && result.slug === 'swiss');
  const record = buildRecord(swiss);
  assert.equal(record.colors.length, 4);
  assert.equal(record.colors[0], '#FFFFFF');
});

test('summarizeStyles counts related non-style works, never hash-invented swatches, and sorts by related count', () => {
  const items = [
    { type: 'styles', slug: 'swiss', styleTag: 'swiss', colors: ['#FFFFFF', '#111111', '#E62314', 'rgba(230,35,20,0.08)'], previewPath: 'previews/styles/swiss.webp' },
    { type: 'templates', slug: 'deck', styleTag: 'swiss', previewPath: 'previews/templates/deck.webp' },
    { type: 'motion', slug: 'aurora', styleTag: 'editorial', previewPath: 'previews/motion/aurora.webp' },
    { type: 'templates', slug: 'resume', styleTag: 'editorial', previewPath: 'previews/templates/resume.webp' },
    { type: 'components', slug: 'slider', styleTag: 'editorial', previewPath: 'previews/components/slider.webp' },
  ];
  const summary = summarizeStyles(items);
  assert.deepEqual(summary.map((entry) => entry.slug), ['editorial', 'swiss']);
  assert.equal(summary[0].count, 3);
  assert.deepEqual(summary[0].swatches, [], 'non-spec styles must not get arbitrary fallback palettes');
  assert.equal(summary[0].previews.length, 3);
  assert.equal(summary[1].count, 1, 'style specimen itself is not counted as a related work');
  assert.deepEqual(summary[1].swatches, ['#FFFFFF', '#111111', '#E62314', 'rgba(230,35,20,0.08)']);
});

test('summarizeStyles returns empty array when no non-style work exists', () => {
  assert.deepEqual(summarizeStyles([{ type: 'styles', slug: 'solo', styleTag: 'solo', colors: ['#fff', '#000', '#c7371d'] }]), []);
});

test('readTokenColors reads DTCG $value colors and rgb/rgba only inside color groups', () => {
  const swiss = readTokenColors(path.join(REPO_ROOT, 'collections/styles/swiss/tokens.json'));
  const warm = readTokenColors(path.join(REPO_ROOT, 'collections/styles/warm-paper/tokens.json'));
  assert.deepEqual(swiss, ['#FFFFFF', '#111111', '#E62314', 'rgba(230,35,20,0.08)']);
  assert.equal(warm[0], '#F6F3EC');
  assert.ok(warm.every((value) => value.startsWith('#')), 'font and motion strings must never leak into swatches');
});

test('renderCard falls back to a text-only model badge when no brand logo is registered', () => {
  const baseItem = {
    type: 'components',
    slug: 'demo',
    title: 'Demo Card',
    description: 'Demo description',
    category: 'cards',
    styleTag: 'minimal',
    livePath: 'components/demo/',
    previewPath: 'previews/components/demo.webp',
    promptPath: 'prompts/components/demo.md',
    promptUrl: 'https://github.com/baiwumm/vibe-kit/blob/main/collections/components/demo/prompt.md',
    sourceUrl: 'https://github.com/baiwumm/vibe-kit/tree/main/collections/components/demo',
    createdAt: '2026-12-25',
    tags: ['demo'],
    stack: ['html'],
  };
  const renderWithModels = (models) =>
    renderCard({ ...baseItem, models }, { locale: defaultLocale, styleBase: '/' });

  const fallbackHtml = renderWithModels(['AcmeHost:Qwen3-Max']);
  assert.match(fallbackHtml, /<span class="template-card__model-name">Qwen3-Max<\/span>/);
  assert.doesNotMatch(fallbackHtml, /template-card__model-logo/);

  const brandedHtml = renderWithModels(['Doubao:Kimi K3.2 Flash']);
  assert.match(brandedHtml, /template-card__model-logo/);
  assert.match(brandedHtml, /<span class="template-card__model-name">Kimi K3\.2 Flash<\/span>/);
});

test('comparePreviewBlocks ignores font antialiasing noise but flags real layout/color changes', async () => {
  const { comparePreviewBlocks, PREVIEW_BLOCK_GRID } = await import('../scripts/lib/preview-diff.mjs');
  const { cols, rows } = PREVIEW_BLOCK_GRID;
  const total = cols * rows;
  const base = new Uint8Array(total * 4).fill(255);
  assert.equal(comparePreviewBlocks(base, base).pass, true);

  // Font-edge / GPU noise: small channel deltas everywhere, none above threshold.
  const noisy = new Uint8Array(base);
  for (let i = 0; i < total; i += 1) {
    if (i % 5 === 0) {
      noisy[i * 4] = 220;
      noisy[i * 4 + 1] = 224;
      noisy[i * 4 + 2] = 228;
    }
  }
  assert.equal(comparePreviewBlocks(base, noisy).changedBlocks, 0);
  assert.equal(comparePreviewBlocks(base, noisy).pass, true);

  // Real visual change affecting 6% of blocks (well past the 2% threshold).
  const changed = new Uint8Array(base);
  for (let i = 0; i < Math.ceil(total * 0.06); i += 1) {
    changed[i * 4] = 30;
    changed[i * 4 + 1] = 40;
    changed[i * 4 + 2] = 50;
  }
  const result = comparePreviewBlocks(base, changed);
  assert.equal(result.pass, false);
  assert.ok(Math.abs(result.changedBlockRatio - Math.ceil(total * 0.06) / total) < 1e-9);
  assert.throws(() => comparePreviewBlocks(base, base.slice(0, 10)), /length mismatch/);
});
