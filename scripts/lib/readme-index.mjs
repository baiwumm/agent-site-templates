import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { locales } from '../../site/locales/index.mjs';

// The root READMEs carry two generated regions, each fenced by marker comments:
// the hero showcase for the newest template, and the human-readable template table.
// `npm run sync` writes both; the validator fails when they drift from meta.json.
export const SHOWCASE_START = '<!-- template-showcase:start -->';
export const SHOWCASE_END = '<!-- template-showcase:end -->';
export const TABLE_START = '<!-- template-table:start -->';
export const TABLE_END = '<!-- template-table:end -->';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

const packageJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const SITE_URL = String(packageJson.homepage ?? 'https://templates.baiwumm.com/').replace(/\/?$/, '/');

// meta.stack holds lowercase tech tags; the README spells them the way the projects do.
const STACK_DISPLAY = new Map([
  ['html', 'HTML'],
  ['css', 'CSS'],
  ['javascript', 'JavaScript'],
  ['typescript', 'TypeScript'],
  ['vite', 'Vite'],
  ['react', 'React'],
  ['vue', 'Vue'],
  ['nuxt', 'Nuxt'],
  ['svelte', 'Svelte'],
  ['sveltekit', 'SvelteKit'],
  ['nextjs', 'Next.js'],
  ['next.js', 'Next.js'],
  ['astro', 'Astro'],
  ['tailwindcss', 'Tailwind CSS'],
  ['motion', 'Motion'],
  ['threejs', 'Three.js'],
  ['three.js', 'Three.js'],
  ['webgl', 'WebGL'],
  ['gsap', 'GSAP'],
  ['sass', 'Sass'],
]);

// How each locale joins the stack in the showcase line and the table column.
const JOINERS = {
  en: { hero: ' + ', table: ' · ' },
  zh: { hero: ' + ', table: ' · ' },
};

const SOURCE_PHRASES = {
  en: {
    original: 'original implementation',
    'inspired-by': 'original implementation, inspired by an external reference',
    adapted: 'adapted from a permissively licensed source',
  },
  zh: {
    original: '原创实现',
    'inspired-by': '原创实现（灵感来自外部参考）',
    adapted: '改编自可再分发许可的来源',
  },
};

export function displayStack(tag) {
  return STACK_DISPLAY.get(String(tag).toLowerCase()) ?? String(tag);
}

function localeFor(code) {
  return locales.find((locale) => locale.code === code) ?? locales[0];
}

function compareRecords(a, b) {
  return (
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    b.createdAt.localeCompare(a.createdAt) ||
    a.title.localeCompare(b.title, 'en')
  );
}

function demoUrl(slug) {
  return new URL(`${slug}/`, SITE_URL).href;
}

function sourcePhrase(source, localeCode) {
  const phrases = SOURCE_PHRASES[localeCode] ?? SOURCE_PHRASES.en;
  return phrases[source?.type] ?? phrases.original;
}

/**
 * Renders the hero showcase: the newest (or featured) template as an image plus caption.
 * Returns an empty string when there are no templates yet.
 */
export function renderShowcase(records, localeCode) {
  if (records.length === 0) return '';
  const template = [...records].sort(compareRecords)[0];
  const locale = localeFor(localeCode);
  const stack = template.stack.map(displayStack).join(JOINERS[localeCode]?.hero ?? ' + ');
  const phrase = sourcePhrase(template.source, localeCode);
  const tail = localeCode === 'zh' ? `，${phrase}，演示跑在 GitHub Pages 上` : `, ${phrase}, live on GitHub Pages`;

  return `<p align="center">
  <a href="${demoUrl(template.slug)}">
    <img src="templates/${template.slug}/${template.preview}" width="720" alt="${template.title}${localeCode === 'zh' ? ' 模板预览' : ' template preview'}" />
  </a>
  <br />
  <sub>
    <a href="templates/${template.slug}/">${template.title}</a> —
    ${stack}${tail}
  </sub>
</p>`;
}

/**
 * Renders the human-readable template table. Always contains the header row, so an
 * empty library still renders a valid table.
 */
export function renderTable(records, localeCode) {
  const locale = localeFor(localeCode);
  const isZh = localeCode === 'zh';
  const header = isZh
    ? '| 模板 | 分类 | 技术栈 | 演示 | 源码 |'
    : '| Template | Category | Stack | Demo | Source |';
  const separator = '| --- | --- | --- | --- | --- |';

  const rows = [...records]
    .sort(compareRecords)
    .map((template) => {
      const category = locale.categories?.[template.category] ?? template.category;
      const stack = template.stack.map(displayStack).join(JOINERS[localeCode]?.table ?? ' · ');
      const demo = `[${isZh ? '在线' : 'Live'}](${demoUrl(template.slug)})`;
      const source = `[\`templates/${template.slug}/\`](templates/${template.slug}/)`;
      return `| **${template.title}** | ${category} | ${stack} | ${demo} | ${source} |`;
    });

  return [header, separator, ...rows].join('\n');
}

export function renderIndexBlocks(records, localeCode) {
  return {
    showcase: renderShowcase(records, localeCode),
    table: renderTable(records, localeCode),
  };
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

/** True when the file carries all four markers in a usable arrangement. */
export function hasIndexBlocks(content) {
  return (
    content.includes(SHOWCASE_START) &&
    content.includes(SHOWCASE_END) &&
    content.includes(TABLE_START) &&
    content.includes(TABLE_END) &&
    extractBlock(content, SHOWCASE_START, SHOWCASE_END) !== null &&
    extractBlock(content, TABLE_START, TABLE_END) !== null
  );
}

/**
 * Compares the generated regions of one README against freshly rendered content.
 * Returns the list of stale region names (empty when the file matches meta.json).
 */
export function staleIndexBlocks(content, records, localeCode) {
  const { showcase, table } = renderIndexBlocks(records, localeCode);
  const stale = [];

  const currentShowcase = extractBlock(content, SHOWCASE_START, SHOWCASE_END);
  const currentTable = extractBlock(content, TABLE_START, TABLE_END);

  if (currentShowcase === null || !sameBlock(currentShowcase, showcase)) stale.push('showcase');
  if (currentTable === null || !sameBlock(currentTable, table)) stale.push('table');

  return stale;
}

/**
 * Rewrites the generated regions of every README that carries the markers. Returns the
 * list of files that changed; files without markers are left untouched for the
 * validator's legacy path to handle.
 */
export function syncReadmeIndex({ readmeDir = REPO_ROOT, records, files } = {}) {
  const indexFiles = files ?? [
    { file: 'README.md', locale: 'en' },
    { file: 'README.zh-CN.md', locale: 'zh' },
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
      spliceBlock(content, SHOWCASE_START, SHOWCASE_END, renderShowcase(records, locale)),
      TABLE_START,
      TABLE_END,
      renderTable(records, locale),
    );

    if (next !== content) {
      writeFileSync(filePath, next);
      updated.push(file);
    }
  }

  return updated;
}
