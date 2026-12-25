#!/usr/bin/env node

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  isSafeRelativePath,
  listItemDirs,
  MAX_PREVIEW_BYTES,
  OUTPUT_DIR,
  PREFERRED_PREVIEW_BYTES,
  PREVIEW_HEIGHT,
  PREVIEW_WIDTH,
  REPO_ROOT,
  resolveItemTarget,
} from './lib/repo.mjs';
import { createPreviewServer, listen } from './lib/preview-server.mjs';

const SUPPORTED_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const WEBP_QUALITIES = [85, 75, 65, 55];
const HOST = '127.0.0.1';

main().catch((error) => {
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
});

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const items = options.all
    ? listItemDirs()
    : options.slugs.map((slugArg) => resolveItemTarget(slugArg));

  if (items.length === 0) {
    console.log(options.check ? 'No items to check.' : 'No items to capture.');
    return;
  }

  const targets = [];
  const failures = [];

  for (const item of items) {
    try {
      targets.push(prepareTarget(item, { checkOnly: options.check }));
    } catch (error) {
      if (!options.all) throw error;
      failures.push(`${item.id}: ${error.message}`);
    }
  }

  if (targets.length > 0) {
    let chromium;

    try {
      ({ chromium } = await import('playwright-core'));
    } catch {
      throw new Error('playwright-core is not installed; run "npm install" at the repository root');
    }

    const server = createPreviewServer(OUTPUT_DIR, { host: HOST });
    const port = await listen(server, { port: 0, host: HOST });
    let browser = null;

    try {
      browser = await launchBrowser(chromium);

      for (const target of targets) {
        try {
          if (options.check) {
            await checkTemplate(browser, port, target, options.wait);
          } else {
            await captureTemplate(browser, port, target, options.wait);
          }
        } catch (error) {
          if (!options.all) throw error;
          failures.push(`${target.slug}: ${error.message}`);
        }
      }
    } finally {
      if (browser) await browser.close().catch(() => {});
      await new Promise((resolve) => server.close(resolve));
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `${failures.length} template${failures.length === 1 ? '' : 's'} failed:\n  - ${failures.join('\n  - ')}`,
    );
  }
}

function prepareTarget({ type, slug, dir: itemDir }, { checkOnly = false } = {}) {
  const id = `${type}/${slug}`;
  const metaPath = path.join(itemDir, 'meta.json');

  if (!existsSync(metaPath)) {
    throw new Error(`collections/${id} does not exist (meta.json not found)`);
  }

  let meta;

  try {
    meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  } catch (error) {
    throw new Error(`collections/${id}/meta.json is not valid JSON: ${error.message}`);
  }

  const entryRel = meta.entry ?? 'index.html';
  const demoEntry = path.join(OUTPUT_DIR, type, slug, entryRel);

  if (!existsSync(demoEntry)) {
    throw new Error(
      `_site/${type}/${slug}/${entryRel} not found; run "npm run build -- --slug ${id}" first`,
    );
  }

  if (checkOnly) {
    return { type, slug, entryRel, checkOnly: true };
  }

  if (!meta || typeof meta !== 'object' || typeof meta.preview !== 'string' || !isSafeRelativePath(meta.preview)) {
    throw new Error(`collections/${id}/meta.json has an unsafe or missing "preview" path`);
  }

  const previewPath = path.join(itemDir, meta.preview);
  const extension = path.extname(meta.preview).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    throw new Error(
      `the screenshot tool writes .webp, .png, .jpg or .jpeg, but meta.preview is "${meta.preview}"; point meta.preview at preview.webp`,
    );
  }

  return { type, slug, entryRel, previewPath, extension };
}

// The widths every demo must render without horizontal overflow. 1440 matches the
// preview; 768 and 390 cover tablet and phone as required by the workflow docs.
const CHECK_WIDTHS = [1440, 768, 390];

/**
 * Loads the demo at one viewport width and collects everything the acceptance checklist
 * can detect automatically: uncaught page errors, console errors, failed resources, and
 * horizontal overflow. Returns the problems; the caller decides how to report them.
 */
