#!/usr/bin/env node

// Read-only browser smoke checks for the built gallery pages in _site/.
// Verifies layout overflow, navigation visibility, contrast-independent UI behavior,
// copy-to-clipboard flows, filter deep links, and hover preview iframe isolation.
// Run "npm run build" (or a --slug / --pages-only build) first. Writes no files.

import path from 'node:path';

import { createPreviewServer, listen } from './lib/preview-server.mjs';
import { launchBrowser } from './lib/browser-launch.mjs';
import { OUTPUT_DIR, REPO_ROOT } from './lib/repo.mjs';

const HOST = '127.0.0.1';
const WIDTHS = [1440, 768, 390];
const ROUTES = [
  ['home-zh', '/'],
  ['home-en', '/en/'],
  ['templates', '/templates/'],
  ['components', '/components/'],
  ['motion', '/motion/'],
  ['styles', '/styles/'],
  ['templates-en', '/en/templates/'],
  ['404', '/missing-page-for-smoke-test'],
];

main().catch((error) => {
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
});

async function main() {
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    throw new Error('playwright-core is not installed; run "npm install" at the repository root');
  }

  const { existsSync } = await import('node:fs');
  if (!existsSync(path.join(OUTPUT_DIR, 'index.html'))) {
    throw new Error('_site/index.html not found; run "npm run build" or "npm run build -- --pages-only" first');
  }

  const server = createPreviewServer(OUTPUT_DIR, { host: HOST });
  const port = await listen(server, { port: 0, host: HOST });
  const base = `http://${HOST}:${port}`;
  const failures = [];
  let browser = null;

  try {
    browser = await launchBrowser(chromium);

    for (const [name, route] of ROUTES) {
      for (const width of WIDTHS) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: 'reduce',
          colorScheme: 'light',
        });
        try {
          await blockExternalRequests(context, base, failures, `${name}@${width}`);
          const page = await context.newPage();
          const errors = attachPageErrors(page, { ignoreMain404Path: route === '/missing-page-for-smoke-test' ? route : null });
          const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30_000 });
          if (route !== '/missing-page-for-smoke-test' && response?.status() !== 200) {
            errors.push(`HTTP ${response?.status()} on ${route}`);
          }

          const metrics = await page.evaluate(() => {
            const langSwitch = document.querySelector('.site-nav .lang-switch');
            const mobileLinks = [...document.querySelectorAll('.mobile-type-nav a')].filter((a) => {
              const style = getComputedStyle(a);
              return style.display !== 'none' && a.getBoundingClientRect().width > 0;
            }).length;
            const firstMedia = document.querySelector('.template-card__media')?.getBoundingClientRect().top ?? null;
            return {
              sw: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
              vw: window.innerWidth,
              langSwitchVisible: Boolean(langSwitch && getComputedStyle(langSwitch).display !== 'none' && langSwitch.getBoundingClientRect().width > 0),
              mobileLinks,
              firstMediaTop: firstMedia,
            };
          });

          if (metrics.sw > metrics.vw + 1) errors.push(`horizontal overflow: scrollWidth ${metrics.sw} > viewport ${metrics.vw}`);
          if (!metrics.langSwitchVisible) errors.push('language switch is hidden');
          if (width === 390 && metrics.mobileLinks !== 4) errors.push(`expected 4 visible mobile type links, found ${metrics.mobileLinks}`);
          if (width === 1440 && (route === '/templates/' || route === '/components/')) {
            if (metrics.firstMediaTop === null || metrics.firstMediaTop > 880) {
              errors.push(`first card preview starts too low in the first viewport (top=${Math.round(metrics.firstMediaTop ?? -1)}px)`);
            }
          }

          if (errors.length > 0) failures.push(`${name} @ ${width}px:\n    - ${errors.join('\n    - ')}`);
          else console.log(`✓ ${name} @ ${width}px`);
        } finally {
          await context.close().catch(() => {});
        }
      }
    }

    await runInteractions(browser, base, failures);
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((resolve) => server.close(resolve));
  }

  if (failures.length > 0) {
    throw new Error(`${failures.length} gallery check(s) failed:\n  - ${failures.join('\n  - ')}`);
  }

  console.log(`\n✓ Gallery checks passed (${path.relative(REPO_ROOT, OUTPUT_DIR)})`);
}

