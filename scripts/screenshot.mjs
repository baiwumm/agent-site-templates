#!/usr/bin/env node

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  isSafeRelativePath,
  listTemplateDirs,
  MAX_PREVIEW_BYTES,
  OUTPUT_DIR,
  PREFERRED_PREVIEW_BYTES,
  PREVIEW_HEIGHT,
  PREVIEW_WIDTH,
  REPO_ROOT,
  SLUG_RE,
  TEMPLATES_DIR,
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
  const slugs = options.all ? listTemplateDirs() : [options.slug];

  if (slugs.length === 0) {
    console.log('No templates to capture.');
    return;
  }

  const targets = [];
  const failures = [];

  for (const slug of slugs) {
    try {
      targets.push(prepareTarget(slug));
    } catch (error) {
      if (!options.all) throw error;
      failures.push(`${slug}: ${error.message}`);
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
          await captureTemplate(browser, port, target, options.wait);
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

function prepareTarget(slug) {
  const templateDir = path.join(TEMPLATES_DIR, slug);
  const metaPath = path.join(templateDir, 'meta.json');

  if (!existsSync(metaPath)) {
    throw new Error(`templates/${slug} does not exist (meta.json not found)`);
  }

  let meta;

  try {
    meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  } catch (error) {
    throw new Error(`templates/${slug}/meta.json is not valid JSON: ${error.message}`);
  }

  if (!meta || typeof meta !== 'object' || typeof meta.preview !== 'string' || !isSafeRelativePath(meta.preview)) {
    throw new Error(`templates/${slug}/meta.json has an unsafe or missing "preview" path`);
  }

  const previewPath = path.join(templateDir, meta.preview);
  const extension = path.extname(meta.preview).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    throw new Error(
      `the screenshot tool writes .webp, .png, .jpg or .jpeg, but meta.preview is "${meta.preview}"; point meta.preview at preview.webp`,
    );
  }

  const demoEntry = path.join(OUTPUT_DIR, slug, 'index.html');

  if (!existsSync(demoEntry)) {
    throw new Error(
      `_site/${slug}/index.html not found; run "npm run build -- --slug ${slug}" first`,
    );
  }

  return { slug, previewPath, extension };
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
    const pageErrors = [];
    const failedResources = [];

    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (response.status() >= 400 && !url.pathname.endsWith('/favicon.ico')) {
        failedResources.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on('requestfailed', (request) => {
      const reason = request.failure()?.errorText;
      failedResources.push(`failed ${request.url()}${reason ? ` (${reason})` : ''}`);
    });

    const url = `http://${HOST}:${port}/${target.slug}/`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));

    if (waitMs > 0) await page.waitForTimeout(waitMs);

    if (pageErrors.length > 0) {
      throw new Error(`the demo threw while rendering:\n  - ${pageErrors.join('\n  - ')}`);
    }

    if (failedResources.length > 0) {
      throw new Error(`the demo requested resources that failed:\n  - ${failedResources.join('\n  - ')}`);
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
  const options = { slug: null, all: false, wait: 400 };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--slug' && argv[index + 1]) {
      options.slug = argv[index + 1];
      index += 1;
    } else if (argument.startsWith('--slug=')) {
      options.slug = argument.slice('--slug='.length);
    } else if (argument === '--all') {
      options.all = true;
    } else if (argument === '--wait' && argv[index + 1]) {
      options.wait = Number(argv[index + 1]);
      index += 1;
    } else if (argument === '--help' || argument === '-h') {
      console.log('Usage: npm run screenshot -- --slug <template-slug> [--wait <ms>]');
      console.log('       npm run screenshot -- --all [--wait <ms>]');
      process.exit(0);
    } else {
      throw new Error(
        `unknown argument "${argument}"; usage: npm run screenshot -- --slug <template-slug> | --all [--wait <ms>]`,
      );
    }
  }

  if (options.all && options.slug) {
    throw new Error('pass either --slug <template-slug> or --all, not both');
  }

  if (!options.all && (!options.slug || !SLUG_RE.test(options.slug))) {
    throw new Error('pass the template slug: npm run screenshot -- --slug <template-slug> (or --all)');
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