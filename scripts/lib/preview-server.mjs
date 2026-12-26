import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

export const MIME_TYPES = Object.freeze({
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
});

/**
 * Serves a built site directory the way EdgeOne Makers serves it with the emitted
 * edgeone.json: directories without a trailing slash redirect to the slash form, every
 * response carries ACAO:*, missing files fall back to the site's 404.html, and paths never
 * escape rootDir.
 */
export function createPreviewServer(rootDir, { host = '127.0.0.1' } = {}) {
  return createServer((request, response) => {
    try {
      const requestUrl = new URL(request.url ?? '/', `http://${host}`);
      const pathname = decodeURIComponent(requestUrl.pathname);

      if (pathname.includes('\0')) {
        sendText(response, 400, 'Bad request');
        return;
      }

      const filePath = path.resolve(rootDir, `.${pathname}`);

      if (!isWithin(rootDir, filePath)) {
        sendText(response, 403, 'Forbidden');
        return;
      }

      let target = filePath;
      const targetStat = statOrNull(target);

      // edgeone.json redirects /<dir> to /<dir>/; mirror it so relative asset paths
      // resolve the same way locally as they do in production.
      if (targetStat?.isDirectory() && !requestUrl.pathname.endsWith('/')) {
        response.writeHead(301, {
          Location: `${requestUrl.pathname}/${requestUrl.search}`,
          'Access-Control-Allow-Origin': '*',
        });
        response.end();
        return;
      }

      if (targetStat?.isDirectory()) {
        target = path.join(target, 'index.html');
      }

      const finalStat = statOrNull(target);

      if (!finalStat?.isFile()) {
        const notFound = path.join(rootDir, '404.html');

        if (existsSync(notFound)) {
          response.writeHead(404, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Access-Control-Allow-Origin': '*',
          });
          createReadStream(notFound).pipe(response);
          return;
        }

        sendText(response, 404, 'Not found');
        return;
      }

      const extension = path.extname(target).toLowerCase();
      response.writeHead(200, {
        'Content-Type': MIME_TYPES[extension] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
        // edgeone.json sets ACAO:* on every response; sandboxed iframes (opaque origin)
        // rely on it to load Vite ES modules and crossorigin stylesheets via CORS.
        'Access-Control-Allow-Origin': '*',
      });
      createReadStream(target).pipe(response);
    } catch (error) {
      sendText(response, 500, `Server error: ${error.message}`);
    }
  });
}

/** Starts the server and resolves with the port it actually bound (port 0 picks a free one). */
export function listen(server, { port = 0, host = '127.0.0.1' } = {}) {
  return new Promise((resolve, reject) => {
    const onError = (error) => reject(error);

    server.once('error', onError);
    server.listen(port, host, () => {
      server.off('error', onError);
      const address = server.address();
      resolve(typeof address === 'object' && address ? address.port : port);
    });
  });
}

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