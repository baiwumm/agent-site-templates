import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { buildEdgeOneConfig, buildRecord, readTokenColors, renderCard, summarizeStyles } from '../scripts/build-site.mjs';
import { REPO_ROOT, validateRepository } from '../scripts/lib/repo.mjs';
import { defaultLocale, locales } from '../site/locales/index.mjs';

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
  assert.ok(summary.every((entry) => !entry.specOnly && entry.specLivePath === null));
});

test('summarizeStyles keeps swatch-backed specs visible at zero related works without counting the spec itself', () => {
  const summary = summarizeStyles([
    { type: 'styles', slug: 'swiss', styleTag: 'swiss', livePath: 'styles/swiss/', colors: ['#FFFFFF', '#111111', '#E62314'], previewPath: 'previews/styles/swiss.webp' },
    { type: 'templates', slug: 'deck', styleTag: 'blueprint', previewPath: 'previews/templates/deck.webp' },
  ]);
  assert.deepEqual(summary.map((entry) => entry.slug), ['blueprint', 'swiss']);
  assert.equal(summary[0].count, 1);
  assert.equal(summary[0].specOnly, false);
  assert.equal(summary[1].count, 0, 'spec-only tile must still report zero related non-style works');
  assert.equal(summary[1].specOnly, true);
  assert.equal(summary[1].specLivePath, 'styles/swiss/');
  assert.deepEqual(summary[1].swatches, ['#FFFFFF', '#111111', '#E62314']);
});

test('summarizeStyles returns empty array when neither specs with swatches nor non-style works exist', () => {
  assert.deepEqual(summarizeStyles([{ type: 'styles', slug: 'solo', styleTag: 'solo', colors: [] }]), []);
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

test('preview freshness palette fallback tolerates shader/font shifts but rejects palette changes', async () => {
  const { computeColorHistogram, colorHistogramDistance, evaluatePreviewFreshness, PREVIEW_BLOCK_GRID } = await import('../scripts/lib/preview-diff.mjs');
  assert.deepEqual(computeColorHistogram(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255])).slice(0, 2), [1, 0]);
  assert.throws(() => colorHistogramDistance([1], [1]), /histograms/);
  assert.equal(colorHistogramDistance(new Array(512).fill(1), new Array(512).fill(1)), 0);

  const { cols, rows } = PREVIEW_BLOCK_GRID;
  const base = new Uint8Array(cols * rows * 4).fill(255);
  const shifted = new Uint8Array(base);
  // 7% of blocks shift by 70 (above 60 threshold) -> spatial rule fails (7% > 2%).
  for (let i = 0; i < Math.floor(cols * rows * 0.07); i += 1) shifted.fill(185, i * 4, i * 4 + 4);
  const hist = new Array(512).fill(1000);
  const ok = evaluatePreviewFreshness({
    committedBlocks: base,
    freshBlocks: shifted,
    committedHist: hist,
    freshHist: hist,
  });
  assert.equal(ok.spatialMatch, false);
  assert.equal(ok.paletteMatch, true);
  assert.equal(ok.pass, true);

  // Same shifted blocks but a different palette -> must fail even though mean delta is small.
  const otherHist = new Array(512).fill(0).map((_, index) => (index >= 256 ? 1000 : 0));
  const fail = evaluatePreviewFreshness({
    committedBlocks: base,
    freshBlocks: shifted,
    committedHist: new Array(512).fill(0).map((_, index) => (index < 256 ? 1000 : 0)),
    freshHist: otherHist,
  });
  assert.equal(fail.pass, false);
});