async function visitAndCollect(page, url, width, waitMs) {
  await page.setViewportSize({ width, height: PREVIEW_HEIGHT });

  const problems = [];
  const pageErrors = [];
  const consoleErrors = [];
  const failedResources = [];

  const onPageError = (error) => pageErrors.push(error.message);
  const onConsole = (message) => {
    // "Failed to load resource" lines mirror network failures already caught by the
    // response/requestfailed handlers (with the favicon exemption); keeping them here
    // would double-report and break the favicon exception for pages without an icon.
    if (message.type() === 'error' && !/^Failed to load resource/.test(message.text())) {
      consoleErrors.push(message.text());
    }
  };
  const onResponse = (response) => {
    const resourceUrl = new URL(response.url());
    if (response.status() >= 400 && !resourceUrl.pathname.endsWith('/favicon.ico')) {
      failedResources.push(`${response.status()} ${response.url()}`);
    }
  };
  const onRequestFailed = (request) => {
    const reason = request.failure()?.errorText;
    failedResources.push(`failed ${request.url()}${reason ? ` (${reason})` : ''}`);
  };

  page.on('pageerror', onPageError);
  page.on('console', onConsole);
  page.on('response', onResponse);
  page.on('requestfailed', onRequestFailed);

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));

    if (waitMs > 0) await page.waitForTimeout(waitMs);

    if (pageErrors.length > 0) {
      problems.push(`page errors:\n    - ${pageErrors.join('\n    - ')}`);
    }

    if (consoleErrors.length > 0) {
      problems.push(`console errors:\n    - ${consoleErrors.join('\n    - ')}`);
    }

    if (failedResources.length > 0) {
      problems.push(`failed resources:\n    - ${failedResources.join('\n    - ')}`);
    }

    const layout = await page.evaluate(() => {
      const document = window.document;
      const scrollWidth = Math.max(
        document.documentElement.scrollWidth,
        document.body ? document.body.scrollWidth : 0,
      );
      return { scrollWidth, viewportWidth: window.innerWidth };
    });

    if (layout.scrollWidth > layout.viewportWidth + 1) {
      problems.push(
        `horizontal overflow at ${width}px (scroll width ${layout.scrollWidth} > viewport ${layout.viewportWidth})`,
      );
    }
  } finally {
    page.off('pageerror', onPageError);
    page.off('console', onConsole);
    page.off('response', onResponse);
    page.off('requestfailed', onRequestFailed);
  }

  return problems;
}

/**
 * --check: verify the built demo renders at 1440 / 768 / 390 without errors or
 * horizontal overflow. Writes nothing, so it also works before a preview exists.
 */
async function checkTemplate(browser, port, target, waitMs) {
  const context = await browser.newContext({
    viewport: { width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });

  try {
    const page = await context.newPage();
    const problems = [];

    const demoUrl = `http://${HOST}:${port}/${target.type}/${target.slug}/${target.entryRel}`;

    for (const width of CHECK_WIDTHS) {
      problems.push(...(await visitAndCollect(page, demoUrl, width, waitMs)));
    }

    if (problems.length > 0) {
      throw new Error(`render checks failed:\n  - ${problems.join('\n  - ')}`);
    }

    console.log(`✓ ${target.type}/${target.slug}: renders clean at ${CHECK_WIDTHS.join(' / ')} px`);
  } finally {
    await context.close().catch(() => {});
  }
}

async function captureTemplate(browser, port, target, waitMs) {
  const context = await browser.newContext({
    viewport: { width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });

  try {
    const page = await context.newPage();

    const demoUrl = `http://${HOST}:${port}/${target.type}/${target.slug}/${target.entryRel}`;
    const problems = await visitAndCollect(page, demoUrl, PREVIEW_WIDTH, waitMs);

    if (problems.length > 0) {
      throw new Error(`the demo failed its render checks:\n  - ${problems.join('\n  - ')}`);
    }

    const size = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }));

    if (size.width !== PREVIEW_WIDTH || size.height !== PREVIEW_HEIGHT) {
      throw new Error(
        `the browser viewport is ${size.width}×${size.height}, expected ${PREVIEW_WIDTH}×${PREVIEW_HEIGHT}`,
      );
    }

    const { buffer, note } = await capture(page, context, target.extension);

    if (buffer.length > MAX_PREVIEW_BYTES) {
      throw new Error(
        `the screenshot is ${formatBytes(buffer.length)}, above the ${formatBytes(MAX_PREVIEW_BYTES)} limit; switch meta.preview to .webp`,
      );
    }

    writeFileSync(target.previewPath, buffer);

    const relative = path.relative(REPO_ROOT, target.previewPath).split(path.sep).join('/');
    const warning = buffer.length > PREFERRED_PREVIEW_BYTES
      ? ' (above the 1 MB guideline)'
      : '';

    console.log(
      `Wrote ${relative}: ${PREVIEW_WIDTH}×${PREVIEW_HEIGHT}, ${formatBytes(buffer.length)}${warning}${note}`,
    );
  } finally {
    await context.close().catch(() => {});
  }
}

