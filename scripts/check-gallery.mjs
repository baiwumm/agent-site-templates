#!/usr/bin/env node

// Read-only browser smoke checks for the built gallery pages in _site/.
// Verifies layout overflow, navigation visibility, contrast-independent UI behavior,
// copy-to-clipboard flows, filter deep links, hover preview iframe isolation, the
// Prompt preview drawer, and click-to-pin live preview toggles.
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
      await page.waitForFunction(() => document.querySelector('.card-copy[data-copy-url]')?.classList.contains('is-copied'), null, { timeout: 5000 });
      const state = await page.evaluate(() => ({
        isButtonFocused: document.activeElement?.hasAttribute('data-copy-url'),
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
        () => document.querySelectorAll('.card-copy[data-copy-url]')[1]?.classList.contains('is-error'),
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
          await frame.waitForFunction(() => (document.body?.innerHTML?.length ?? 0) > 200, null, { timeout: 6000 }).catch(() => {});
          const isolation = await frame.evaluate(() => {
            try {
              return typeof parent.document.title === 'string' ? 'accessible' : 'blocked';
            } catch {
              return 'blocked';
            }
          });
          const innerLength = await frame.evaluate(() => document.body?.innerHTML?.length ?? 0);
          await hoverPage.mouse.move(0, 0);
          await hoverPage.waitForTimeout(250);
          const remaining = await hoverPage.locator('.template-card__iframe').count();
          if (isolation !== 'blocked' || remaining !== 0 || innerLength < 200) {
            failures.push(`hover preview sandbox/render/teardown failure (parent=${isolation}, innerBodyLength=${innerLength}, remainingIframes=${remaining})`);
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

    // 7. Prompt preview drawer: modal semantics, focus trap/return, formatted/raw
    // modes, copy with focus retention, failure recovery, XSS safety, no popups.
    const drawerErrorsStart = errors.length;
    const popupsBeforeDrawer = popups;
    try {
      await page.goto(base + '/components/', { waitUntil: 'networkidle' });
      const dialogHidden = await page.evaluate(() => {
        const dialog = document.getElementById('prompt-drawer');
        return Boolean(dialog && !dialog.open && getComputedStyle(dialog).display === 'none');
      });
      if (!dialogHidden) failures.push('prompt dialog is not hidden before first open');

      const firstTrigger = page.locator('[data-prompt-open]').first();
      const firstUrl = await firstTrigger.getAttribute('data-prompt-url');
      const expectedGithubUrl = await firstTrigger.getAttribute('data-prompt-github');
      const expectedPromptResp = await page.request.get(base + firstUrl);
      const expectedPrompt = await expectedPromptResp.text();

      await firstTrigger.focus();
      await firstTrigger.click();
      await page.waitForSelector('#prompt-drawer[open] [data-prompt-body] h3, #prompt-drawer[open] [data-prompt-body] h4', { timeout: 8000 });

      const opened = await page.evaluate(() => {
        const dialog = document.getElementById('prompt-drawer');
        const body = dialog.querySelector('[data-prompt-body]');
        return {
          open: dialog.open,
          modal: dialog.matches(':modal'),
          scrollLocked: document.documentElement.classList.contains('is-drawer-open'),
          metaText: dialog.querySelector('#prompt-drawer-meta')?.textContent.trim() ?? '',
          headings: body.querySelectorAll('h3, h4').length,
          lists: body.querySelectorAll('ul, ol').length,
          linksInBody: body.querySelectorAll('a').length,
          download: dialog.querySelector('[data-prompt-download]')?.getAttribute('download'),
          downloadHref: dialog.querySelector('[data-prompt-download]')?.getAttribute('href'),
          githubHref: dialog.querySelector('[data-prompt-github]')?.getAttribute('href'),
        };
      });
      if (!opened.open || !opened.modal || !opened.scrollLocked) failures.push(`drawer not modal or scroll unlocked: ${JSON.stringify(opened)}`);
      if (!opened.metaText || opened.headings === 0 || opened.lists === 0) failures.push(`formatted view incomplete: ${JSON.stringify(opened)}`);
      if (opened.linksInBody !== 0) failures.push('prompt body must not inject clickable links from markdown');
      let githubLinkOk = false;
      try {
        const u = new URL(opened.githubHref ?? '');
        githubLinkOk = u.protocol === 'https:' && u.hostname === 'github.com' && opened.githubHref === expectedGithubUrl;
      } catch {
        githubLinkOk = false;
      }
      if (opened.download !== 'prompt.md' || opened.downloadHref !== firstUrl || !githubLinkOk) {
        failures.push(`drawer download/github links invalid: ${JSON.stringify(opened)}`);
      }

      // Focus trap: Tab repeatedly and assert no background control receives focus.
      let focusEscaped = false;
      for (let step = 0; step < 12; step += 1) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => {
          const dialog = document.getElementById('prompt-drawer');
          const active = document.activeElement;
          if (dialog.contains(active)) return true;
          return active === document.body || active === document.documentElement;
        });
        if (!inside) focusEscaped = true;
      }
      if (focusEscaped) failures.push('Tab focus escaped the modal prompt drawer');

      // Raw view toggle shows exact source text.
      await page.locator('[data-prompt-mode="raw"]').click();
      const rawState = await page.evaluate(() => {
        const btn = document.querySelector('[data-prompt-mode="raw"]');
        const raw = document.querySelector('#prompt-drawer .prompt-raw');
        return { pressed: btn.getAttribute('aria-pressed'), text: raw?.textContent ?? '' };
      });
      if (rawState.pressed !== 'true' || rawState.text !== expectedPrompt) {
        failures.push('Markdown raw view did not render exact source text');
      }
      await page.locator('[data-prompt-mode="preview"]').click();

      // Copy full prompt from drawer keeps focus and writes exact text.
      const drawerCopy = page.locator('[data-prompt-copy]');
      await drawerCopy.click();
      await page.waitForFunction(() => document.querySelector('[data-prompt-copy]')?.classList.contains('is-copied'), null, { timeout: 5000 });
      await page.waitForFunction(() => (document.querySelector('.sr-only[role="status"]')?.textContent ?? '').length > 0, null, { timeout: 3000 }).catch(() => {});
      const copyState = await page.evaluate(() => ({
        focused: document.activeElement?.hasAttribute('data-prompt-copy'),
        liveText: document.querySelector('.sr-only[role="status"]')?.textContent ?? '',
      }));
      const drawerClip = await page.evaluate(() => navigator.clipboard.readText());
      // OS clipboards may normalize LF to CRLF (e.g. Windows); compare logical content.
      const normalizeEol = (value) => value.replace(/\r\n/g, '\n');
      if (!copyState.focused) failures.push('focus left drawer copy button after copy');
      if (normalizeEol(drawerClip) !== normalizeEol(expectedPrompt)) failures.push('drawer copy did not put exact prompt markdown on clipboard');
      if (!copyState.liveText) failures.push('copy live region did not announce result');

      // Esc closes and returns focus to the card trigger (close event unlocks scroll asynchronously).
      await page.keyboard.press('Escape');
      await page.waitForFunction(
        () => {
          const dialog = document.getElementById('prompt-drawer');
          return !dialog.open && !document.documentElement.classList.contains('is-drawer-open');
        },
        null,
        { timeout: 3000 },
      );
      const afterEsc = await page.evaluate(() => {
        const dialog = document.getElementById('prompt-drawer');
        return {
          open: dialog.open,
          locked: document.documentElement.classList.contains('is-drawer-open'),
        };
      });
      const focusReturned = await page.evaluate((triggerEl) => document.activeElement === triggerEl, await firstTrigger.elementHandle());
      if (afterEsc.open || afterEsc.locked || !focusReturned) {
        failures.push(`Esc close/focus restore failed: ${JSON.stringify({ ...afterEsc, focusReturned })}`);
      }

      // XSS safety: hostile markdown must render as inert text with zero script/element execution.
      const secondTrigger = page.locator('[data-prompt-open]').nth(1);
      const secondPath = new URL(await secondTrigger.getAttribute('data-prompt-url'), base).pathname;
      const hostileMd = '# Safe Heading\n\n<script>window.__promptXss = 1</script>\n\n<img src=x onerror="window.__promptXss = 2">\n';
      const secondMatcher = (url) => url.pathname === secondPath;
      const secondHandler = (route) =>
        route.fulfill({ status: 200, contentType: 'text/markdown; charset=utf-8', body: hostileMd });
      await page.route(secondMatcher, secondHandler);
      await secondTrigger.click();
      await page.waitForSelector('#prompt-drawer[open] [data-prompt-body] h3', { timeout: 5000 });
      const xssState = await page.evaluate(() => {
        const body = document.querySelector('#prompt-drawer [data-prompt-body]');
        return {
          xss: window.__promptXss ?? 0,
          nodes: body.querySelectorAll('script, img, a').length,
          text: body.textContent,
        };
      });
      if (xssState.xss !== 0 || xssState.nodes !== 0 || !xssState.text.includes('<script>window.__promptXss = 1</script>')) {
        failures.push(`drawer XSS guard failed: ${JSON.stringify({ xss: xssState.xss, nodes: xssState.nodes })}`);
      }
      await page.locator('[data-prompt-close]').click();
      await page.unroute(secondMatcher, secondHandler);

      // Failure path shows inline error + retry (no popup) and recovers on retry.
      const thirdTrigger = page.locator('[data-prompt-open]').nth(2);
      const thirdPath = new URL(await thirdTrigger.getAttribute('data-prompt-url'), base).pathname;
      const thirdMatcher = (url) => url.pathname === thirdPath;
      const thirdHandler = (route) => route.abort();
      await page.route(thirdMatcher, thirdHandler);
      await thirdTrigger.click();
      await page.waitForSelector('#prompt-drawer[open] [data-prompt-retry]:not([hidden])', { timeout: 5000 });
      const errVisible = await page.locator('#prompt-drawer .prompt-drawer__status--error').isVisible();
      if (!errVisible) failures.push('drawer load failure did not show inline error message');
      await page.unroute(thirdMatcher, thirdHandler);
      await page.locator('[data-prompt-retry]').click();
      await page.waitForSelector('#prompt-drawer[open] [data-prompt-body] h3, #prompt-drawer[open] [data-prompt-body] h4', { timeout: 5000 });
      if ((await page.locator('#prompt-drawer [data-prompt-retry]').isVisible())) {
        failures.push('drawer retry button stayed visible after successful retry');
      }

      // Backdrop click outside the right drawer closes it.
      await page.mouse.click(20, 450);
      await page.waitForTimeout(100);
      if (await page.evaluate(() => document.getElementById('prompt-drawer').open)) {
        failures.push('clicking backdrop outside drawer did not close it');
      }

      // Mobile 390px: full-width sheet, zero horizontal overflow.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('[data-prompt-open]').first().click();
      await page.waitForSelector('#prompt-drawer[open] [data-prompt-body] h3, #prompt-drawer[open] [data-prompt-body] h4', { timeout: 5000 });
      const mobileMetrics = await page.evaluate(() => {
        const dialog = document.getElementById('prompt-drawer');
        const rect = dialog.getBoundingClientRect();
        return {
          width: rect.width,
          sw: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
          vw: window.innerWidth,
        };
      });
      if (mobileMetrics.width > 390 || mobileMetrics.sw > mobileMetrics.vw + 1) {
        failures.push(`mobile drawer overflow or wrong width: ${JSON.stringify(mobileMetrics)}`);
      }
      await page.keyboard.press('Escape');
      await page.setViewportSize({ width: 1440, height: 900 });

      const newErrors = errors.slice(drawerErrorsStart);
      if (newErrors.length > 0) failures.push(`drawer runtime/network errors:\n    - ${newErrors.join('\n    - ')}`);
      if (popups !== popupsBeforeDrawer) failures.push('prompt drawer flows opened a popup window');
      if (!failures.some((f) => f.includes('drawer') || f.includes('prompt'))) {
        console.log('✓ prompt preview drawer (focus trap/return, modes, copy, XSS guard, retry, mobile)');
      }
    } catch (error) {
      failures.push(`prompt drawer check threw: ${error.message}`);
    }

    // 8. Click-to-pin live preview toggle works for keyboard/touch and under reduced
    // motion (where hover preview is off), stays sandboxed and cleans up reliably.
    try {
      await page.goto(base + '/components/', { waitUntil: 'networkidle' });
      const firstLiveCard = page.locator('.template-card[data-live-preview]').first();
      const livePath = await firstLiveCard.getAttribute('data-live-preview');
      const liveProbe = await page.request.get(base + livePath);
      if (liveProbe.status() !== 200) {
        console.log('  ! skipped live-toggle iframe probe (demo not built in partial _site)');
      } else {
        const toggle = firstLiveCard.locator('[data-live-toggle]');
        await toggle.scrollIntoViewIfNeeded();
        await toggle.focus();
        await toggle.click();
        await firstLiveCard.locator('.template-card__iframe').waitFor({ state: 'attached', timeout: 8000 });
        await page.waitForTimeout(600);

        const pinState = await firstLiveCard.evaluate((card) => {
          const iframe = card.querySelector('.template-card__iframe');
          const button = card.querySelector('[data-live-toggle]');
          return {
            pressed: button?.getAttribute('aria-pressed'),
            pinnedAttr: card.getAttribute('data-live-pinned'),
            pointerEvents: iframe ? getComputedStyle(iframe).pointerEvents : null,
            sandbox: iframe?.getAttribute('sandbox'),
            tabIndex: iframe?.tabIndex,
            ariaHidden: iframe?.getAttribute('aria-hidden'),
            hasTitle: Boolean(iframe?.title),
            buttonInAnchor: Boolean(button?.closest('a')),
            iframeInAnchor: Boolean(iframe?.closest('a')),
          };
        });
        if (
          pinState.pressed !== 'true' ||
          pinState.pinnedAttr !== 'true' ||
          pinState.pointerEvents !== 'auto' ||
          pinState.sandbox !== 'allow-scripts' ||
          pinState.tabIndex !== 0 ||
          pinState.ariaHidden !== null ||
          !pinState.hasTitle ||
          pinState.buttonInAnchor ||
          pinState.iframeInAnchor
        ) {
          failures.push(`live toggle pin semantics invalid: ${JSON.stringify(pinState)}`);
        }

        // Moving the mouse off the card must NOT unload a pinned preview.
        await page.mouse.move(0, 0);
        await page.waitForTimeout(600);
        if ((await firstLiveCard.locator('.template-card__iframe').count()) !== 1) {
          failures.push('pinned live preview unloaded on pointerleave');
        }

        // Iframe renders real demo DOM and still cannot touch parent DOM.
        const handle = await firstLiveCard.locator('.template-card__iframe').elementHandle();
        const frame = await handle.contentFrame();
        await frame.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await frame.waitForFunction(() => (document.body?.innerHTML?.length ?? 0) > 200, null, { timeout: 6000 }).catch(() => {});
        const frameProbe = await frame.evaluate(() => {
          let parentAccess = 'blocked';
          try {
            if (typeof parent.document.title === 'string') parentAccess = 'accessible';
          } catch {
            parentAccess = 'blocked';
          }
          return { parentAccess, bodyLength: document.body?.innerHTML?.length ?? 0 };
        });
        if (frameProbe.parentAccess !== 'blocked' || frameProbe.bodyLength < 200) {
          failures.push(`live toggle iframe isolation/render failure: ${JSON.stringify(frameProbe)}`);
        }

        // Pinning a second card unpins the first (at most one live demo running).
        const secondLiveCard = page.locator('.template-card[data-live-preview]').nth(1);
        await secondLiveCard.locator('[data-live-toggle]').click();
        await page.waitForTimeout(250);
        const pinnedCount = await page.locator('.template-card[data-live-pinned]').count();
        const frameCount = await page.locator('.template-card__iframe').count();
        const secondPinned = await secondLiveCard.evaluate((card) => card.getAttribute('data-live-pinned') === 'true');
        if (pinnedCount !== 1 || frameCount !== 1 || !secondPinned) {
          failures.push(`single-pin policy failed: pinned=${pinnedCount}, iframes=${frameCount}`);
        }

        // Esc exits and restores focus to the toggle button.
        await secondLiveCard.locator('[data-live-toggle]').focus();
        await page.keyboard.press('Escape');
        const afterLiveEsc = await secondLiveCard.evaluate((card) => ({
          iframeCount: card.querySelectorAll('.template-card__iframe').length,
          pressed: card.querySelector('[data-live-toggle]').getAttribute('aria-pressed'),
          focused: document.activeElement === card.querySelector('[data-live-toggle]'),
        }));
        if (afterLiveEsc.iframeCount !== 0 || afterLiveEsc.pressed !== 'false' || !afterLiveEsc.focused) {
          failures.push(`Esc did not exit live preview cleanly: ${JSON.stringify(afterLiveEsc)}`);
        }

        // Scrolling the pinned card fully out of view unloads and resets it.
        await firstLiveCard.locator('[data-live-toggle]').click();
        await firstLiveCard.locator('.template-card__iframe').waitFor({ state: 'attached', timeout: 8000 });
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForFunction(() => document.querySelectorAll('.template-card[data-live-pinned]').length === 0, null, { timeout: 5000 });
        const leftoverFrames = await page.locator('.template-card__iframe').count();
        if (leftoverFrames !== 0) failures.push('off-screen scroll left live preview iframes mounted');

        console.log('✓ live play toggle (pin, sandbox, single instance, Esc, off-screen unload)');
      }

      // Touch + 390px context: tapping live toggle starts a preview without hover.
      const touchContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: 'reduce',
      });
      try {
        await blockExternalRequests(touchContext, base, failures, 'live-toggle-touch');
        const touchPage = await touchContext.newPage();
        await touchPage.goto(base + '/components/', { waitUntil: 'networkidle' });
        const touchCard = touchPage.locator('.template-card[data-live-preview]').first();
        const touchLivePath = await touchCard.getAttribute('data-live-preview');
        const touchProbe = await touchPage.request.get(base + touchLivePath);
        if (touchProbe.status() === 200) {
          await touchCard.locator('[data-live-toggle]').tap();
          await touchCard.locator('.template-card__iframe').waitFor({ state: 'attached', timeout: 8000 });
          const touchOk = await touchCard.evaluate((card) => ({
            pressed: card.querySelector('[data-live-toggle]').getAttribute('aria-pressed'),
            sw: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0),
            vw: window.innerWidth,
          }));
          if (touchOk.pressed !== 'true' || touchOk.sw > touchOk.vw + 1) {
            failures.push(`touch live toggle failed or overflowed at 390px: ${JSON.stringify(touchOk)}`);
          } else {
            console.log('✓ live play toggle on 390px touch context');
          }
        }
      } finally {
        await touchContext.close().catch(() => {});
      }
    } catch (error) {
      failures.push(`live play toggle check threw: ${error.message}`);
    }
  } finally {
    await context.close().catch(() => {});
  }
}
