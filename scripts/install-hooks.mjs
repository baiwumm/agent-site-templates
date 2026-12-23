#!/usr/bin/env node

// Installs the repository's pre-commit validation hook into Git's hooks directory.
// Usage: npm run setup:hooks [-- --dir <hooks-dir>] [--force]
// - Default target comes from `git rev-parse --git-path hooks` (respects worktrees
//   and core.hooksPath).
// - Writes with LF line endings so the POSIX sh hook runs cleanly on all platforms.
// - Never silently overwrites a pre-commit hook this installer did not create.

import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const MARKER = 'agent-site-templates pre-commit';

function parseArgs(argv) {
  const options = { dir: null, force: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dir' && argv[i + 1]) {
      options.dir = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--dir=')) {
      options.dir = arg.slice('--dir='.length);
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: npm run setup:hooks [-- --dir <hooks-dir>] [--force]');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return options;
}

export function installPreCommitHook({ hooksDir, force = false }) {
  const sourcePath = path.join(ROOT, 'scripts', 'git-hooks', 'pre-commit');
  const content = readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
  if (!content.includes(MARKER)) {
    throw new Error('scripts/git-hooks/pre-commit is missing its managed marker');
  }

  mkdirSync(hooksDir, { recursive: true });
  const target = path.join(hooksDir, 'pre-commit');

  if (existsSync(target)) {
    const existing = readFileSync(target, 'utf8');
    if (!existing.includes(MARKER) && !force) {
      throw new Error(
        `Refusing to overwrite existing pre-commit hook at ${target} (pass --force to replace it)`,
      );
    }
  }

  writeFileSync(target, content, { encoding: 'utf8' });
  try {
    chmodSync(target, 0o755);
  } catch {
    // Windows filesystems without POSIX modes still work via Git's sh.
  }
  return target;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parseArgs(process.argv.slice(2));
  const hooksDir =
    options.dir ??
    path.resolve(
      ROOT,
      execFileSync('git', ['rev-parse', '--git-path', 'hooks'], { cwd: ROOT, encoding: 'utf8' }).trim(),
    );

  try {
    const target = installPreCommitHook({ hooksDir, force: options.force });
    console.log(`Installed pre-commit validation hook → ${target}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
