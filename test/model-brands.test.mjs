import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  MODEL_BRANDS,
  resolveModelBrand,
  shortModelName,
  splitModelEntry,
} from '../scripts/lib/model-brands.mjs';
import { TEMPLATES_DIR } from '../scripts/lib/repo.mjs';

function allTemplateModelEntries() {
  const entries = [];
  for (const slug of readdirSync(TEMPLATES_DIR)) {
    const metaPath = path.join(TEMPLATES_DIR, slug, 'meta.json');
    if (!existsSync(metaPath)) continue;
    const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    for (const item of meta.models ?? []) {
      entries.push({ slug, item });
    }
  }
  return entries;
}

test('every model brand used by templates has a registered logo', () => {
  for (const { slug, item } of allTemplateModelEntries()) {
    const brand = resolveModelBrand(item);
    assert.ok(
      brand,
      `templates/${slug} uses model "${item}" whose brand has no logo yet: add its inline SVG entry to scripts/lib/model-brands.mjs`,
    );
  }
});

test('MODEL_BRANDS contains no unused or pre-added logos', () => {
  const usedKeys = new Set();
  for (const { item } of allTemplateModelEntries()) {
    const brand = resolveModelBrand(item);
    if (brand) usedKeys.add(brand.key);
  }
  assert.deepEqual(
    Object.keys(MODEL_BRANDS).sort(),
    [...usedKeys].sort(),
    'register a brand logo only when a template model uses it (add new logos on demand, remove unused ones)',
  );
});

test('brand logos are self-contained inline SVGs with sound metadata', () => {
  assert.ok(Object.keys(MODEL_BRANDS).length > 0);
  for (const [key, brand] of Object.entries(MODEL_BRANDS)) {
    assert.ok(brand.label && typeof brand.label === 'string', `${key} needs a label`);
    assert.match(brand.color, /^#[0-9A-Fa-f]{6}$/, `${key} needs a 6-digit hex brand color`);
    assert.ok(brand.pattern instanceof RegExp && !brand.pattern.flags.includes('g'));
    assert.match(brand.svg, /^<svg\b/);
    assert.match(brand.svg, /viewBox="0 0 24 24"/);
    assert.match(brand.svg, /<path\b/);
    assert.doesNotMatch(brand.svg, /<image\b|href\s*=|<script\b/i, `${key} svg must not reference external assets`);
  }
});

test('brand matching keys on the model part and shortModelName keeps casing', () => {
  assert.equal(resolveModelBrand('ZCode:GLM-5.4')?.key, 'glm');
  assert.equal(resolveModelBrand('ZCode:glm-4.6')?.key, 'glm');
  assert.equal(resolveModelBrand('WorkBuddy:DeepSeek-V4.1-Flash')?.key, 'deepseek');
  assert.equal(resolveModelBrand('DeepSeek Harness:loomy/deepseek-v4.1-flash-1214')?.key, 'deepseek');
  assert.equal(resolveModelBrand('Kimi:kimi-k3.1-pro')?.key, 'kimi');
  assert.equal(resolveModelBrand('Doubao:Kimi K3.2 Flash')?.key, 'kimi');
  assert.equal(resolveModelBrand('OtherHost:UnknownModel-1'), null);

  assert.deepEqual(splitModelEntry('DeepSeek Harness:vendor/model:v2'), {
    host: 'DeepSeek Harness',
    model: 'vendor/model:v2',
  });
  assert.equal(shortModelName('ZCode:GLM-5.4'), 'GLM-5.4');
  assert.equal(shortModelName('Doubao:Kimi K3.2 Flash'), 'Kimi K3.2 Flash');
  assert.equal(shortModelName('DeepSeek Harness:loomy/deepseek-v4.1-flash-1214'), 'deepseek-v4.1-flash-1214');
});
