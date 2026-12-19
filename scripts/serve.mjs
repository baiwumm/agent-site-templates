#!/usr/bin/env node

import { existsSync } from 'node:fs';
import path from 'node:path';

import { OUTPUT_DIR, REPO_ROOT } from './lib/repo.mjs';
import { createPreviewServer, listen } from './lib/preview-server.mjs';

const host = '127.0.0.1';
const port = Number.parseInt(process.env.PORT ?? '', 10) || 4173;

if (!existsSync(path.join(OUTPUT_DIR, 'index.html'))) {
  console.error('_site/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const server = createPreviewServer(OUTPUT_DIR, { host });
const actualPort = await listen(server, { port, host });

console.log(`Previewing ${path.relative(REPO_ROOT, OUTPUT_DIR)} → http://${host}:${actualPort}`);