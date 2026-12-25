#!/usr/bin/env node

// Installs the repository's pre-commit validation hook into Git's hooks directory.
// Usage: npm run setup:hooks [-- --dir <hooks-dir>] [--force]
// - Default target comes from `git rev-parse --git-path hooks` (respects worktrees
//   and core.hooksPath).
// - Writes with LF line endings so the POSIX sh hook runs cleanly on all platforms.
// - Never silently overwrites a pre-commit hook this installer did not create.

import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
// Stable marker kept across the repository rename so previously installed hooks
// remain recognized as managed rather than foreign.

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
  console.log('  Default mode installs both pre-commit (validate.mjs) and ai-commit-trailer commit-msg (--require-assisted-by).');
  console.log('  --dir installs only pre-commit into the specified directory (useful for tests/custom hook dirs).');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return options;
}

const MARKER = 'agent-site-templates pre-commit';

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

    // Only touch commit-msg in real repository mode (never for isolated --dir tests).
    if (!options.dir) {
      const normalize = path.join(ROOT, '.agents', 'skills', 'ai-commit-trailer', 'scripts', 'normalize.mjs');
      const result = spawnSync(process.execPath, [normalize, 'hook', '--install', '--require-assisted-by'], {
        cwd: ROOT,
        stdio: 'pipe',
        encoding: 'utf8',
      });
      if (result.status === 0) {
        console.log(`Installed/updated commit-msg trailer hook (--require-assisted-by): ${String(result.stdout).trim()}`);
      } else {
        console.warn(
          `! pre-commit installed, but commit-msg hook was left unchanged (${String(result.stderr || result.stdout).trim()}). ` +
            'If you moved the checkout directory, re-run normalize.mjs hook --uninstall then npm run setup:hooks.',
        );
      }
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