test('smoothColorHistogram conserves mass and only leaks into adjacent bins', async () => {
  const { smoothColorHistogram, colorHistogramDistance } = await import('../scripts/lib/preview-diff.mjs');
  const input = new Array(512).fill(0);
  input[63] = 1024; // bin (1, 1, 0) interior-adjacent test
  input[511] = 512; // corner bin (7, 7, 7)
  const smoothed = smoothColorHistogram(input);
  assert.ok(Math.abs(smoothed.reduce((a, b) => a + b, 0) - 1536) < 1e-9);
  for (let i = 0; i < 512; i += 1) {
    if (smoothed[i] > 1e-9) {
      // Each non-zero bin must be within +-1 step on at most 2 axes from a source bin (63 or 511).
      const near = [63, 511].some((src) => {
        const dr = Math.abs(Math.floor(i / 64) - Math.floor(src / 64));
        const dg = Math.abs(Math.floor(i / 8) % 8 - (Math.floor(src / 8) % 8));
        const db = Math.abs((i % 8) - (src % 8));
        return dr <= 1 && dg <= 1 && db <= 1;
      });
      assert.ok(near, `leaked to distant bin ${i}`);
    }
  }
  // Smoothing halves the TV distance of an adjacent-bin jump compared with hard bins (1.0).
  const a = new Array(512).fill(0);
  const b = new Array(512).fill(0);
  a[63] = 1000; // r=1,g=1,b=7
  b[62] = 1000; // b index shifted by 1 (32-level drift)
  assert.equal(colorHistogramDistance(a, a), 0);
  assert.ok(colorHistogramDistance(a, b) < 0.51);
});

test('renderCard uses i18n.zh on Chinese pages, root copy on English pages, and indexes both for search', () => {
  const enLocale = locales.find((locale) => locale.code === 'en');
  const baseItem = {
    type: 'components',
    slug: 'demo',
    title: 'English Product Title',
    description: 'English fallback description for the card.',
    i18n: {
      zh: {
        title: '中文产品标题',
        description: '中文卡片描述，用于测试双语搜索索引与展示优先级。',
      },
    },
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

  const zhHtml = renderCard(baseItem, { locale: defaultLocale, styleBase: '/' });
  assert.match(zhHtml, /<a [^>]*>中文产品标题<\/a>/);
  assert.match(zhHtml, /<p class="template-card__desc">中文卡片描述，用于测试双语搜索索引与展示优先级。<\/p>/);
  assert.doesNotMatch(zhHtml, /<p class="template-card__desc">English fallback/);
  assert.ok(zhHtml.includes('中文卡片描述') && zhHtml.includes('english product title'), 'data-search must contain both zh and en copy');
  assert.match(zhHtml, /data-prompt-title="中文产品标题"/);
  assert.match(zhHtml, /data-frame-title="中文产品标题"/);
  assert.match(zhHtml, /data-live-toggle/);

  const enHtml = renderCard(baseItem, { locale: enLocale, styleBase: '/en/' });
  assert.match(enHtml, /<a [^>]*>English Product Title<\/a>/);
  assert.match(enHtml, /<p class="template-card__desc">English fallback description for the card\.<\/p>/);
  assert.ok(enHtml.includes('中文卡片描述'), 'English cards must also remain searchable by Chinese keywords');

  const { i18n, ...withoutI18n } = baseItem;
  const fallbackZhHtml = renderCard(withoutI18n, { locale: defaultLocale, styleBase: '/' });
  assert.match(fallbackZhHtml, /<p class="template-card__desc">English fallback description for the card\.<\/p>/);
});

test('buildEdgeOneConfig restores the GitHub Pages behaviours EdgeOne Makers lacks', () => {
  const report = validateRepository({ checkReadmeIndex: false, checkDependabot: false });
  const items = report.results.map((result) => buildRecord(result));
  const config = buildEdgeOneConfig(items);

  assert.deepEqual(config.headers, [
    { source: '/*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
  ]);

  const expectedSources = [
    'en', 'templates', 'components', 'motion', 'styles',
    'en/templates', 'en/components', 'en/motion', 'en/styles',
    ...items.map((item) => item.livePath.slice(0, -1)),
  ].map((route) => `/${route}`);
  assert.deepEqual(config.redirects.map((rule) => rule.source).sort(), expectedSources.sort());
  assert.ok(
    config.redirects.every((rule) => rule.destination === `${rule.source}/` && rule.statusCode === 301),
    'each rule appends the trailing slash with the status GitHub Pages uses',
  );
});
