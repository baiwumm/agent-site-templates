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
import { fileURLToPath } from 'node:url';

import { resolveModelBrand, shortModelName } from './lib/model-brands.mjs';
import {
  CATEGORIES_BY_TYPE,
  CATEGORY_LABELS,
  ITEM_TYPES,
  OUTPUT_DIR,
  REPO_ROOT,
  SITE_DIR,
  effectiveStyleOf,
  itemId,
  resolveItemTarget,
  validateRepository,
} from './lib/repo.mjs';
import { defaultLocale, locales } from '../site/locales/index.mjs';

const DEFAULT_REPO_URL = 'https://github.com/baiwumm/vibe-kit.git';
const DEFAULT_SITE_URL = 'https://vibe.baiwumm.com/';

const packageJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const rawRepository = typeof packageJson.repository === 'string'
  ? packageJson.repository
  : packageJson.repository?.url;
const repoUrl = normalizeRepoUrl(rawRepository ?? DEFAULT_REPO_URL);
const siteUrl = ensureTrailingSlash(packageJson.homepage ?? DEFAULT_SITE_URL);
const mainBranch = 'main';
// EdgeOne Makers, the host, accepts at most this many redirects in edgeone.json.
const EDGEONE_REDIRECT_LIMIT = 100;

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

// main() is invoked at the very bottom after every module-level const is initialized.
const dateFormatters = new Map();

function isDirectRun() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
}

