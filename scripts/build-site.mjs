#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { resolveModelBrand, shortModelName } from './lib/model-brands.mjs';
import {
  CATEGORY_LABELS,
  OUTPUT_DIR,
  REPO_ROOT,
  SITE_DIR,
  TEMPLATES_DIR,
  validateRepository,
} from './lib/repo.mjs';
import { locales } from '../site/locales/index.mjs';

const DEFAULT_REPO_URL = 'https://github.com/baiwumm/agent-site-templates.git';
const DEFAULT_SITE_URL = 'https://templates.baiwumm.com/';

const packageJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const rawRepository = typeof packageJson.repository === 'string'
  ? packageJson.repository
  : packageJson.repository?.url;
const repoUrl = normalizeRepoUrl(rawRepository ?? DEFAULT_REPO_URL);
const siteUrl = ensureTrailingSlash(packageJson.homepage ?? DEFAULT_SITE_URL);
const mainBranch = 'main';

// Excluded at any depth when a static template folder is copied into _site/.
const EXCLUDED_STATIC_DIRS = new Set([
  'node_modules',
  '.git',
  '.github',
  '_site',
  'dist',
  '.vite',
  '.next',
  '.astro',
  '.svelte-kit',
  'coverage',
  '.idea',
  '.vscode',
]);

const EXCLUDED_STATIC_FILE_NAMES = new Set(['.DS_Store', 'Thumbs.db']);

// Excluded only at the template root; a nested README.md can be page content.
const EXCLUDED_STATIC_ROOT_FILES = new Set([
  'meta.json',
  'README.md',
  'prompt.md',
  'CREDITS.md',
  'package.json',
  'package-lock.json',
  '.gitignore',
  '.gitattributes',
  '.editorconfig',
]);

class BuildError extends Error {}

const dateFormatters = new Map();

main();