async function launchBrowser(chromium) {
  const channels = [...new Set([process.env.PREVIEW_BROWSER, 'chrome', 'msedge'].filter(Boolean))];
  const failures = [];

  for (const channel of channels) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (error) {
      failures.push(`${channel}: ${String(error.message).split('\n')[0]}`);
    }
  }

  throw new Error(
    [
      'could not launch Chrome or Edge. Install one, set PREVIEW_BROWSER=chrome|msedge, or install Playwright\'s browser.',
      ...failures.map((line) => `  ${line}`),
    ].join('\n'),
  );
}

async function capture(page, context, extension) {
  if (extension === '.png') {
    return { buffer: await page.screenshot({ type: 'png' }), note: '' };
  }

  if (extension === '.jpg' || extension === '.jpeg') {
    return { buffer: await page.screenshot({ type: 'jpeg', quality: 88 }), note: '' };
  }

  // Playwright only encodes PNG and JPEG itself; WebP comes straight from the Chromium
  // DevTools Protocol, which lets the script shrink the file without extra dependencies.
  const client = await context.newCDPSession(page);

  for (const quality of WEBP_QUALITIES) {
    const { data } = await client.send('Page.captureScreenshot', { format: 'webp', quality });
    const buffer = Buffer.from(data, 'base64');

    if (buffer.length <= PREFERRED_PREVIEW_BYTES || quality === WEBP_QUALITIES.at(-1)) {
      return { buffer, note: quality === WEBP_QUALITIES[0] ? '' : ` (webp quality ${quality})` };
    }
  }

  throw new Error('could not encode the screenshot as WebP');
}

function parseArgs(argv) {
  const options = { slugs: [], all: false, check: false, wait: 400 };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--slug' && argv[index + 1]) {
      options.slugs.push(argv[index + 1]);
      index += 1;
    } else if (argument.startsWith('--slug=')) {
      options.slugs.push(argument.slice('--slug='.length));
    } else if (argument === '--all') {
      options.all = true;
    } else if (argument === '--check') {
      options.check = true;
    } else if (argument === '--wait' && argv[index + 1]) {
      options.wait = Number(argv[index + 1]);
      index += 1;
    } else if (argument === '--help' || argument === '-h') {
      console.log('Usage: npm run screenshot -- --slug <type/slug-or-slug> [--check] [--wait <ms>]');
      console.log('       npm run screenshot -- --all [--check] [--wait <ms>]');
      console.log();
      console.log('  --check  verify the demo renders at 1440 / 768 / 390 px without errors,');
      console.log('           failed resources, or horizontal overflow; writes no files');
      process.exit(0);
    } else {
      throw new Error(
        `unknown argument "${argument}"; usage: npm run screenshot -- --slug <type/slug> | --all [--check] [--wait <ms>]`,
      );
    }
  }

  if (options.all && options.slugs.length > 0) {
    throw new Error('pass either --slug <type/slug> or --all, not both');
  }

  if (!options.all && options.slugs.length === 0) {
    throw new Error('pass the item target: npm run screenshot -- --slug <type/slug> (or --all)');
  }

  if (!Number.isFinite(options.wait) || options.wait < 0) {
    throw new Error('--wait must be a number of milliseconds, zero or more');
  }

  return options;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