function main() {
  const options = parseArgs(process.argv.slice(2));

  let targets = null;
  if (options.slugs.length > 0) {
    targets = [];
    try {
      for (const slugArg of options.slugs) {
        const target = resolveItemTarget(slugArg);
        const id = itemId(target.type, target.slug);
        if (!targets.some((entry) => entry.type === target.type && entry.slug === target.slug)) {
          targets.push({ type: target.type, slug: target.slug, id });
        }
      }
    } catch (error) {
      fail(error.message);
    }
  }

  const fullBuild = targets === null && !options.pagesOnly;

  // A brand-new item has no preview until the screenshot step captures one, so a
  // partial/pages-only build must not deadlock on the missing file or on README
  // showcase/dependabot sync (full builds and CI still enforce both).
  const report = validateRepository(
    fullBuild
      ? {}
      : {
          previewOptionalSlugs: (targets ?? []).map((target) => target.id),
          checkReadmeIndex: false,
          checkDependabot: false,
        },
  );

  if (report.errors.length > 0) {
    console.error('Validation failed. Run "npm run validate" for the full report:');
    for (const error of report.errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  for (const warning of report.warnings) {
    console.warn(`  ! ${warning}`);
  }

  const wanted = targets ? new Set(targets.map((target) => target.id)) : null;
  const selected = options.pagesOnly
    ? []
    : report.results.filter((result) => !wanted || wanted.has(itemId(result.type, result.slug)));
  if (wanted && selected.length === 0) {
    fail('no matching items to build');
  }

  // Partial builds preserve previously built demo directories of untouched items
  // and refresh every gallery page from the full repository metadata.
  if (fullBuild) {
    rmSync(OUTPUT_DIR, { recursive: true, force: true });
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(path.join(OUTPUT_DIR, '.nojekyll'), '');
  mkdirSync(path.join(OUTPUT_DIR, 'previews'), { recursive: true });
  mkdirSync(path.join(OUTPUT_DIR, 'prompts'), { recursive: true });

  const selectedIds = new Set(selected.map((result) => itemId(result.type, result.slug)));
  const failures = [];
  let builtCount = 0;

  for (const result of report.results) {
    const { meta, type, slug, dir: itemSourceDir } = result;
    const demoDir = path.join(OUTPUT_DIR, type, slug);

    if (selectedIds.has(itemId(type, slug))) {
      console.log(`\n▸ Building collections/${type}/${slug}`);
      rmSync(demoDir, { recursive: true, force: true });
      mkdirSync(demoDir, { recursive: true });

      try {
        buildItem(itemSourceDir, demoDir, meta, type, slug);
        builtCount += 1;
      } catch (error) {
        if (!(error instanceof BuildError)) throw error;
        failures.push(error.message);
        continue;
      }
    }

    if (type === 'styles' && existsSync(demoDir)) {
      for (const specFile of ['DESIGN.md', 'tokens.json']) {
        const specSource = path.join(itemSourceDir, specFile);
        if (existsSync(specSource)) copyFileSync(specSource, path.join(demoDir, specFile));
      }
    }

    const previewExt = path.extname(meta.preview).toLowerCase();
    const previewRelPath = `previews/${type}/${slug}${previewExt}`;
    const previewSource = path.join(itemSourceDir, meta.preview);
    const previewDest = path.join(OUTPUT_DIR, previewRelPath);
    mkdirSync(path.dirname(previewDest), { recursive: true });

    if (existsSync(previewSource)) {
      copyFileSync(previewSource, previewDest);
    } else {
      console.log(`  ! preview not captured yet; run "npm run screenshot -- --slug ${type}/${slug}"`);
    }

    const promptRelPath = `prompts/${type}/${slug}.md`;
    const promptDest = path.join(OUTPUT_DIR, promptRelPath);
    mkdirSync(path.dirname(promptDest), { recursive: true });
    copyFileSync(path.join(itemSourceDir, 'prompt.md'), promptDest);
  }

  if (failures.length > 0) {
    console.error(`\n✗ ${failures.length} item(s) failed to build:`);
    for (const message of failures) {
      console.error(`  - ${message}`);
    }
    process.exit(1);
  }

  const records = report.results.map((result) => buildRecord(result));
  const items = records.sort(compareRecords);
  const latestDate = items
    .map((item) => item.updatedAt ?? item.createdAt)
    .sort((a, b) => b.localeCompare(a))[0];

  const commonTokens = {
    SITE_URL: escapeHtml(siteUrl),
    SITE_URL_ZH: escapeHtml(new URL(routeForLocale('zh'), siteUrl).href),
    SITE_URL_EN: escapeHtml(new URL(routeForLocale('en'), siteUrl).href),
    REPO_URL: escapeHtml(repoUrl),
    WORKFLOW_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/docs/workflow.md`),
    AGENT_WORKFLOW_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/docs/agent-workflow.md`),
    LICENSE_URL: escapeHtml(`${repoUrl}/blob/${mainBranch}/LICENSE`),
    ISSUES_URL: escapeHtml(`${repoUrl}/issues`),
    YEAR: String(new Date().getFullYear()),
  };

  const pageTemplate = readFileSync(path.join(SITE_DIR, 'page.html'), 'utf8');

  for (const locale of locales) {
    const otherLocale = locales.find((candidate) => candidate !== locale) ?? locale;
    const homeBase = `/${locale.route}`; // '/' for the default locale, '/en/' otherwise

    // Home page
    renderAndWrite(pageTemplate, {
      commonTokens,
      locale,
      otherLocale,
      pageRoute: locale.route,
      activeType: null,
      pageTitle: locale.messages.seo.title,
      pageDescription: locale.messages.seo.description,
      ogTitle: locale.messages.seo.og_title,
      ogDescription: locale.messages.seo.og_description,
      pageMain: renderHomeMain(items, { locale, homeBase, latestDate }),
      siteUrl,
      OUTPUT_DIR,
    });

    // Per-type list pages
    for (const type of ITEM_TYPES) {
      const typeInfo = locale.messages.types[type];
      renderAndWrite(pageTemplate, {
        commonTokens,
        locale,
        otherLocale,
        pageRoute: `${locale.route}${type}/`,
        activeType: type,
        pageTitle: `${typeInfo.title} — Vibe Kit`,
        pageDescription: typeInfo.tagline,
        ogTitle: `${typeInfo.title} — Vibe Kit`,
        ogDescription: typeInfo.tagline,
        pageMain: renderTypeMain(type, items, { locale, homeBase, navUrl: `${homeBase}${type}/` }),
        siteUrl,
        OUTPUT_DIR,
      });
    }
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

  for (const asset of ['styles.css', 'app.js', 'prompt-markdown.js']) {
    copyFileSync(path.join(SITE_DIR, asset), path.join(OUTPUT_DIR, asset));
  }

  const publicDir = path.join(SITE_DIR, 'public');
  if (existsSync(publicDir)) {
    cpSync(publicDir, OUTPUT_DIR, { recursive: true });
  }

  const counts = Object.fromEntries(
    ITEM_TYPES.map((type) => [type, items.filter((item) => item.type === type).length]),
  );
  const catalogItems = items.map((item) => ({
    type: item.type,
    slug: item.slug,
    title: item.title,
    description: item.description,
    ...(item.i18n ? { i18n: item.i18n } : {}),
    ...(item.category ? { category: item.category } : {}),
    style: item.styleTag,
    tags: item.tags,
    stack: item.stack,
    ...(item.models ? { models: item.models } : {}),
    createdAt: item.createdAt,
    ...(item.updatedAt ? { updatedAt: item.updatedAt } : {}),
    featured: Boolean(item.featured),
    license: item.license,
    source: item.source,
    demoUrl: new URL(item.livePath, siteUrl).href,
    sourceUrl: item.sourceUrl,
    promptUrl: item.promptUrl,
    previewUrl: new URL(item.previewPath, siteUrl).href,
    ...(item.designPath ? { designUrl: new URL(item.designPath, siteUrl).href } : {}),
    ...(item.tokensPath ? { tokensUrl: new URL(item.tokensPath, siteUrl).href } : {}),
  }));
  const catalog = {
    site: siteUrl,
    generatedAt: new Date().toISOString(),
    count: items.length,
    counts,
    items: catalogItems,
  };

  writeFileSync(path.join(OUTPUT_DIR, 'catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);
  // Keep templates.json as a compatibility alias carrying the full item catalog.
  writeFileSync(
    path.join(OUTPUT_DIR, 'templates.json'),
    `${JSON.stringify({ ...catalog, templates: catalogItems }, null, 2)}\n`,
  );

  writeSitemap(items, siteUrl, latestDate);
  writeRobots(siteUrl);
  writeEdgeOneConfig(items);

  console.log(`\nBuilt ${builtCount} demo(s); rendered gallery pages for all ${items.length} item(s) (${ITEM_TYPES.map((t) => `${t}: ${counts[t]}`).join(', ')}) → _site/`);
}

export function buildRecord(result) {
  const { meta, type, slug, dir: itemSourceDir } = result;
  const previewExt = path.extname(meta.preview).toLowerCase();
  const previewRelPath = `previews/${type}/${slug}${previewExt}`;
  const promptRelPath = `prompts/${type}/${slug}.md`;
  return {
    ...meta,
    type,
    styleTag: effectiveStyleOf({ ...meta, type }),
    livePath: `${type}/${slug}/`,
    previewPath: previewRelPath,
    promptPath: promptRelPath,
    designPath: type === 'styles' ? `${type}/${slug}/DESIGN.md` : null,
    tokensPath: type === 'styles' ? `${type}/${slug}/tokens.json` : null,
    colors: type === 'styles' ? readTokenColors(path.join(itemSourceDir, 'tokens.json')) : [],
    sourceUrl: `${repoUrl}/tree/${mainBranch}/collections/${type}/${slug}`,
    promptUrl: `${repoUrl}/blob/${mainBranch}/collections/${type}/${slug}/prompt.md`,
  };
}

function renderAndWrite(pageTemplate, options) {
  const {
    commonTokens,
    locale,
    otherLocale,
    pageRoute,
    activeType,
    pageTitle,
    pageDescription,
    ogTitle,
    ogDescription,
    pageMain,
    siteUrl,
  } = options;
  const outDir = options.OUTPUT_DIR;

  const segments = pageRoute.split('/').filter(Boolean);
  const assetPrefix = segments.length === 0 ? './' : '../'.repeat(segments.length);
  const localeRoute = locale.route;
  const typeSuffix = activeType ? `${activeType}/` : '';
  const switchRoute = `${otherLocale.route}${typeSuffix}`;
  const homeUrl = `/${localeRoute}`;

  const tokens = {
    ...commonTokens,
    ...flattenMessages(locale.messages),
    HTML_LANG: locale.htmlLang,
    PAGE_TITLE: escapeHtml(pageTitle),
    PAGE_DESCRIPTION: escapeHtml(pageDescription),
    OG_TITLE: escapeHtml(ogTitle),
    OG_DESCRIPTION: escapeHtml(ogDescription),
    ASSET_PREFIX: assetPrefix,
    HOME_URL: homeUrl,
    CATALOG_URL: '/catalog.json',
    CANONICAL_URL: escapeHtml(new URL(pageRoute, siteUrl).href),
    HREFLANG_EN: escapeHtml(new URL(routeForLocale('en', activeType), siteUrl).href),
    HREFLANG_ZH: escapeHtml(new URL(routeForLocale('zh', activeType), siteUrl).href),
    HREFLANG_DEFAULT: escapeHtml(new URL(`${defaultLocale.route}${typeSuffix}`, siteUrl).href),
    LANG_SWITCH_URL: escapeHtml(new URL(switchRoute, siteUrl).href),
    LANG_SWITCH_LANG: escapeHtml(otherLocale.htmlLang),
    OG_IMAGE_URL: escapeHtml(new URL(locale.ogImage, siteUrl).href),
    NAV_TEMPLATES_URL: `${homeUrl}templates/`,
    NAV_COMPONENTS_URL: `${homeUrl}components/`,
    NAV_MOTION_URL: `${homeUrl}motion/`,
    NAV_STYLES_URL: `${homeUrl}styles/`,
    NAV_WORKFLOW_URL: `${homeUrl}#workflow`,
    MOBILE_TYPE_NAV: ITEM_TYPES.map(
      (type) => `<a href="${homeUrl}${type}/"${activeType === type ? ' aria-current="page"' : ''}>${escapeHtml(locale.typeLabels[type])}</a>`,
    ).join(''),
    ACTIVE_TEMPLATES: activeType === 'templates' ? ' aria-current="page"' : '',
    ACTIVE_COMPONENTS: activeType === 'components' ? ' aria-current="page"' : '',
    ACTIVE_MOTION: activeType === 'motion' ? ' aria-current="page"' : '',
    ACTIVE_STYLES: activeType === 'styles' ? ' aria-current="page"' : '',
    PAGE_MAIN: pageMain,
    PROMPT_DIALOG_HTML: renderPromptDialog(locale),
  };

  const html = applyTokens(pageTemplate, tokens);
  const unresolved = findUnresolvedTokens(html);
  if (unresolved.length > 0) {
    fail(`Unresolved ${locale.code} page tokens: ${unresolved.join(', ')}`);
  }

  const outPath = path.join(outDir, pageRoute, 'index.html');
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
}

function routeForLocale(code, activeType = null) {
  const locale = locales.find((candidate) => candidate.code === code);
  if (!locale) fail(`Unknown locale "${code}"`);
  return `${locale.route}${activeType ? `${activeType}/` : ''}`;
}

function parseArgs(argv) {
  const options = { slugs: [], pagesOnly: false };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--slug' && argv[index + 1]) {
      options.slugs.push(argv[index + 1]);
      index += 1;
    } else if (argument.startsWith('--slug=')) {
      options.slugs.push(argument.slice('--slug='.length));
    } else if (argument === '--pages-only') {
      options.pagesOnly = true;
    } else if (argument === '--help' || argument === '-h') {
      console.log('Usage: npm run build [-- --slug <type/slug-or-slug> [--slug ...]] [--pages-only]');
      process.exit(0);
    } else {
      fail(`Unknown argument: ${argument} (use --slug <type/slug> or --pages-only)`);
    }
  }

  if (options.pagesOnly && options.slugs.length > 0) {
    fail('pass either --pages-only or --slug, not both');
  }

  return options;
}

function buildItem(itemDir, demoDir, meta, type, slug) {
  const packagePath = path.join(itemDir, 'package.json');
  const packageStat = statOrNull(packagePath);
  const isProject = Boolean(packageStat?.isFile());
  const label = `collections/${type}/${slug}`;

  let sourceDir = itemDir;

  if (isProject) {
    console.log('  installing dependencies (npm ci)');
    runNpm(['ci', '--no-audit', '--no-fund'], itemDir, `${label}: npm ci failed`);

    console.log('  running production build (npm run build)');
    runNpm(['run', 'build'], itemDir, `${label}: npm run build failed`);

    sourceDir = path.join(itemDir, meta.buildOutput ?? 'dist');

    if (!statOrNull(sourceDir)?.isDirectory()) {
      throw new BuildError(`${label}: build output folder not found: ${meta.buildOutput ?? 'dist'}`);
    }
  }

  const entryPath = path.join(sourceDir, meta.entry);

  if (!statOrNull(entryPath)?.isFile()) {
    throw new BuildError(
      `${label}: entry not found in ${isProject ? 'build output' : 'item folder'}: ${meta.entry}`,
    );
  }

  if (isProject) {
    cpSync(sourceDir, demoDir, { recursive: true });
    return;
  }

  const previewPath = path.resolve(itemDir, meta.preview);

  cpSync(itemDir, demoDir, {
    recursive: true,
    filter: (source) => shouldCopyStatic(source, itemDir, previewPath),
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

function renderTicker(locale) {
  const group = `<div class="ticker__group">${locale.messages.ticker
    .map((text) => `<span>${escapeHtml(text)}</span>`)
    .join('')}</div>`;
  return `
      <div class="ticker" aria-hidden="true">
        <div class="ticker__track">${group}${group}</div>
      </div>`;
}

function renderWorkflow(locale) {
  const w = locale.messages.workflow;
  const steps = w.steps
    .map(
      (step, index) => `
            <li class="step">
              <span class="step__num">${String(index + 1).padStart(2, '0')}</span>
              <div class="step__content">
                <h3>${escapeHtml(step.title)}</h3>
                <p>${step.body}</p>
              </div>
            </li>`,
    )
    .join('');

  return `
      <section class="section section--ink" id="workflow" aria-labelledby="workflow-title">
        <div class="wrap">
          <div class="section__head">
            <div>
              <p class="eyebrow">${escapeHtml(w.eyebrow)}</p>
              <h2 id="workflow-title">${escapeHtml(w.title)}</h2>
            </div>
            <p class="section__note">${escapeHtml(w.note)}</p>
          </div>
          <ol class="steps">${steps}
          </ol>
          <div class="workflow__actions">
            <a class="button button--light" href="${escapeHtml(repoUrl)}/blob/${mainBranch}/docs/workflow.md" target="_blank" rel="noreferrer">${escapeHtml(w.read)}</a>
            <a class="arrow-link arrow-link--light" href="${escapeHtml(repoUrl)}/blob/${mainBranch}/docs/agent-workflow.md" target="_blank" rel="noreferrer">${escapeHtml(w.agent)} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>`;
}

export function renderHomeMain(items, { locale, homeBase, latestDate }) {
  const m = locale.messages;
  const counts = Object.fromEntries(
    ITEM_TYPES.map((type) => [type, items.filter((item) => item.type === type).length]),
  );

  const portalCards = ITEM_TYPES.map(
    (type) => `
            <a class="portal-card portal-card--${type}" href="${homeBase}${type}/">
              <div class="portal-card__top">
                <span>${escapeHtml(locale.typeLabels[type])}</span>
                <span class="portal-card__count">${counts[type]}</span>
              </div>
              <h3 class="portal-card__title">${escapeHtml(m.types[type].title)}</h3>
              <p class="portal-card__desc">${escapeHtml(m.types[type].tagline)}</p>
              <span class="portal-card__cta">${escapeHtml(m.portal.browse)} →</span>
            </a>`,
  ).join('');

  const styles = summarizeStyles(items).slice(0, 12);
  const styleTiles = styles
    .map((entry) => {
      const swatches = entry.swatches
        .map((color) => `<span style="background:${escapeHtml(color)}"></span>`)
        .join('');
      const previews = entry.previews
        .map((previewPath) => `<img src="/${escapeHtml(previewPath)}" alt="" loading="lazy" decoding="async" />`)
        .join('');
      const visual = swatches.length >= 3
        ? `<div class="style-tile__swatches" aria-hidden="true">${swatches}</div>`
        : `<div class="style-tile__previews" aria-hidden="true">${previews}</div>`;
      const isSpecOnly = entry.specOnly;
      const tileHref = isSpecOnly && entry.specLivePath
        ? `/${entry.specLivePath}`
        : `${homeBase}styles/?style=${encodeURIComponent(entry.slug)}#style-directory`;
      const metaText = isSpecOnly
        ? m.styleExplore.spec_only
        : m.styleExplore.count.replace('{count}', String(entry.count));
      return `
            <a class="style-tile" href="${escapeHtml(tileHref)}"${isSpecOnly ? ' data-style-spec-only="true"' : ''}>
              ${visual}
              <div class="style-tile__head">
                <span class="style-tile__name">${escapeHtml(styleLabel(locale, entry.slug))}</span>
                <span aria-hidden="true">→</span>
              </div>
              <div class="style-tile__meta">${escapeHtml(metaText)}</div>
            </a>`;
    })
    .join('');

  const styleSection = styles.length > 0
    ? `
      <section class="section section--tinted" id="styles-explore" aria-labelledby="styles-explore-title">
        <div class="wrap">
          <div class="section__head">
            <div>
              <p class="eyebrow">${escapeHtml(m.styleExplore.eyebrow)}</p>
              <h2 id="styles-explore-title">${escapeHtml(m.styleExplore.title)}</h2>
            </div>
            <p class="section__note">${escapeHtml(m.styleExplore.note)}</p>
          </div>
          <div class="style-explore-grid">${styleTiles}
          </div>
        </div>
      </section>`
    : '';

  return `
      <section class="hero" aria-labelledby="hero-title">
        <div class="wrap hero__inner">
          <div class="hero__copy">
            <p class="eyebrow">${escapeHtml(m.hero.eyebrow)}</p>
            <h1 id="hero-title">${m.hero.title_html}</h1>
            <p class="hero__lede">${escapeHtml(m.hero.lede)}</p>
            <div class="hero__actions">
              <a class="button" href="#portal">${escapeHtml(m.hero.browse)}</a>
              <a class="arrow-link" href="#workflow">${escapeHtml(m.hero.how)} <span aria-hidden="true">→</span></a>
            </div>
          </div>

          <aside class="spec-card" aria-label="${escapeHtml(m.hero.repo_aria)}">
            <div class="spec-card__top">
              <span>${escapeHtml(m.spec.repo)}</span>
              <span class="status-dot"><span aria-hidden="true"></span>${escapeHtml(m.status_live)}</span>
            </div>
            <dl class="spec-card__list">
              <div>
                <dt>${escapeHtml(m.spec.items)}</dt>
                <dd>${items.length}</dd>
              </div>
              <div>
                <dt>${escapeHtml(m.spec.types)}</dt>
                <dd>${ITEM_TYPES.length}</dd>
              </div>
              <div>
                <dt>${escapeHtml(m.spec.last_update)}</dt>
                <dd>${latestDate ? escapeHtml(formatDate(latestDate, locale.dateLocale)) : '—'}</dd>
              </div>
              <div>
                <dt>${escapeHtml(m.spec.license)}</dt>
                <dd>MIT</dd>
              </div>
            </dl>
            <p class="spec-card__note">${escapeHtml(m.spec.note)}</p>
            <div class="spec-card__foot">${escapeHtml(m.spec.foot)}</div>
          </aside>
        </div>
      </section>
      ${renderTicker(locale)}
      <section class="section" id="portal" aria-labelledby="portal-title">
        <div class="wrap">
          <div class="section__head">
            <div>
              <p class="eyebrow">${escapeHtml(m.portal.eyebrow)}</p>
              <h2 id="portal-title">${escapeHtml(m.portal.title)}</h2>
            </div>
            <p class="section__note">${escapeHtml(m.portal.note)}</p>
          </div>
          <div class="portal-grid">${portalCards}
          </div>
        </div>
      </section>
      <section class="section section--tinted" id="library" aria-labelledby="library-title">
        <div class="wrap">
          <div class="section__head">
            <div>
              <p class="eyebrow">${escapeHtml(m.featured.eyebrow)}</p>
              <h2 id="library-title">${escapeHtml(m.featured.title)}</h2>
            </div>
            <p class="section__note">${escapeHtml(m.featured.note)}</p>
          </div>
          ${renderGallery(items, {
            galleryId: 'home-gallery',
            locale,
            kind: 'home',
            filterItems: items,
          })}
        </div>
      </section>
      ${styleSection}
      ${renderWorkflow(locale)}`;
}

function renderTypeMain(type, items, { locale, homeBase, navUrl }) {
  const m = locale.messages;
  const typeInfo = m.types[type];
  const typeItems = items.filter((item) => item.type === type);

  let body;
  if (type === 'styles') {
    const nonStyles = items.filter((item) => item.type !== 'styles');
    const relatedCountByStyle = new Map();
    for (const record of nonStyles) {
      if (record.styleTag) relatedCountByStyle.set(record.styleTag, (relatedCountByStyle.get(record.styleTag) ?? 0) + 1);
    }
    const specsGallery = typeItems.length > 0
      ? renderGallery(typeItems, {
          galleryId: 'styles-specs-gallery',
          locale,
          kind: 'styles',
          relatedCountByStyle,
          relatedGalleryId: 'related-works-gallery',
          filterItems: typeItems,
        })
      : renderEmptyState(locale);
    body = `
      <section class="section section--library" id="type-library" aria-labelledby="type-library-title">
        <div class="wrap">
          <h2 id="type-library-title" class="sr-only">${escapeHtml(typeInfo.libraryTitle)}</h2>
          ${specsGallery}
        </div>
      </section>
      <section class="section section--tinted" id="style-directory" aria-labelledby="style-directory-title">
        <div class="wrap">
          <div class="section__head">
            <div>
              <p class="eyebrow">${escapeHtml(m.styleDirectory.eyebrow)}</p>
              <h2 id="style-directory-title">${escapeHtml(m.styleDirectory.title)}</h2>
            </div>
            <p class="section__note">${escapeHtml(m.styleDirectory.note)}</p>
          </div>
          ${renderGallery(nonStyles, {
            galleryId: 'related-works-gallery',
            locale,
            kind: 'style-index',
            filterItems: nonStyles,
          })}
        </div>
      </section>`;
  } else {
    body = `
      <section class="section section--library" id="type-library" aria-labelledby="type-library-title">
        <div class="wrap">
          <h2 id="type-library-title" class="sr-only">${escapeHtml(typeInfo.libraryTitle)}</h2>
          ${renderGallery(typeItems, {
            galleryId: `${type}-gallery`,
            locale,
            kind: type,
            filterItems: typeItems,
          })}
        </div>
      </section>`;
  }

  return `
      <section class="page-hero" aria-labelledby="page-title">
        <div class="wrap page-hero__inner">
          <div>
            <p class="eyebrow"><a href="${homeBase}">Vibe Kit</a> / ${escapeHtml(locale.typeLabels[type])}</p>
            <h1 id="page-title">${escapeHtml(typeInfo.title)}</h1>
            <p class="page-hero__lede">${escapeHtml(typeInfo.tagline)}</p>
            <p class="page-hero__note">${escapeHtml(typeInfo.note)}</p>
          </div>
          <div class="page-hero__count" aria-hidden="true">
            ${typeItems.length}
            <small>${escapeHtml(locale.typeLabels[type])}</small>
          </div>
        </div>
      </section>
      ${body}
      ${renderWorkflow(locale)}`;
}

function renderGallery(items, { galleryId, locale, kind, filterItems = items, relatedCountByStyle, relatedGalleryId }) {
  const labels = locale.messages.gallery;

  if (items.length === 0) {
    return renderEmptyState(locale);
  }

  const styleBase = `/${locale.route}styles/`;
  const cards = items
    .map((item) => renderCard(item, { locale, styleBase, relatedCountByStyle, relatedGalleryId }))
    .join('\n');

  let typeFilterHtml = '';
  let categoryFilterHtml = '';
  let styleFilterHtml = '';

  if (kind === 'home') {
    typeFilterHtml = renderFilterGroup(
      [
        { value: 'all', label: labels.all, count: filterItems.length },
        ...ITEM_TYPES.map((type) => ({
          value: type,
          label: locale.typeLabels[type],
          count: filterItems.filter((item) => item.type === type).length,
        })),
      ],
      'type',
      labels.type_filter_aria,
    );
  }

  if (kind === 'templates' || kind === 'components' || kind === 'motion') {
    const allowed = CATEGORIES_BY_TYPE[kind] ?? [];
    const counts = new Map();
    for (const item of filterItems) {
      if (item.category) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    const categoryLabel = (category) => locale.categories[category] ?? CATEGORY_LABELS[category] ?? category;
    const options = allowed
      .filter((category) => counts.has(category))
      .map((category) => ({ value: category, label: categoryLabel(category), count: counts.get(category) }));

    if (options.length > 0) {
      categoryFilterHtml = renderFilterGroup(
        [{ value: 'all', label: labels.all, count: filterItems.length }, ...options],
        'category',
        labels.filter_aria,
      );
    }
  }

  if (kind === 'style-index') {
    const styleCounts = countStyles(filterItems);
    const options = [...styleCounts.entries()]
      .sort(([a], [b]) => styleLabel(locale, a).localeCompare(styleLabel(locale, b), locale.dateLocale))
      .map(([slug, count]) => ({ value: slug, label: styleLabel(locale, slug), count }));

    categoryFilterHtml = renderFilterGroup(
      [{ value: 'all', label: labels.all, count: filterItems.length }, ...options],
      'style',
      labels.style_label,
    );
  }

  if (kind === 'home' || kind === 'templates' || kind === 'components' || kind === 'motion') {
    const styles = [...new Set(filterItems.map((item) => item.styleTag).filter(Boolean))].sort((a, b) =>
      styleLabel(locale, a).localeCompare(styleLabel(locale, b), locale.dateLocale),
    );
    if (styles.length > 0) {
      const uid = `${galleryId}-style`;
      const options = [
        { value: 'all', label: labels.all_styles },
        ...styles.map((slug) => ({ value: slug, label: styleLabel(locale, slug) })),
      ];
      const optionHtml = options
        .map(
          (option, index) => `<li class="style-select__option${index === 0 ? ' is-selected' : ''}" id="${uid}-opt-${index}" role="option" data-value="${escapeHtml(option.value)}" aria-selected="${index === 0}">
                    <span class="style-select__option-label">${escapeHtml(option.label)}</span>
                  </li>`,
        )
        .join('\n                  ');
      styleFilterHtml = `
            <div class="style-select-wrap">
              <span class="style-select__label" id="${uid}-label">${escapeHtml(labels.style_label)}</span>
              <div class="style-select" data-style-select>
                <button
                  class="style-select__trigger js-style-select-trigger"
                  id="${uid}"
                  type="button"
                  role="combobox"
                  aria-haspopup="listbox"
                  aria-expanded="false"
                  aria-labelledby="${uid}-label ${uid}-value"
                  aria-controls="${uid}-menu"
                >
                  <span class="style-select__value" id="${uid}-value">${escapeHtml(labels.all_styles)}</span>
                  <svg class="style-select__chevron" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" focusable="false">
                    <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" stroke-width="1.5" />
                  </svg>
                </button>
                <ul class="style-select__menu" id="${uid}-menu" role="listbox" aria-labelledby="${uid}-label" hidden>
                  ${optionHtml}
                </ul>
              </div>
            </div>`;
    }
  }

  const statusText = formatStatus(labels.status, items.length, items.length);

  return `
          <div class="js-gallery" id="${escapeHtml(galleryId)}">
            <div class="gallery-toolbar">
              <label class="search">
                <span class="sr-only">${escapeHtml(labels.search_label)}</span>
                <input class="js-search" type="search" placeholder="${escapeHtml(labels.search_placeholder)}" autocomplete="off" />
              </label>
              <div class="toolbar-side">
                ${categoryFilterHtml}${styleFilterHtml}
              </div>
            </div>
            ${typeFilterHtml ? `<div class="filters filters--type" role="group" aria-label="${escapeHtml(labels.type_filter_aria)}">${typeFilterHtml}</div>` : ''}
            <p class="gallery-status" aria-live="polite" data-status-template="${escapeHtml(labels.status)}">${escapeHtml(statusText)}</p>
            <div class="template-grid">
              ${cards}
            </div>
            <p class="gallery-empty" hidden>
              ${escapeHtml(labels.empty)}
              <button class="link-button js-clear-filters" type="button">${escapeHtml(labels.clear)}</button>
            </p>
          </div>`;
}

function renderFilterGroup(options, kind, ariaLabel) {
  return `
            <div class="filters" role="group" aria-label="${escapeHtml(ariaLabel)}">
              ${options
                .map(
                  (option, index) => `<button class="filter${index === 0 ? ' is-active' : ''}" type="button" data-filter-kind="${kind}" data-filter="${escapeHtml(option.value)}" aria-pressed="${index === 0 ? 'true' : 'false'}">
                ${escapeHtml(option.label)} <span class="filter__count">${option.count}</span>
              </button>`,
                )
                .join('')}
            </div>`;
}

export function renderCard(item, { locale, styleBase, relatedCountByStyle, relatedGalleryId }) {
  const labels = locale.messages.gallery;
  const categoryLabel = item.category
    ? (locale.categories[item.category] ?? CATEGORY_LABELS[item.category] ?? item.category)
    : '';
  const demoHref = `/${item.livePath}`;
  const previewHref = `/${item.previewPath}`;
  const promptFetchUrl = `/${item.promptPath}`;
  const zhCopy = locale.code === 'zh' ? item.i18n?.zh : null;
  const cardTitle = zhCopy?.title ?? item.title;
  const cardDesc = zhCopy?.description ?? item.description;
  const openDemo = labels.open_demo.replaceAll('{title}', cardTitle);
  const previewAlt = labels.preview_alt.replaceAll('{title}', cardTitle);
  const tags = item.tags.map((tag) => `<span>#${escapeHtml(tag)}</span>`).join('');
  const models = Array.isArray(item.models) ? item.models : [];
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

  const canHover = item.type === 'components' || item.type === 'motion';
  const searchText = [
    item.title,
    item.description,
    item.i18n?.zh?.title,
    item.i18n?.zh?.description,
    categoryLabel,
    item.category,
    item.type,
    locale.typeLabels[item.type],
    item.styleTag,
    styleLabel(locale, item.styleTag ?? ''),
    ...item.tags,
    ...item.stack,
    ...models,
    ...modelNames,
    ...(item.featured ? [labels.featured] : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const styleHref = item.styleTag
    ? `<a class="pill pill--style" href="${escapeHtml(styleBase)}?style=${encodeURIComponent(item.styleTag)}#style-directory">${escapeHtml(styleLabel(locale, item.styleTag))}</a>`
    : '';

  const relatedCount = relatedCountByStyle?.get(item.styleTag) ?? 0;
  const styleActions =
    item.type === 'styles'
      ? `<div class="style-spec-actions">
                  <button class="card-copy" type="button" data-copy-url="/${escapeHtml(item.designPath)}" data-label="${escapeHtml(labels.copy_design)}" data-copied-label="${escapeHtml(labels.copied)}" data-error-label="${escapeHtml(labels.copy_failed)}">${escapeHtml(labels.copy_design)}</button>
                  <a href="/${escapeHtml(item.tokensPath)}" download="tokens.json">${escapeHtml(labels.tokens)}</a>
                  ${relatedGalleryId && relatedCount > 0 ? `<button class="card-copy" type="button" data-target-gallery="${escapeHtml(relatedGalleryId)}" data-set-style="${escapeHtml(item.styleTag)}">${escapeHtml(labels.related.replace('{count}', String(relatedCount)))} ↓</button>` : ''}
                </div>`
      : '';

  const mediaInner = `
                <span class="type-badge type-badge--${escapeHtml(item.type)}">${escapeHtml(locale.typeLabels[item.type])}</span>
                ${item.featured ? `<span class="template-card__flag template-card__flag--right">${escapeHtml(labels.featured)}</span>` : ''}
                <img src="${escapeHtml(previewHref)}" alt="${escapeHtml(previewAlt)}" loading="lazy" decoding="async" width="1440" height="900" />`;
  const mediaLink = `<a class="template-card__media" href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer" aria-label="${escapeHtml(openDemo)}">${mediaInner}
              </a>`;
  const mediaHtml = canHover
    ? `<div class="template-card__stage">
                ${mediaLink}
                <button class="template-card__live-toggle" type="button" data-live-toggle aria-pressed="false" title="${escapeHtml(labels.live_toggle_off_title)}" data-title-off="${escapeHtml(labels.live_toggle_off_title)}" data-title-on="${escapeHtml(labels.live_toggle_on_title)}" data-frame-title="${escapeHtml(cardTitle)}">${escapeHtml(labels.live_toggle)}</button>
              </div>`
    : mediaLink;

  return `
            <article class="template-card"${item.featured ? ' data-featured="true"' : ''} data-type="${escapeHtml(item.type)}" data-category="${escapeHtml(item.category ?? '')}" data-style="${escapeHtml(item.styleTag ?? '')}" data-search="${escapeHtml(searchText)}"${canHover ? ` data-live-preview="${escapeHtml(demoHref)}"` : ''}>
              ${mediaHtml}
              <div class="template-card__body">
                <div class="template-card__meta">
                  <span class="template-card__meta-left">
                    ${categoryLabel ? `<span class="pill">${escapeHtml(categoryLabel)}</span>` : ''}
                    ${styleHref}
                  </span>
                  <time class="template-card__date" datetime="${escapeHtml(item.createdAt)}">${escapeHtml(formatDate(item.createdAt, locale.dateLocale))}</time>
                </div>
                <h3 class="template-card__title">
                  <a href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer">${escapeHtml(cardTitle)}</a>
                </h3>
                <p class="template-card__desc">${escapeHtml(cardDesc)}</p>
                <div class="template-card__tags">${tags}</div>
                <div class="template-card__links">
                  <a href="${escapeHtml(demoHref)}" target="_blank" rel="noreferrer">${escapeHtml(labels.live)}</a>
                  <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.source)}<span class="sr-only"> (${escapeHtml(labels.new_window)})</span></a>
                  <button class="card-prompt-open" type="button" data-prompt-open data-prompt-url="${escapeHtml(promptFetchUrl)}" data-prompt-github="${escapeHtml(item.promptUrl)}" data-prompt-title="${escapeHtml(cardTitle)}" aria-haspopup="dialog">${escapeHtml(labels.prompt)}<span class="sr-only"> — ${escapeHtml(cardTitle)}</span></button>
                  <button class="card-copy" type="button" data-copy-url="${escapeHtml(promptFetchUrl)}" data-label="${escapeHtml(labels.copy_prompt)}" data-copied-label="${escapeHtml(labels.copied)}" data-error-label="${escapeHtml(labels.copy_failed)}">${escapeHtml(labels.copy_prompt)}</button>${modelsHtml}
                </div>${styleActions}
              </div>
            </article>`;
}

function renderPromptDialog(locale) {
  const labels = locale.messages.gallery;
  return `<dialog class="prompt-drawer" id="prompt-drawer" aria-labelledby="prompt-drawer-title" data-loading-label="${escapeHtml(labels.prompt_loading)}" data-error-label="${escapeHtml(labels.prompt_load_failed)}" data-retry-label="${escapeHtml(labels.prompt_retry)}" data-stats-template="${escapeHtml(labels.prompt_stats)}">
      <div class="prompt-drawer__bar">
        <div class="prompt-drawer__heading">
          <p class="eyebrow">${escapeHtml(labels.prompt)}</p>
          <h2 class="prompt-drawer__title" id="prompt-drawer-title"></h2>
          <p class="prompt-drawer__meta" id="prompt-drawer-meta"></p>
        </div>
        <button class="prompt-drawer__close" type="button" data-prompt-close aria-label="${escapeHtml(labels.prompt_close)}" title="${escapeHtml(labels.prompt_close)}">×</button>
      </div>
      <div class="prompt-drawer__toolbar">
        <div class="prompt-drawer__modes" role="group" aria-label="${escapeHtml(labels.prompt_view_label)}">
          <button class="prompt-mode is-active" type="button" data-prompt-mode="preview" aria-pressed="true">${escapeHtml(labels.prompt_mode_preview)}</button>
          <button class="prompt-mode" type="button" data-prompt-mode="raw" aria-pressed="false">${escapeHtml(labels.prompt_mode_raw)}</button>
        </div>
        <a class="prompt-drawer__github" href="" target="_blank" rel="noreferrer" data-prompt-github>${escapeHtml(labels.prompt_github)}<span class="sr-only"> (${escapeHtml(labels.new_window)})</span></a>
      </div>
      <div class="prompt-drawer__body" id="prompt-drawer-body" data-prompt-body tabindex="0"></div>
      <div class="prompt-drawer__footer">
        <button class="button button--small prompt-drawer__copy" type="button" data-prompt-copy data-label="${escapeHtml(labels.copy_prompt)}" data-copied-label="${escapeHtml(labels.copied)}" data-error-label="${escapeHtml(labels.copy_failed)}">${escapeHtml(labels.copy_prompt)}</button>
        <a class="prompt-drawer__download" href="" download="prompt.md" data-prompt-download>${escapeHtml(labels.prompt_download)}</a>
        <button class="card-copy prompt-drawer__retry" type="button" data-prompt-retry hidden>${escapeHtml(labels.prompt_retry)}</button>
      </div>
    </dialog>`;
}

function renderEmptyState(locale) {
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
                <a class="button" href="${escapeHtml(repoUrl)}/blob/${mainBranch}/docs/workflow.md" target="_blank" rel="noreferrer">${escapeHtml(labels.workflow)}</a>
                <a class="arrow-link" href="${escapeHtml(repoUrl)}/issues/new?template=template-idea.yml" target="_blank" rel="noreferrer">${escapeHtml(labels.propose)} <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>`;
}

export function summarizeStyles(items) {
  const nonStyles = items.filter((item) => item.type !== 'styles');
  const counts = countStyles(nonStyles);
  const specsBySlug = new Map(items.filter((item) => item.type === 'styles').map((item) => [item.slug, item]));
  const slugs = new Set([...counts.keys(), ...specsBySlug.keys()]);

  return [...slugs]
    .map((slug) => {
      const count = counts.get(slug) ?? 0;
      const spec = specsBySlug.get(slug);
      const relatedItems = nonStyles.filter((item) => item.styleTag === slug);
      const swatches = spec?.colors?.length >= 3 ? spec.colors.slice(0, 4) : [];
      // Authored specs with real swatches stay visible on the home style grid even
      // when no non-style item uses their slug yet; count still means related works.
      const specOnly = count === 0 && swatches.length >= 3;
      return {
        slug,
        count,
        swatches,
        previews: relatedItems.slice(0, 3).map((item) => item.previewPath),
        specOnly,
        specLivePath: specOnly ? (spec?.livePath ?? `styles/${slug}/`) : null,
      };
    })
    .filter((entry) => entry.swatches.length >= 3 || entry.previews.length > 0)
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug, 'en'))
    .map((entry, index) => ({ ...entry, index }));
}

function countStyles(items) {
  const map = new Map();
  for (const item of items) {
    if (item.styleTag) map.set(item.styleTag, (map.get(item.styleTag) ?? 0) + 1);
  }
  return map;
}

function styleLabel(locale, slug) {
  if (!slug) return '';
  return locale.styleLabels?.[slug] ?? humanizeSlug(slug);
}

function humanizeSlug(slug) {
  if (!slug) return '';
  const words = String(slug).split('-').filter(Boolean);
  if (words.length === 0) return '';
  return words.map((word, index) => (index === 0 ? word[0].toUpperCase() + word.slice(1) : word)).join(' ');
}

const CSS_COLOR_STRING_RE = /^#[0-9A-Fa-f]{3}(?:[0-9A-Fa-f]{3})?(?:[0-9A-Fa-f]{2})?$|^rgba?\(\s*[0-9.,%\s/]+\s*\)$/i;

export function readTokenColors(tokensPath) {
  try {
    const parsed = JSON.parse(readFileSync(tokensPath, 'utf8'));
    const colors = [];
    const seen = new Set();
    const visit = (value, inColor) => {
      if (colors.length >= 6) return;
      if (typeof value === 'string') {
        if (inColor && CSS_COLOR_STRING_RE.test(value.trim())) {
          const color = value.trim();
          const key = color.toUpperCase().replace(/\s+/g, '');
          if (!seen.has(key)) {
            seen.add(key);
            colors.push(color);
          }
        }
        return;
      }
      if (Array.isArray(value)) {
        for (const child of value) visit(child, inColor);
        return;
      }
      if (value && typeof value === 'object') {
        const nextInColor = inColor || value.$type === 'color';
        if ('$value' in value) {
          visit(value.$value, nextInColor);
        }
        const entries = Object.entries(value).filter(([key]) => key !== '$value' && !key.startsWith('$'));
        entries.sort(([a], [b]) => Number(/color/i.test(b)) - Number(/color/i.test(a)));
        for (const [key, child] of entries) visit(child, nextInColor || key === 'color');
      }
    };
    visit(parsed, false);
    return colors;
  } catch {
    return [];
  }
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
    result = result.replaceAll(`{{${key}}}`, String(value));
  }

  return result;
}

function findUnresolvedTokens(template) {
  return [...new Set([...template.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)].map(([token]) => token))];
}

function writeSitemap(items, baseUrl, latestDate) {
  const pageRoutes = [];
  for (const locale of locales) {
    pageRoutes.push(locale.route);
    for (const type of ITEM_TYPES) pageRoutes.push(`${locale.route}${type}/`);
  }
  const entries = [
    ...pageRoutes.map((route) => ({ loc: new URL(route, baseUrl).href, lastmod: latestDate })),
    ...items.map((item) => ({
      loc: new URL(item.livePath, baseUrl).href,
      lastmod: item.updatedAt ?? item.createdAt,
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

function writeRobots(baseUrl) {
  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap.xml', baseUrl).href}`,
    '',
  ].join('\n');

  writeFileSync(path.join(OUTPUT_DIR, 'robots.txt'), robots);
}

/**
 * EdgeOne Makers does not reproduce two GitHub Pages behaviours the gallery relies on:
 * ACAO:* on every response, which the sandbox="allow-scripts" live-preview iframes need to
 * load Vite ES modules from an opaque origin, and the 301 from /dir to /dir/, which keeps the
 * demos' relative asset paths resolving under /<type>/<slug>/. scripts/lib/preview-server.mjs
 * mirrors both for local checks.
 */
export function buildEdgeOneConfig(items) {
  const slashlessRoutes = [
    ...locales.map((locale) => locale.route.slice(0, -1)).filter((route) => route !== ''),
    ...locales.flatMap((locale) => ITEM_TYPES.map((type) => `${locale.route}${type}`)),
    ...items.map((item) => item.livePath.slice(0, -1)),
  ];

  return {
    headers: [
      {
        source: '/*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
    ],
    redirects: slashlessRoutes.map((route) => ({
      source: `/${route}`,
      destination: `/${route}/`,
      statusCode: 301,
    })),
  };
}

function writeEdgeOneConfig(items) {
  const config = buildEdgeOneConfig(items);

  if (config.redirects.length > EDGEONE_REDIRECT_LIMIT) {
    fail(`edgeone.json would carry ${config.redirects.length} redirects; EdgeOne Makers allows at most ${EDGEONE_REDIRECT_LIMIT}`);
  }

  writeFileSync(path.join(OUTPUT_DIR, 'edgeone.json'), `${JSON.stringify(config, null, 2)}\n`);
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

if (isDirectRun()) {
  main();
}
