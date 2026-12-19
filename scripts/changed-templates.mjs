#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { listTemplateDirs } from './lib/repo.mjs';

// A change to any of these can alter every built demo, so the whole gallery is rebuilt.
const SHARED_BUILD_PREFIXES = ['scripts/', 'site/', 'schema/', '.github/workflows/'];
const SHARED_BUILD_FILES = new Set(['package.json', 'package-lock.json']);

/**
 * Decides what CI has to build for a list of changed paths. Returns `{ mode: 'all' }`
 * for shared changes, otherwise `{ mode: 'changed', slugs }` for the affected templates
 * that still exist (a deleted template folder has nothing left to build).
 */
export function classifyChanges(paths, { existingSlugs }) {
  const slugs = new Set();

  for (const raw of paths) {
    const file = String(raw).replaceAll('\\', '/').trim();
    if (!file) continue;

    if (SHARED_BUILD_FILES.has(file) || SHARED_BUILD_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      return { mode: 'all', slugs: [] };
    }

    const match = /^templates\/([^/]+)\//.exec(file);

    if (match && existingSlugs.has(match[1])) {
      slugs.add(match[1]);
    }
  }

  return { mode: 'changed', slugs: [...slugs].sort() };
}

function main() {
  const base = process.argv[2];

  if (!base || base === '--help' || base === '-h') {
    console.error('Usage: node scripts/changed-templates.mjs <base-ref>');
    process.exit(base ? 0 : 2);
  }

  let output;

  try {
    output = execFileSync('git', ['diff', '--name-only', base, 'HEAD'], { encoding: 'utf8' });
  } catch (error) {
    console.error(`Could not diff against ${base}: ${String(error.message).split('\n')[0]}`);
    process.exit(1);
  }

  const paths = output.split(/\r?\n/).filter(Boolean);
  const result = classifyChanges(paths, { existingSlugs: new Set(listTemplateDirs()) });

  console.log(result.mode === 'all' ? 'all' : result.slugs.join(' '));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}