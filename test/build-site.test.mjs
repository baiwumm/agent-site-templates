import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { buildRecord, readTokenColors, summarizeStyles } from '../scripts/build-site.mjs';
import { REPO_ROOT, validateRepository } from '../scripts/lib/repo.mjs';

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