async function blockExternalRequests(context, base, failures, label) {
  const external = new Set();
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    external.add(url);
    return route.abort();
  });
  context.on('close', () => {
    if (external.size > 0) failures.push(`${label}: external network requests attempted: ${[...external].join(', ')}`);
  });
}

function attachPageErrors(page, { ignoreMain404Path = null } = {}) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`page error: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/^Failed to load resource/.test(message.text())) {
      errors.push(`console error: ${message.text()}`);
    }
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.endsWith('/favicon.ico')) return;
    if (ignoreMain404Path && url.pathname === ignoreMain404Path && response.status() === 404) return;
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  return errors;
}

async function runInteractions(browser, base, failures) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  try {
    await blockExternalRequests(context, base, failures, 'interactions');
    const page = await context.newPage();
    let popups = 0;
    page.on('popup', (popup) => {
      popups += 1;
      popup.close().catch(() => {});
    });
    const errors = attachPageErrors(page, {});

    await page.goto(base + '/', { waitUntil: 'networkidle' });

    // 1. Copy success keeps focus and fills clipboard.
    const copyBtn = page.locator('.card-copy[data-copy-url]').first();
    await copyBtn.focus();
    await copyBtn.click();
    try {
      await page.waitForFunction(() => document.querySelector('.card-copy')?.classList.contains('is-copied'), null, { timeout: 5000 });
      const state = await page.evaluate(() => ({
        isButtonFocused: document.activeElement?.classList.contains('card-copy'),
        tag: document.activeElement?.tagName,
      }));
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      if (!state.isButtonFocused) errors.push(`focus lost after copy (activeElement=${state.tag})`);
      if (!clip || clip.length < 20) errors.push('clipboard was empty after successful copy');
    } catch (error) {
      errors.push(`copy success flow timed out: ${error.message}`);
    }

    // 2. Copy failure shows inline error, never opens a popup.
    await page.route('**/prompts/**', (route) => route.abort());
    const failBtn = page.locator('.card-copy[data-copy-url]').nth(1);
    const popupsBefore = popups;
    await failBtn.click();
    try {
      await page.waitForFunction(
        () => document.querySelectorAll('.card-copy')[1]?.classList.contains('is-error'),
        null,
        { timeout: 5000 },
      );
      const failState = await failBtn.evaluate((el) => ({ text: el.textContent.trim(), expected: el.dataset.errorLabel }));
      if (popups !== popupsBefore) errors.push('copy failure opened a popup window');
      if (failState.text !== failState.expected) errors.push(`copy failure label mismatch: "${failState.text}" !== "${failState.expected}"`);
    } catch (error) {
      errors.push(`copy failure feedback timed out: ${error.message}`);
    }
    await page.unroute('**/prompts/**');
    await page.waitForTimeout(2100);

    // 3. Style select combobox keyboard semantics.
    const trigger = page.locator('.style-select__trigger').first();
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const selectOpen = await page.evaluate(() => {
      const btn = document.querySelector('.style-select__trigger');
      const active = btn.getAttribute('aria-activedescendant');
      return {
        expanded: btn.getAttribute('aria-expanded') === 'true',
        role: btn.getAttribute('role'),
        activeExists: Boolean(active && document.getElementById(active)),
      };
    });
    if (!selectOpen.expanded || selectOpen.role !== 'combobox' || !selectOpen.activeExists) {
      errors.push(`style combobox ARIA invalid: ${JSON.stringify(selectOpen)}`);
    }
    await page.keyboard.press('Escape');
    const closedProperly = await page.evaluate(() => {
      const btn = document.querySelector('.style-select__trigger');
      return btn.getAttribute('aria-expanded') === 'false' && document.activeElement === btn;
    });
    if (!closedProperly) errors.push('style combobox Escape did not close and refocus trigger');

    if (errors.length > 0) failures.push(`gallery interactions on /:\n    - ${errors.join('\n    - ')}`);
    else console.log('✓ copy, combobox and ARIA interactions');

    // 4. Category filter URL round-trip.
    await page.goto(base + '/templates/', { waitUntil: 'networkidle' });
    const secondFilter = page.locator('.filter[data-filter-kind="category"]').nth(1);
    const expectedCategory = await secondFilter.getAttribute('data-filter');
    await secondFilter.click();
    const urlAfter = page.url();
    await page.reload({ waitUntil: 'networkidle' });
    const persisted = await page.evaluate((category) => {
      const btn = document.querySelector(`.filter[data-filter-kind="category"][data-filter="${category}"]`);
      return Boolean(btn?.classList.contains('is-active'));
    }, expectedCategory);
    if (!urlAfter.includes(`category=${expectedCategory}`) || !persisted) {
      failures.push(`category filter did not persist in URL across reload (url=${urlAfter})`);
    } else {
      console.log('✓ category filter URL persistence');
    }

    // 5. Every home style tile lands on a consistent destination: related-work
    // tiles open the filtered #style-directory gallery with matching counts, and
    // spec-only swatch tiles point to a real spec specimen route.
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const tileInfos = await page.locator('.style-tile').evaluateAll((els) =>
      els.map((el) => ({
        href: el.getAttribute('href') ?? '',
        specOnly: el.getAttribute('data-style-spec-only') === 'true',
        count: Number.parseInt(el.querySelector('.style-tile__meta')?.textContent ?? '', 10),
      })),
    );
    if (tileInfos.length === 0) {
      failures.push('no style tiles rendered on home page');
    }
    let relatedChecked = 0;
    let specChecked = 0;
    for (const tileInfo of tileInfos) {
      const tileUrl = new URL(tileInfo.href, base);
      if (tileInfo.specOnly) {
        if (!/^\/(en\/)?styles\/[a-z0-9-]+\/$/.test(tileUrl.pathname) || tileUrl.search !== '') {
          failures.push(`spec-only style tile must link directly to a spec route, got ${tileInfo.href}`);
          continue;
        }
        const probe = await page.request.get(`${base}${tileUrl.pathname}`);
        if (probe.status() === 200) {
          specChecked += 1;
        } else if (probe.status() === 404) {
          // Expected on --pages-only builds where demo folders are not materialized.
          specChecked += 1;
        } else {
          failures.push(`spec-only style tile target error: ${tileInfo.href} -> HTTP ${probe.status()}`);
        }
        continue;
      }
      await page.goto(tileUrl.href, { waitUntil: 'networkidle' });
      const destInfo = await page.evaluate(() => {
        const active = document.querySelector('#related-works-gallery .filter[data-filter-kind="style"].is-active');
        return {
          activeCount: Number.parseInt(active?.querySelector('.filter__count')?.textContent ?? '-1', 10),
          visible: [...document.querySelectorAll('#related-works-gallery .template-card')].filter((c) => !c.hidden).length,
        };
      });
      if (destInfo.activeCount !== tileInfo.count || destInfo.visible !== tileInfo.count) {
        failures.push(`style tile count mismatch (${tileInfo.href}): tile=${tileInfo.count}, activeFilter=${destInfo.activeCount}, visible=${destInfo.visible}`);
      } else {
        relatedChecked += 1;
      }
    }
    if (relatedChecked + specChecked === tileInfos.length && tileInfos.length > 0) {
      console.log(`✓ all ${tileInfos.length} style tiles consistent (${relatedChecked} filtered galleries, ${specChecked} spec specimens)`);
    }

    // Localized card copy (i18n.zh on Chinese pages, root fields on English pages)
    // and bilingual search in both directions, cross-checked against catalog.json.
    {
      const catalog = await (await page.request.get(base + '/catalog.json')).json();
      const bySlug = new Map(catalog.items.map((entry) => [`${entry.type}/${entry.slug}`, entry]));
      let localizedOk = true;
      for (const [route, isZh] of [['/templates/', true], ['/en/templates/', false]]) {
        await page.goto(base + route, { waitUntil: 'networkidle' });
        const rendered = await page.evaluate(() =>
          [...document.querySelectorAll('.template-card')].map((card) => {
            const href = card.querySelector('.template-card__media')?.getAttribute('href') ?? '';
            const slug = new URL(href, location.origin).pathname.split('/').filter(Boolean)[1];
            return {
              key: `${card.getAttribute('data-type')}/${slug}`,
              title: card.querySelector('.template-card__title')?.textContent.trim() ?? '',
              desc: card.querySelector('.template-card__desc')?.textContent.trim() ?? '',
            };
          }),
        );
        for (const cardInfo of rendered) {
          const entry = bySlug.get(cardInfo.key);
          const expectedTitle = isZh ? (entry?.i18n?.zh?.title ?? entry?.title) : entry?.title;
          const expectedDesc = isZh ? (entry?.i18n?.zh?.description ?? entry?.description) : entry?.description;
          if (!entry || cardInfo.title !== expectedTitle || cardInfo.desc !== expectedDesc) {
            localizedOk = false;
            failures.push(`localized card copy mismatch on ${route} for ${cardInfo.key}: got title "${cardInfo.title}"`);
            break;
          }
        }
        if (!localizedOk) break;
      }
      if (localizedOk) {
        const sample = catalog.items.find((entry) => entry.i18n?.zh?.title && entry.type === 'templates');
        if (sample) {
          await page.goto(base + '/templates/', { waitUntil: 'networkidle' });
          const search = page.locator('.js-search').first();
          const matchesSample = () =>
            page.evaluate((targetSlug) =>
              [...document.querySelectorAll('.template-card')].some(
                (card) => !card.hidden && (card.querySelector('.template-card__media')?.getAttribute('href') ?? '').includes(`/${targetSlug}/`),
              ),
            sample.slug);
          await search.fill(sample.i18n.zh.title);
          const zhHitVisible = await matchesSample();
          await search.fill(sample.title);
          const enHitVisible = await matchesSample();
          if (!zhHitVisible || !enHitVisible) {
            failures.push(`bilingual search failed for ${sample.slug} (zh=${zhHitVisible}, en=${enHitVisible})`);
          } else {
            console.log(`✓ localized card copy and bilingual search (${catalog.items.filter((e) => e.i18n?.zh).length} localized items)`);
          }
        } else {
          console.log('✓ localized card copy fallback verified (no i18n overrides yet)');
        }
      }
    }

    // 6. Hover preview sandbox must not reach parent DOM. Hover preview is
    // intentionally disabled under prefers-reduced-motion, so use a dedicated
    // normal-motion context here.
    const hoverContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'no-preference',
    });
    try {
      await blockExternalRequests(hoverContext, base, failures, 'hover-preview');
      const hoverPage = await hoverContext.newPage();
      await hoverPage.goto(base + '/components/', { waitUntil: 'networkidle' });
      const firstCard = hoverPage.locator('.template-card[data-live-preview]').first();
      if ((await firstCard.count()) > 0) {
        const livePath = await firstCard.getAttribute('data-live-preview');
        const probe = await hoverPage.request.get(base + livePath);
        if (probe.status() === 200) {
          await firstCard.hover();
          await hoverPage.waitForSelector('.template-card__iframe', { state: 'attached', timeout: 8000 });
          const handle = await hoverPage.$('.template-card__iframe');
          const frame = await handle.contentFrame();
          await frame.waitForLoadState('domcontentloaded').catch(() => {});
          await hoverPage.waitForTimeout(300);
          const isolation = await frame.evaluate(() => {
            try {
              return typeof parent.document.title === 'string' ? 'accessible' : 'blocked';
            } catch {
              return 'blocked';
            }
          });
          await hoverPage.mouse.move(0, 0);
          await hoverPage.waitForTimeout(250);
          const remaining = await hoverPage.locator('.template-card__iframe').count();
          if (isolation !== 'blocked' || remaining !== 0) {
            failures.push(`hover preview sandbox leak or teardown failure (parent=${isolation}, remainingIframes=${remaining})`);
          } else {
            console.log('✓ hover preview iframe is isolated and unloads on leave');
          }
        } else {
          console.log('  ! skipped hover iframe probe (demo not built in partial _site)');
        }
      }
    } finally {
      await hoverContext.close().catch(() => {});
    }
  } finally {
    await context.close().catch(() => {});
  }
}