function main() {
  const options = parseArgs(process.argv.slice(2));
  // A brand-new template has no preview until the screenshot step captures one, so a
  // --slug build must not deadlock on the missing file (build → screenshot → validate).
  const report = validateRepository(options.slug ? { previewOptionalSlugs: [options.slug] } : {});

  if (report.errors.length > 0) {
    console.error('Template validation failed. Run "npm run validate" for the full report:');
    for (const error of report.errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  for (const warning of report.warnings) {
    console.warn(`  ! ${warning}`);
  }

  let selected = report.results;

  if (options.slug) {
    selected = report.results.filter((result) => result.slug === options.slug);

    if (selected.length === 0) {
      fail(`templates/${options.slug} does not exist; nothing to build`);
    }

    console.log(`Building only templates/${options.slug}; the gallery will list just this template.`);
  }

  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(path.join(OUTPUT_DIR, '.nojekyll'), '');

  const previewsDir = path.join(OUTPUT_DIR, 'previews');
  mkdirSync(previewsDir, { recursive: true });

  const records = [];
  const failures = [];

  for (const result of selected) {
    const { meta, slug } = result;
    const templateDir = path.join(TEMPLATES_DIR, slug);
    const demoDir = path.join(OUTPUT_DIR, slug);

    console.log(`\n▸ Building templates/${slug}`);
    mkdirSync(demoDir, { recursive: true });

    try {
      buildTemplate(templateDir, demoDir, meta);
    } catch (error) {
      if (!(error instanceof BuildError)) throw error;
      failures.push(error.message);
      continue;
    }

    // Keep links to the former /templates/<slug>/ URL working.
    const liveUrl = new URL(slug, siteUrl).href;
    const legacyDir = path.join(OUTPUT_DIR, 'templates', slug);
    mkdirSync(legacyDir, { recursive: true });
    writeFileSync(
      path.join(legacyDir, 'index.html'),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${escapeHtml(liveUrl)}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=../../${escapeHtml(slug)}"></head><body><p>This demo moved to <a href="../../${escapeHtml(slug)}">../../${escapeHtml(slug)}</a>.</p></body></html>\n`,
    );

    const previewExt = path.extname(meta.preview).toLowerCase();
    const previewFile = `${slug}${previewExt}`;
    const previewSource = path.join(templateDir, meta.preview);

    if (existsSync(previewSource)) {
      copyFileSync(previewSource, path.join(previewsDir, previewFile));
    } else {
      console.log(`  ! preview not captured yet; run "npm run screenshot -- --slug ${slug}"`);
    }

    records.push({
      ...meta,
      livePath: slug,
      previewPath: `previews/${previewFile}`,
      sourceUrl: `${repoUrl}/tree/${mainBranch}/templates/${slug}`,
      promptUrl: `${repoUrl}/blob/${mainBranch}/templates/${slug}/prompt.md`,
    });
  }

  if (failures.length > 0) {
    console.error(`\n✗ ${failures.length} template${failures.length === 1 ? '' : 's'} failed to build:`);
    for (const message of failures) {
      console.error(`  - ${message}`);
    }
    process.exit(1);
  }

  const templates = records.sort(compareRecords);
  const latestDate = templates
    .map((template) => template.updatedAt ?? template.createdAt)
    .sort((a, b) => b.localeCompare(a))[0];
  const categoryCount = new Set(templates.map((template) => template.category)).size;

  const commonTokens = {
    SITE_URL: escapeHtml(siteUrl),
    SITE_URL_ZH: escapeHtml(new URL('zh/', siteUrl).href),
    REPO_URL: escapeHtml(repoUrl),
    WORKFLOW_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/docs/workflow.md`),
    AGENT_WORKFLOW_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/docs/agent-workflow.md`),
    LICENSE_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/LICENSE`),
    ISSUES_URL: escapeHtml(`${repoUrl}/issues`),
    TEMPLATE_COUNT: String(templates.length),
    CATEGORY_COUNT: String(categoryCount),
    YEAR: String(new Date().getFullYear()),
  };

  const pagePath = path.join(SITE_DIR, 'page.html');
  const pageTemplate = readFileSync(pagePath, 'utf8');

  if (!pageTemplate.includes('{{GALLERY_CONTENT}}')) {
    fail('site/page.html is missing {{GALLERY_CONTENT}}');
  }

  for (const locale of locales) {
    const otherLocale = locales.find((candidate) => candidate !== locale) ?? locale;
    const assetPrefix = locale.route ? '../' : './';
    const switchUrl = otherLocale.route
      ? `${assetPrefix}${otherLocale.route.replace(/\/$/, '')}/`
      : assetPrefix;

    const tokens = {
      ...commonTokens,
      ...flattenMessages(locale.messages),
      HTML_LANG: locale.htmlLang,
      ASSET_PREFIX: assetPrefix,
      HOME_URL: assetPrefix,
      CANONICAL_URL: escapeHtml(new URL(locale.route, siteUrl).href),
      HREFLANG_EN: escapeHtml(siteUrl),
      HREFLANG_ZH: escapeHtml(new URL('zh/', siteUrl).href),
      HREFLANG_DEFAULT: escapeHtml(siteUrl),
      LANG_SWITCH_URL: escapeHtml(switchUrl),
      LANG_SWITCH_LANG: escapeHtml(otherLocale.htmlLang),
      OG_IMAGE_URL: escapeHtml(new URL(locale.ogImage, siteUrl).href),
      LAST_UPDATED: latestDate ? escapeHtml(formatDate(latestDate, locale.dateLocale)) : '—',
      GALLERY_CONTENT: renderGallery(templates, {
        repoUrl,
        locale,
        assetPrefix,
      }),
    };

    let html = applyTokens(pageTemplate, tokens);
    const unresolved = findUnresolvedTokens(html);

    if (unresolved.length > 0) {
      fail(`Unresolved ${locale.code} page tokens: ${unresolved.join(', ')}`);
    }

    const localeDir = path.join(OUTPUT_DIR, locale.route);
    mkdirSync(localeDir, { recursive: true });
    writeFileSync(path.join(localeDir, 'index.html'), html);
  }

  const notFoundPath = path.join(SITE_DIR, '404.html');
  if (existsSync(notFoundPath)) {
    const notFoundHtml = applyTokens(readFileSync(notFoundPath, 'utf8'), commonTokens);
    const unresolvedNotFound = findUnresolvedTokens(notFoundHtml);

    if (unresolvedNotFound.length > 0) {
      fail(`Unresolved 404 tokens: ${unresolvedNotFound.join(', ')}`);
    }

    writeFileSync(path.join(OUTPUT_DIR, '404.html'), notFoundHtml);
  }

  for (const asset of ['styles.css', 'app.js']) {
    copyFileSync(path.join(SITE_DIR, asset), path.join(OUTPUT_DIR, asset));
  }

  const publicDir = path.join(SITE_DIR, 'public');
  if (existsSync(publicDir)) {
    cpSync(publicDir, OUTPUT_DIR, { recursive: true });
  }

  const catalog = {
    site: siteUrl,
    generatedAt: new Date().toISOString(),
    count: templates.length,
    templates: templates.map((template) => ({
      slug: template.slug,
      title: template.title,
      description: template.description,
      category: template.category,
      tags: template.tags,
      stack: template.stack,
      ...(template.models ? { models: template.models } : {}),
      createdAt: template.createdAt,
      ...(template.updatedAt ? { updatedAt: template.updatedAt } : {}),
      featured: Boolean(template.featured),
      license: template.license,
      source: template.source,
      demoUrl: new URL(template.livePath, siteUrl).href,
      sourceUrl: template.sourceUrl,
      promptUrl: template.promptUrl,
      previewUrl: new URL(template.previewPath, siteUrl).href,
    })),
  };

  writeFileSync(
    path.join(OUTPUT_DIR, 'templates.json'),
    `${JSON.stringify(catalog, null, 2)}\n`,
  );
  writeSitemap(templates, siteUrl, latestDate, locales);
  writeRobots(siteUrl);

  if (templates.length === 0) {
    console.log('\nNo templates yet. Built the empty gallery → _site/');
  } else {
    console.log(`\nBuilt ${templates.length} template${templates.length === 1 ? '' : 's'} and the gallery → _site/`);
  }
}

function parseArgs(argv) {
  const options = { slug: null };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--slug' && argv[index + 1]) {
      options.slug = argv[index + 1];
      index += 1;
    } else if (argument.startsWith('--slug=')) {
      options.slug = argument.slice('--slug='.length);
    } else if (argument === '--help' || argument === '-h') {
      console.log('Usage: npm run build [-- --slug <template-slug>]');
      process.exit(0);
    } else {
      fail(`Unknown argument: ${argument} (use --slug <template-slug>)`);
    }
  }

  return options;
}

function buildTemplate(templateDir, demoDir, meta) {
  const packagePath = path.join(templateDir, 'package.json');
  const packageStat = statOrNull(packagePath);
  const isProject = Boolean(packageStat?.isFile());

  let sourceDir = templateDir;

  if (isProject) {
    console.log('  installing dependencies (npm ci)');
    runNpm(['ci', '--no-audit', '--no-fund'], templateDir, `templates/${meta.slug}: npm ci failed`);

    console.log('  running production build (npm run build)');
    runNpm(['run', 'build'], templateDir, `templates/${meta.slug}: npm run build failed`);

    sourceDir = path.join(templateDir, meta.buildOutput ?? 'dist');

    if (!statOrNull(sourceDir)?.isDirectory()) {
      throw new BuildError(`templates/${meta.slug}: build output folder not found: ${meta.buildOutput ?? 'dist'}`);
    }
  }

  const entryPath = path.join(sourceDir, meta.entry);

  if (!statOrNull(entryPath)?.isFile()) {
    throw new BuildError(
      `templates/${meta.slug}: entry not found in ${
        isProject ? 'build output' : 'template folder'
      }: ${meta.entry}`,
    );
  }

  if (isProject) {
    cpSync(sourceDir, demoDir, { recursive: true });
    return;
  }

  const previewPath = path.resolve(templateDir, meta.preview);

  cpSync(templateDir, demoDir, {
    recursive: true,
    filter: (source) => shouldCopyStatic(source, templateDir, previewPath),
  });
}

function shouldCopyStatic(source, root, previewPath) {
  const resolved = path.resolve(source);

  if (resolved === previewPath) return false;

  const relative = path.relative(root, source);
  if (relative === '') return true;

  const segments = relative.split(path.sep);

  if (segments.some((segment) => EXCLUDED_STATIC_DIRS.has(segment))) return false;
  if (segments.some((segment) => segment.startsWith('.env'))) return false;
  if (segments.some((segment) => EXCLUDED_STATIC_FILE_NAMES.has(segment))) return false;
  if (segments.some((segment) => segment.endsWith('.log'))) return false;
  if (segments.length === 1 && EXCLUDED_STATIC_ROOT_FILES.has(segments[0])) return false;

  return true;
}

function runNpm(args, cwd, failureMessage) {
  // npm.cmd needs shell:true on Windows, which forbids an args array (DEP0190); the
  // arguments here are constants, never user input.
  const result = process.platform === 'win32'
    ? spawnSync(`npm.cmd ${args.join(' ')}`, { cwd, stdio: 'inherit', shell: true })
    : spawnSync('npm', args, { cwd, stdio: 'inherit' });

  if (result.error) {
    throw new BuildError(`${failureMessage}: ${result.error.message}`);
  }

  if (result.status !== 0) {
    throw new BuildError(`${failureMessage} (exit code ${result.status ?? 'unknown'})`);
  }
}

function renderGallery(templates, { repoUrl: repositoryUrl, locale, assetPrefix }) {
  const labels = locale.messages.gallery;

  if (templates.length === 0) {
    return renderEmptyState(repositoryUrl, locale);
  }

  const cards = templates
    .map((template) => renderCard(template, { locale, assetPrefix }))
    .join('\n');
  const statusTemplate = templates.length === 1 ? labels.status_one : labels.status_other;
  const statusText = formatStatus(statusTemplate, templates.length, templates.length);

  return `
          <div class="gallery-toolbar">
            <label class="search" for="template-search">
              <span class="sr-only">${escapeHtml(labels.search_label)}</span>
              <input id="template-search" type="search" placeholder="${escapeHtml(labels.search_placeholder)}" autocomplete="off" />
            </label>
            ${renderFilters(templates, locale)}
          </div>
          <p class="gallery-status" id="gallery-status" aria-live="polite" data-status-template="${escapeHtml(statusTemplate)}">${escapeHtml(statusText)}</p>
          <div class="template-grid" id="template-grid">
            ${cards}
          </div>
          <p class="gallery-empty" id="gallery-empty" hidden>
            ${escapeHtml(labels.empty)}
            <button class="link-button" id="clear-filters" type="button">${escapeHtml(labels.clear)}</button>
          </p>
        `;
}

function renderFilters(templates, locale) {
  const counts = new Map();
  const categoryLabel = (category) =>
    locale.categories[category] ?? CATEGORY_LABELS[category] ?? category;

  for (const template of templates) {
    counts.set(template.category, (counts.get(template.category) ?? 0) + 1);
  }

  const categoryButtons = [...counts.entries()]
    .sort(([a], [b]) => categoryLabel(a).localeCompare(categoryLabel(b), locale.dateLocale))
    .map(([category, count]) => `
              <button class="filter" type="button" data-filter="${escapeHtml(category)}" aria-pressed="false">
                ${escapeHtml(categoryLabel(category))} <span class="filter__count">${count}</span>
              </button>`);

  return `
            <div class="filters" role="group" aria-label="${escapeHtml(locale.messages.gallery.filter_aria)}">
              <button class="filter is-active" type="button" data-filter="all" aria-pressed="true">
                ${escapeHtml(locale.messages.gallery.all)} <span class="filter__count">${templates.length}</span>
              </button>${categoryButtons.join('')}
            </div>`;
}

function renderCard(template, { locale, assetPrefix }) {
  const labels = locale.messages.gallery;
  const categoryLabel =
    locale.categories[template.category] ?? CATEGORY_LABELS[template.category] ?? template.category;
  const demoHref = `${assetPrefix}${template.livePath}`;
  const previewHref = `${assetPrefix}${template.previewPath}`;
  const openDemo = labels.open_demo.replaceAll('{title}', template.title);
  const previewAlt = labels.preview_alt.replaceAll('{title}', template.title);
  const tags = template.tags.map((tag) => `<span>#${escapeHtml(tag)}</span>`).join('');
  const models = Array.isArray(template.models) ? template.models : [];
  const modelNames = [
    ...new Set(
      models.map((entry) => {
        const separator = entry.indexOf(':');
        return (separator > 0 ? entry.slice(separator + 1) : entry).trim();
      }),
    ),
  ];
  const primaryModel = models[0] ?? '';
  const primaryBrand = primaryModel ? resolveModelBrand(primaryModel) : null;
  const extraModels = Math.max(0, models.length - 1);
  const modelsHtml =
    models.length > 0
      ? `<span class="template-card__models" title="${escapeHtml(labels.built_with_title)}: ${escapeHtml(models.join(', '))}">${primaryBrand ? `<span class="template-card__model-logo" style="color: ${primaryBrand.color}">${primaryBrand.svg}</span>` : ''}<span class="template-card__model-name">${escapeHtml(shortModelName(primaryModel))}</span>${extraModels > 0 ? `<span class="template-card__model-more">+${extraModels}</span>` : ''}</span>`
      : '';
  const searchText = [
    template.title,
    template.description,
    categoryLabel,
    template.category,
    ...template.tags,
    ...template.stack,
    ...models,
    ...modelNames,
    ...(template.featured ? [labels.featured] : []),
  ]
    .join(' ')
    .toLowerCase();

  return `
            <article class="template-card"${template.featured ? ' data-featured="true"' : ''} data-category="${escapeHtml(template.category)}" data-search="${escapeHtml(searchText)}">
              <a class="template-card__media" href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer" aria-label="${escapeHtml(openDemo)}">
                ${template.featured ? `<span class="template-card__flag">${escapeHtml(labels.featured)}</span>` : ''}
                <img src="${escapeHtml(previewHref)}" alt="${escapeHtml(previewAlt)}" loading="lazy" decoding="async" width="1440" height="900" />
              </a>
              <div class="template-card__body">
                <div class="template-card__meta">
                  <span class="pill">${escapeHtml(categoryLabel)}</span>
                  <time class="template-card__date" datetime="${escapeHtml(template.createdAt)}">${escapeHtml(formatDate(template.createdAt, locale.dateLocale))}</time>
                </div>
                <h3 class="template-card__title">
                  <a href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer">${escapeHtml(template.title)}</a>
                </h3>
                <p class="template-card__desc">${escapeHtml(template.description)}</p>
                <div class="template-card__tags">${tags}</div>
                <div class="template-card__links">
                  <a href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer">${escapeHtml(labels.live)}</a>
                  <a href="${escapeHtml(template.sourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.source)}</a>
                  <a href="${escapeHtml(template.promptUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.prompt)}</a>${modelsHtml}
                </div>
              </div>
            </article>`;
}

function renderEmptyState(repositoryUrl, locale) {
  const labels = locale.messages.empty_state;
  const cells = Array.from({ length: 9 }, (_, index) =>
    `<span aria-hidden="true">${index === 4 ? '✦' : '+'}</span>`,
  ).join('');

  return `
          <div class="empty-state">
            <div class="empty-state__art" aria-hidden="true">${cells}</div>
            <div class="empty-state__text">
              <p class="eyebrow">${escapeHtml(labels.eyebrow)}</p>
              <h3>${escapeHtml(labels.title)}</h3>
              <p>${escapeHtml(labels.body)}</p>
              <div class="empty-state__actions">
                <a class="button" href="${escapeHtml(repositoryUrl)}/blob/${mainBranch}/docs/workflow.md" target="_blank" rel="noreferrer">${escapeHtml(labels.workflow)}</a>
                <a class="arrow-link" href="${escapeHtml(repositoryUrl)}/issues/new?template=template-idea.yml" target="_blank" rel="noreferrer">${escapeHtml(labels.propose)} <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        `;
}

function compareRecords(a, b) {
  return (
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    b.createdAt.localeCompare(a.createdAt) ||
    a.title.localeCompare(b.title, 'en')
  );
}

function formatDate(value, locale = 'en') {
  const [year, month, day] = value.split('-').map(Number);
  let formatter = dateFormatters.get(locale);

  if (!formatter) {
    const options = locale.startsWith('zh')
      ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
      : { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' };

    formatter = new Intl.DateTimeFormat(locale, options);
    dateFormatters.set(locale, formatter);
  }

  return formatter.format(new Date(Date.UTC(year, month - 1, day)));
}

function formatStatus(template, visible, total) {
  return template.replaceAll('{visible}', String(visible)).replaceAll('{total}', String(total));
}

function flattenMessages(messages) {
  const tokens = {};
  const year = String(new Date().getFullYear());

  const walk = (value, path) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => walk(item, `${path}_${index + 1}`));
      return;
    }

    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        walk(child, path ? `${path}_${key}` : key);
      }
      return;
    }

    tokens[`T_${path.toUpperCase()}`] = String(value).replaceAll('{year}', year);
  };

  walk(messages, '');
  return tokens;
}

