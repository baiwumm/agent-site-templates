import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ITEM_TYPES } from './constants.mjs';

// The root READMEs carry one generated region, fenced by marker comments: the hero
// showcase linking to the live gallery with per-type counts. Per-item tables intentionally
// do not live in the READMEs — the gallery is the catalog.
// `npm run sync` writes this block; the validator fails when it drifts from meta.json.
export const SHOWCASE_START = '<!-- template-showcase:start -->';
export const SHOWCASE_END = '<!-- template-showcase:end -->';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

const packageJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const SITE_URL = String(packageJson.homepage ?? 'https://vibe.baiwumm.com/').replace(/\/?$/, '/');

/**
 * Renders the hero showcase: a screenshot of the gallery homepage plus a caption that
 * tracks the per-type item counts. The image is a committed file, not the newest item's
 * preview, so the README top does not change with every merged item.
 */
export function renderShowcase(records, localeCode) {
  if (records.length === 0) return '';
  const isZh = localeCode === 'zh';
  const alt = isZh ? 'Vibe Kit 首页截图' : 'The Vibe Kit gallery homepage';
  const labels = isZh
    ? { templates: '个模板', components: '个组件', motion: '个动效', styles: '套风格' }
    : { templates: 'templates', components: 'components', motion: 'motion', styles: 'styles' };
  const count = ITEM_TYPES
    .map((type) => {
      const total = records.filter((record) => (record.type ?? 'templates') === type).length;
      return `${total} ${labels[type]}`;
    })
    .join(' · ');
  const tail = isZh ? '，演示跑在 EdgeOne Makers 上' : ', live on EdgeOne Makers';

  return `<p align="center">
  <a href="${SITE_URL}">
    <img src="docs/assets/site-hero.png" width="720" alt="${alt}" />
  </a>
  <br />
  <sub>
    ${count}${tail}
  </sub>
</p>`;
}

function extractBlock(content, start, end) {
  const startIdx = content.indexOf(start);
  const endIdx = content.indexOf(end);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return null;

  return content.slice(startIdx + start.length, endIdx);
}

function spliceBlock(content, start, end, inner) {
  const startIdx = content.indexOf(start);
  const endIdx = content.indexOf(end);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return content;

  return `${content.slice(0, startIdx + start.length)}\n${inner.trim()}\n${content.slice(endIdx)}`;
}

function sameBlock(a, b) {
  return String(a).trim() === String(b).trim();
}

/** True when the file carries both showcase markers in a usable arrangement. */
export function hasIndexBlocks(content) {
  return (
    content.includes(SHOWCASE_START) &&
    content.includes(SHOWCASE_END) &&
    extractBlock(content, SHOWCASE_START, SHOWCASE_END) !== null
  );
}

/**
 * Compares the showcase block of one README against freshly rendered content.
 * Returns the list of stale region names (empty when the file matches meta.json).
 */
export function staleIndexBlocks(content, records, localeCode) {
  const expected = renderShowcase(records, localeCode);
  const currentShowcase = extractBlock(content, SHOWCASE_START, SHOWCASE_END);

  if (currentShowcase === null || !sameBlock(currentShowcase, expected)) return ['showcase'];
  return [];
}

/**
 * Rewrites the showcase block of every README that carries the markers. Returns the
 * list of files that changed; files without markers are left untouched.
 */
export function syncReadmeIndex({ readmeDir = REPO_ROOT, records, files } = {}) {
  const indexFiles = files ?? [
    { file: 'README.md', locale: 'zh' },
    { file: 'README.en.md', locale: 'en' },
  ];
  const updated = [];

  for (const { file, locale } of indexFiles) {
    const filePath = path.join(readmeDir, file);

    let content;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    if (!hasIndexBlocks(content)) continue;

    const next = spliceBlock(
      content,
      SHOWCASE_START,
      SHOWCASE_END,
      renderShowcase(records, locale),
    );

    if (next !== content) {
      writeFileSync(filePath, next);
      updated.push(file);
    }
  }

  return updated;
}
