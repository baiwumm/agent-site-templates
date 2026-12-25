#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ITEM_TYPES, listItemDirs } from './lib/repo.mjs';

// A change to any of these can alter every built demo, so the whole gallery is rebuilt.
const SHARED_BUILD_PREFIXES = ['scripts/', 'site/', 'schema/', '.github/workflows/'];
const SHARED_BUILD_FILES = new Set(['package.json', 'package-lock.json']);
// Gallery-only inputs affect card markup (always regenerated from full metadata on
// every build) but never any demo bundle or preview image, so they need no demo builds.
const GALLERY_ONLY_FILES = new Set(['scripts/lib/model-brands.mjs']);
const ITEM_PATH_RE = new RegExp(`^collections/(${ITEM_TYPES.join('|')})/([^/]+)/`);

/**
 * Decides what CI has to build for a list of changed paths. Returns `{ mode: 'all' }`
 * for shared changes, otherwise `{ mode: 'changed', slugs }` where `slugs` holds target
 * ids (`<type>/<slug>`) for affected items that still exist on disk.
 */
export function classifyChanges(paths, { existingIds }) {
  const ids = new Set();

  for (const raw of paths) {
    const file = String(raw).replaceAll('\\', '/').trim();
    if (!file) continue;

    if (GALLERY_ONLY_FILES.has(file)) continue;

    if (SHARED_BUILD_FILES.has(file) || SHARED_BUILD_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      return { mode: 'all', slugs: [] };
    }

    const match = ITEM_PATH_RE.exec(file);
    if (!match) continue;

    const targetId = `${match[1]}/${match[2]}`;
    if (existingIds.has(targetId)) {
      ids.add(targetId);
    }
  }

  return { mode: 'changed', slugs: [...ids].sort() };
}

function main() {
  const base = process.argv[2];

  if (!base || base === '--help' || base === '-h') {
    console.error('Usage: node scripts/changed-templates.mjs <base-ref>');
    process.exit(base ? 0 : 2);
  }

  let output;
  let mergeBase;

  try {
    mergeBase = execFileSync('git', ['merge-base', base, 'HEAD'], { encoding: 'utf8' }).trim() || base;
    // Three-dot semantics (merge-base..HEAD) so commits that only landed on main are
    // not misclassified as changes belonging to this PR.
    output = execFileSync('git', ['diff', '--name-only', mergeBase, 'HEAD'], { encoding: 'utf8' });
  } catch (error) {
    console.error(`Could not diff against ${base}: ${String(error.message).split('\n')[0]}`);
    process.exit(1);
  }

  const paths = output.split(/\r?\n/).filter(Boolean);
  const existingIds = new Set(listItemDirs().map((item) => item.id));
  const result = classifyChanges(paths, { existingIds });

  console.log(result.mode === 'all' ? 'all' : result.slugs.join(' '));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