function applyTokens(template, tokens) {
  let result = template;

  for (const [key, value] of Object.entries(tokens)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }

  return result;
}

function findUnresolvedTokens(template) {
  return [...new Set([...template.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)].map(([token]) => token))];
}

function writeSitemap(templates, siteUrl, latestDate, locales) {
  const entries = [
    ...locales.map((locale) => ({
      loc: new URL(locale.route, siteUrl).href,
      lastmod: latestDate,
    })),
    ...templates.map((template) => ({
      loc: new URL(template.livePath, siteUrl).href,
      lastmod: template.updatedAt ?? template.createdAt,
    })),
  ];

  const body = entries
    .map(({ loc, lastmod }) =>
      [
        '  <url>',
        `    <loc>${escapeHtml(loc)}</loc>`,
        ...(lastmod ? [`    <lastmod>${escapeHtml(lastmod)}</lastmod>`] : []),
        '  </url>',
      ].join('\n'),
    )
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    '</urlset>',
    '',
  ].join('\n');

  writeFileSync(path.join(OUTPUT_DIR, 'sitemap.xml'), xml);
}

function writeRobots(siteUrl) {
  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap.xml', siteUrl).href}`,
    '',
  ].join('\n');

  writeFileSync(path.join(OUTPUT_DIR, 'robots.txt'), robots);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return character;
    }
  });
}

function normalizeRepoUrl(value) {
  return String(value)
    .replace(/^git\+/, '')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/\.git$/, '')
    .replace(/\/+$/, '');
}

function ensureTrailingSlash(value) {
  const stringValue = String(value);
  return stringValue.endsWith('/') ? stringValue : `${stringValue}/`;
}

function statOrNull(filePath) {
  try {
    return statSync(filePath);
  } catch {
    return null;
  }
}

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}
