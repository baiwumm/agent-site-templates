#!/usr/bin/env node

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

import { OUTPUT_DIR, REPO_ROOT } from './lib/repo.mjs';

const host = '127.0.0.1';
const port = Number.parseInt(process.env.PORT ?? '', 10) || 4173;

if (!existsSync(path.join(OUTPUT_DIR, 'index.html'))) {
  console.error('_site/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const mimeTypes = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = createServer((request, response) => {
  try {
    const requestUrl = new URL(request.url ?? '/', `http://${host}:${port}`);
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (pathname.includes('\0')) {
      sendText(response, 400, 'Bad request');
      return;
    }

    const filePath = path.resolve(OUTPUT_DIR, `.${pathname}`);

    if (!isWithin(OUTPUT_DIR, filePath)) {
      sendText(response, 403, 'Forbidden');
      return;
    }

    let target = filePath;
    const targetStat = statOrNull(target);

    if (targetStat?.isDirectory()) {
      target = path.join(target, 'index.html');
    }

    const finalStat = statOrNull(target);

    if (!finalStat?.isFile()) {
      const notFound = path.join(OUTPUT_DIR, '404.html');

      if (existsSync(notFound)) {
        response.writeHead(404, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        createReadStream(notFound).pipe(response);
        return;
      }

      sendText(response, 404, 'Not found');
      return;
    }

    const extension = path.extname(target).toLowerCase();
    response.writeHead(200, {
      'Content-Type': mimeTypes[extension] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    createReadStream(target).pipe(response);
  } catch (error) {
    sendText(response, 500, `Server error: ${error.message}`);
  }
});

server.listen(port, host, () => {
  console.log(`Previewing ${path.relative(REPO_ROOT, OUTPUT_DIR)} → http://${host}:${port}`);
});

function isWithin(root, target) {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function statOrNull(filePath) {
  try {
    return statSync(filePath);
  } catch {
    return null;
  }
}

function sendText(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}
