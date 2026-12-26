import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { REPO_ROOT } from '../scripts/lib/repo.mjs';

function trackedFiles() {
  return execFileSync('git', ['ls-files', '-z'], { cwd: REPO_ROOT, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
}

test('every relative Markdown link in repository docs and item READMEs/prompts resolves to an existing file', () => {
  const markdownFiles = trackedFiles().filter(
    (file) => file.endsWith('.md') && !file.startsWith('.agents/'),
  );
  assert.ok(markdownFiles.length > 30, 'expected repository markdown files to scan');

  const broken = [];
  for (const file of markdownFiles) {
    const absolute = path.join(REPO_ROOT, file);
    const text = readFileSync(absolute, 'utf8')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`\n]*`/g, '');
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1];
      if (/^(?:https?:|mailto:|tel:|#|data:)/i.test(target)) continue;
      const cleanPath = target.split('#')[0];
      if (!cleanPath) continue;
      let decoded = cleanPath;
      try {
        decoded = decodeURIComponent(cleanPath);
      } catch {
        // Keep raw path if percent-encoding is malformed.
      }
      const resolved = path.resolve(path.dirname(absolute), decoded);
      if (!existsSync(resolved)) broken.push(`${file} -> ${target}`);
    }
  }

  assert.deepEqual(broken, [], `broken relative Markdown links:\n${broken.join('\n')}`);
});

test('every test/*.test.mjs file is listed in package.json scripts.test and vice versa', () => {
  const pkg = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  const script = pkg.scripts.test;
  const onDisk = readdirSync(path.join(REPO_ROOT, 'test'))
    .filter((name) => name.endsWith('.test.mjs'))
    .map((name) => `test/${name}`)
    .sort();

  const listed = [...script.matchAll(/test\/[a-z0-9-]+\.test\.mjs/g)].map((match) => match[0]).sort();
  assert.deepEqual(listed, onDisk, 'package.json scripts.test must run every test/*.test.mjs file (no silently skipped tests)');
});

test('security policy and CI scripts do not carry stale repository names or hardcoded machine paths', () => {
  const security = readFileSync(path.join(REPO_ROOT, 'SECURITY.md'), 'utf8');
  const advisoryUrls = [...security.matchAll(/https:\/\/[^\s)"']+/g)].map((m) => new URL(m[0]));
  assert.ok(
    advisoryUrls.some(
      (u) => u.protocol === 'https:' && u.hostname === 'github.com' && u.pathname === '/baiwumm/vibe-kit/security/advisories/new',
    ),
    'SECURITY.md must link to the GitHub private advisories page for this repository',
  );
  assert.ok(!security.includes('agent-site-templates'), 'SECURITY.md must not point to the pre-rename repository');

  for (const file of trackedFiles().filter((name) => name.startsWith('scripts/') || name.startsWith('.github/workflows/'))) {
    const text = readFileSync(path.join(REPO_ROOT, file), 'utf8');
    assert.doesNotMatch(text, /personal-project[\\/]agent-site-templates|[A-Za-z]:[\\/]Users[\\/]Administrator/, `${file} contains a hardcoded developer machine path`);
  }
});
