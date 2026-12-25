#!/usr/bin/env node

// Two-stage friendly item pipeline:
// - First run on a fresh slug (or --scaffold-only) creates a clean <type>/<slug> branch
//   and scaffold files, then stops cleanly so you can implement the demo.
// - Rerun once source + docs exist to sync, build, screenshot, validate, test, review,
//   commit, push, and open the PR. --no-pr stops right after checks without review/git writes.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { tmpdir } from 'node:os';

import {
  CATEGORIES_BY_TYPE,
  CATEGORY_LABELS,
  ITEM_TYPES,
  LICENSES,
  REPO_ROOT,
  RESERVED_SLUGS,
  SLUG_RE,
  SUGGESTED_STYLES,
  itemId,
  validateRepository,
} from './lib/repo.mjs';
import { syncReadmeIndex } from './lib/readme-index.mjs';
import { syncDependabot } from './lib/dependabot.mjs';

const SKILL_NORMALIZE = path.join(REPO_ROOT, '.agents', 'skills', 'ai-commit-trailer', 'scripts', 'normalize.mjs');
const TODAY = new Date().toISOString().slice(0, 10);

main().catch((error) => {
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
});

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = makeAsker(rl);

  try {
    preflight(options);
    ensureBranch(options);
    const meta = await initTemplate(ask, options);
    const ready = hasImplementedSource(options, meta);
    if (options.scaffoldOnly || !ready) {
      summarizeScaffold(options, ready);
      return;
    }
    syncIndex(options);
    const target = `${options.type}/${options.slug}`;
    runNpm(['run', 'build', '--', '--slug', target], 'build');
    runNpm(['run', 'screenshot', '--', '--slug', target], 'screenshot');
    const report = check(options);
    const answers = options.noPr ? { viewed: false, promptFinal: false, promptSource: 'not opened (no-pr)' } : await review(ask, options);
    summarize(options, report);
    await openPullRequest(ask, options, answers);
    done(options);
  } finally {
    rl.close();
  }
}

function summarizeScaffold(options, sourceReady) {
  console.log(`\n✓ ${options.scaffoldOnly ? '--scaffold-only' : 'Initial scaffold'} finished on branch ${branchNameFor(options)}.`);
  if (!sourceReady) {
    console.log(`  Demo source is not implemented yet (entry expected: ${options.type}/${options.slug} entry file).`);
  }
  console.log('  Next steps:');
  console.log(`  1. Implement the demo inside collections/${options.type}/${options.slug}/ and replace all README/prompt TODO sections${options.type === 'styles' ? ' (plus DESIGN.md / tokens.json)' : ''}.`);
  console.log(`  2. Rerun \`npm run add -- ${options.type}/${options.slug}\` (with --no-pr to prepare files without committing).`);
}

/**
 * Non-TTY stdin is read once up front. Explicit blank lines in piped input still
 * select prompt defaults; reaching end-of-input throws instead of looping forever.
 */
function makeAsker(rl) {
  if (process.stdin.isTTY) {
    return (question) => rl.question(question);
  }

  let lines = null;
  let index = 0;

  return async (question) => {
    if (lines === null) {
      let raw = '';
      try {
        raw = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
      } catch {
        raw = '';
      }
      lines = raw === '' ? [] : raw.split(/\r?\n/);
    }

    process.stdout.write(question);
    if (index >= lines.length) {
      throw new Error(
        `non-interactive stdin ended at prompt "${question.trim()}". Pass --title/--description/--category/--style flags or pipe explicit answer lines (use blank lines for defaults).`,
      );
    }
    return lines[index++];
  };
}

function itemSourceDir(options) {
  return path.join(REPO_ROOT, 'collections', options.type, options.slug);
}

function branchNameFor(options) {
  return `${options.type}/${options.slug}`;
}

function parseArgs(argv) {
  const options = {
    type: null,
    slug: null,
    noPr: false,
    scaffoldOnly: false,
    assistedBy: null,
    models: null,
    title: null,
    description: null,
    category: null,
    style: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    const takeValue = (flag) => {
      if (argument === flag && argv[index + 1]) {
        index += 1;
        return argv[index];
      }
      if (argument.startsWith(`${flag}=`)) return argument.slice(flag.length + 1);
      return null;
    };
    const flagValue =
      takeValue('--type') ??
      takeValue('--assisted-by') ??
      takeValue('--title') ??
      takeValue('--description') ??
      takeValue('--category') ??
      takeValue('--style') ??
      (argument.startsWith('--models=') || (argument === '--models' && argv[index + 1])
        ? takeValue('--models')
        : undefined);

    if (argument === '--no-pr') {
      options.noPr = true;
    } else if (argument === '--scaffold-only') {
      options.scaffoldOnly = true;
    } else if (argument === '--type' || argument.startsWith('--type=')) {
      options.type = flagValue;
    } else if (argument === '--assisted-by' || argument.startsWith('--assisted-by=')) {
      options.assistedBy = flagValue;
    } else if (argument === '--models' || argument.startsWith('--models=')) {
      options.models = parseModelsList(flagValue);
    } else if (argument === '--title' || argument.startsWith('--title=')) {
      options.title = flagValue;
    } else if (argument === '--description' || argument.startsWith('--description=')) {
      options.description = flagValue;
    } else if (argument === '--category' || argument.startsWith('--category=')) {
      options.category = flagValue;
    } else if (argument === '--style' || argument.startsWith('--style=')) {
      options.style = flagValue;
    } else if (argument === '--help' || argument === '-h') {
      console.log(
        'Usage: npm run add -- <type>/<slug> [--scaffold-only] [--no-pr] [--title T] [--description D] [--category C] [--style S] [--assisted-by <host:model>] [--models <host:model,...>]',
      );
      console.log('  --scaffold-only  create branch and scaffold files, then stop cleanly for implementation');
      console.log('  --no-pr          run sync/build/screenshot/validate/test without interactive review, commit, or PR');
      process.exit(0);
    } else if (!options.slug) {
      if (argument.includes('/')) {
        const [type, slug] = argument.split('/');
        options.type = type;
        options.slug = slug ?? '';
      } else {
        options.slug = argument;
      }
    } else {
      throw new Error(`unexpected argument "${argument}"`);
    }
  }

  if (!options.slug) {
    throw new Error('pass the item target: npm run add -- <type>/<slug>');
  }

  options.type ??= 'templates';

  if (!ITEM_TYPES.includes(options.type)) {
    throw new Error(`type "${options.type}" must be one of: ${ITEM_TYPES.join(', ')}`);
  }

  if (!SLUG_RE.test(options.slug)) {
    throw new Error(`"${options.slug}" must be lowercase kebab-case (a-z, 0-9, single hyphens)`);
  }

  if (RESERVED_SLUGS.has(options.slug)) {
    throw new Error(`"${options.slug}" is reserved for the generated site; choose another slug`);
  }

  if (options.models !== null && !validModelsList(options.models)) {
    throw new Error('--models expects 1–8 unique "host:model" entries (no spaces around the colon)');
  }

  if (options.title !== null && (options.title.trim().length < 2 || options.title.trim().length > 80)) {
    throw new Error('--title must be 2–80 characters');
  }
  if (options.description !== null && (options.description.trim().length < 20 || options.description.trim().length > 240)) {
    throw new Error('--description must be 20–240 characters');
  }
  if (options.category !== null) {
    if (options.type === 'styles') throw new Error('--category is not used for styles items');
    if (!CATEGORIES_BY_TYPE[options.type].includes(options.category)) {
      throw new Error(`--category for ${options.type} must be one of: ${CATEGORIES_BY_TYPE[options.type].join(', ')}`);
    }
  }
  if (options.style !== null && !SLUG_RE.test(options.style)) {
    throw new Error('--style must be a lowercase kebab-case slug');
  }

  return options;
}

function preflight(options) {
  const templateDir = itemSourceDir(options);
  const expectedBranch = branchNameFor(options);

  if (existsSync(templateDir) && !statSync(templateDir).isDirectory()) {
    throw new Error(`collections/${options.type}/${options.slug} exists but is not a directory`);
  }

  git(['rev-parse', '--git-dir'], 'must run inside the git repository');

  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], 'could not read the current branch').trim();

  if (branch !== 'main' && branch !== expectedBranch) {
    throw new Error(
      `current branch is "${branch}"; run from "main" (or resume "${expectedBranch}")`,
    );
  }

  // Refuse to sweep unrelated work into README/dependabot sync or the item branch.
  const dirtyLines = git(['status', '--porcelain', '--untracked-files=all'])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const raw = line.slice(3);
      const renamed = raw.includes(' -> ') ? raw.split(' -> ')[1] : raw;
      return renamed.replace(/^"|"$/g, '');
    });
  const itemPrefix = `collections/${options.type}/${options.slug}/`;
  const allowedShared = new Set(['README.md', 'README.en.md', '.github/dependabot.yml']);
  const unrelated = dirtyLines.filter((file) => !file.startsWith(itemPrefix) && !allowedShared.has(file));
  if (unrelated.length > 0) {
    throw new Error(
      `working tree has unrelated uncommitted changes (commit or stash them first):\n  - ${unrelated.slice(0, 10).join('\n  - ')}`,
    );
  }

  console.log(`▸ collections/${options.type}/${options.slug} (current branch: ${branch})`);
}

function ensureBranch(options) {
  const branch = branchNameFor(options);
  const current = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  if (current === branch) return;

  // We are on main with a clean tree: branch before writing any files.
  const hasOriginMain = spawnSync('git', ['rev-parse', '--verify', 'refs/remotes/origin/main'], { cwd: REPO_ROOT, stdio: 'pipe' }).status === 0;
  if (hasOriginMain) {
    const behind = spawnSync('git', ['merge-base', '--is-ancestor', 'origin/main', 'HEAD'], { cwd: REPO_ROOT });
    if (behind.status === 1) {
      console.warn('  ! local main is behind local origin/main; consider git pull --ff-only origin main before branching');
    }
  }

  const existing = git(['branch', '--list', branch]).trim();
  git(existing ? ['switch', branch] : ['switch', '-c', branch], `could not switch to ${branch}`);
}

// ---------------------------------------------------------------- 1. init

async function initTemplate(ask, options) {
  const templateDir = itemSourceDir(options);
  const metaPath = path.join(templateDir, 'meta.json');

  if (!existsSync(templateDir)) {
    mkdirSync(templateDir, { recursive: true });
    console.log('  created collections/' + options.type + '/' + options.slug + '/');
  }

  let meta = {};

  if (existsSync(metaPath)) {
    try {
      meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    } catch (error) {
      throw new Error(`collections/${options.type}/${options.slug}/meta.json is not valid JSON: ${error.message}`);
    }
    console.log('  meta.json exists; filling missing fields only');
  } else {
    console.log('  scaffolding meta.json');
  }

  const isProject = isProjectTemplate(templateDir);

  meta.type = options.type;
  meta.slug = options.slug;
  meta.title ??= options.title ?? (await askDefault(ask, 'Title', titleCase(options.slug)));
  meta.description ??= options.description ?? (await askDescription(ask));
  if (options.type !== 'styles') {
    meta.category ??= options.category ?? (await askCategory(ask, options.type));
  }
  meta.style ??= options.style ?? (await askStyle(ask, options.type === 'styles' ? options.slug : null));
  meta.tags ??= [meta.category ?? meta.type];
  const stackWasPlaceholderGuess = Array.isArray(meta.stack) && meta.stack.length === 1 && meta.stack[0] === 'html';
  if (!meta.stack || (stackWasPlaceholderGuess && (isProject || existsSync(path.join(templateDir, 'index.html'))))) {
    meta.stack = inferStack(templateDir, isProject);
  }
  if (!meta.models) {
    const fromAssisted = options.assistedBy?.trim();
    const fallbackModels =
      options.models ?? (fromAssisted && isValidModelItem(fromAssisted) ? [fromAssisted] : []);
    if (options.models !== null) {
      meta.models = options.models;
    } else {
      meta.models = await askInitialModels(ask, fallbackModels);
    }
    if (meta.models.length === 0) delete meta.models;
  }
  meta.createdAt ??= TODAY;
  meta.license ??= 'MIT';
  if (!meta.entry || (!isProject && meta.entry === 'index.html' && !existsSync(path.join(templateDir, 'index.html')))) {
    const guessed = guessStaticEntry(templateDir);
    if (isProject || existsSync(path.join(templateDir, guessed))) meta.entry = guessed;
    else meta.entry ??= 'index.html';
  }
  meta.preview ??= 'preview.webp';
  if (isProject && !meta.buildOutput) meta.buildOutput = 'dist';
  if (!meta.source) meta.source = await askSource(ask);

  // Field order mirrors docs/template-spec.md examples.
  const ordered = {
    $schema: '../../../schema/template.schema.json',
    type: meta.type,
    slug: meta.slug,
    title: meta.title,
    description: meta.description,
    ...(meta.category ? { category: meta.category } : {}),
    style: meta.style,
    tags: meta.tags,
    createdAt: meta.createdAt,
    ...(meta.updatedAt ? { updatedAt: meta.updatedAt } : {}),
    stack: meta.stack,
    ...(meta.models ? { models: meta.models } : {}),
    source: meta.source,
    license: meta.license,
    entry: meta.entry,
    preview: meta.preview,
    ...(meta.buildOutput ? { buildOutput: meta.buildOutput } : {}),
    ...(meta.featured ? { featured: meta.featured } : {}),
  };

  writeFileSync(metaPath, `${JSON.stringify(ordered, null, 2)}\n`);
  console.log('  wrote meta.json');

  if (!existsSync(path.join(templateDir, 'README.md'))) {
    writeFileSync(path.join(templateDir, 'README.md'), templateReadmeSkeleton(meta));
    console.log('  wrote README.md skeleton (fill in the TODO sections)');
  }

  if (!existsSync(path.join(templateDir, 'prompt.md'))) {
    writeFileSync(path.join(templateDir, 'prompt.md'), templatePromptSkeleton(meta));
    console.log('  wrote prompt.md skeleton (final brief comes after acceptance)');
  }

  if (meta.type === 'styles') {
    if (!existsSync(path.join(templateDir, 'DESIGN.md'))) {      writeFileSync(
        path.join(templateDir, 'DESIGN.md'),
        `# Design system — ${meta.title}\n\n` +
          `> Replace this scaffold with your original design language specification before opening a PR.\n\n` +
          `## Overview\n\nDescribe the aesthetic principles, visual tone, and intended UI surfaces for ${meta.title}. ` +
          `Write this specification in your own words; never copy a third-party DESIGN.md.\n\n` +
          `## Colors\n\nDocument every background, surface, text, border, and accent token with hex values and usage rules.\n\n` +
          `## Typography\n\nDocument display, body, and mono font stacks, weights, sizes, and line heights.\n\n` +
          `## Spacing & layout\n\nDocument the base spacing unit, container widths, grid columns, and breakpoints.\n\n` +
          `## Shape, elevation & motion\n\nDocument radii, borders, shadows, easing curves, durations, and reduced-motion behavior.\n`,
      );
    }
    if (!existsSync(path.join(templateDir, 'tokens.json'))) {
      writeFileSync(
        path.join(templateDir, 'tokens.json'),
        `${JSON.stringify({ color: { '$type': 'color', paper: { '$value': '#FFFFFF' }, ink: { '$value': '#15120F' }, accent: { '$value': '#C7371D' } }, font: { sans: { '$value': 'system-ui, sans-serif' } }, radius: { base: { '$value': '0px' } }, spacing: { unit: { '$value': '8px' } } }, null, 2)}\n`,
      );
    }
  }

  return meta;
}

function hasImplementedSource(options, meta) {
  const dir = itemSourceDir(options);
  if (isProjectTemplate(dir)) {
    return existsSync(path.join(dir, 'index.html')) || existsSync(path.join(dir, 'src'));
  }
  return Boolean(meta.entry) && statOrNull(path.join(dir, meta.entry))?.isFile();
}

function isProjectTemplate(templateDir) {
  const packagePath = path.join(templateDir, 'package.json');

  if (!statOrNull(packagePath)?.isFile()) return false;

  try {
    const pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
    return typeof pkg.scripts?.build === 'string' && pkg.scripts.build.trim().length > 0;
  } catch {
    return false;
  }
}

function guessStaticEntry(templateDir) {
  const html = readdirSync(templateDir).find(
    (name) => name.endsWith('.html') && statOrNull(path.join(templateDir, name))?.isFile(),
  );
  return html ?? 'index.html';
}

function inferStack(templateDir, isProject) {
  const tags = new Set();

  if (isProject) {
    const pkg = JSON.parse(readFileSync(path.join(templateDir, 'package.json'), 'utf8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const map = {
      vite: 'vite',
      react: 'react',
      'react-dom': 'react',
      vue: 'vue',
      svelte: 'svelte',
      next: 'next.js',
      astro: 'astro',
      typescript: 'typescript',
      tailwindcss: 'tailwindcss',
      '@tailwindcss/vite': 'tailwindcss',
      motion: 'motion',
      three: 'three.js',
      gsap: 'gsap',
      sass: 'sass',
    };

    for (const dep of Object.keys(deps)) {
      if (map[dep]) tags.add(map[dep]);
    }

    if (statOrNull(path.join(templateDir, 'tsconfig.json'))?.isFile()) tags.add('typescript');
    if (tags.size === 0) tags.add('javascript');
  } else {
    if (existsSync(path.join(templateDir, 'index.html'))) tags.add('html');
    if (listFiles(templateDir).some((name) => name.endsWith('.css'))) tags.add('css');
    if (listFiles(templateDir).some((name) => name.endsWith('.js'))) tags.add('javascript');
    if (tags.size === 0) tags.add('html');
  }

  return [...tags];
}

function listFiles(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name);
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------- 2. sync + build + check

function syncIndex(options) {
  console.log('\n▸ Syncing README showcase and dependabot.yml');
  const report = validateRepository({
    checkReadmeIndex: false,
    checkDependabot: false,
    previewOptionalSlugs: [itemId(options.type, options.slug)],
  });

  if (report.errors.length > 0) {
    console.error('Fix these before the pipeline can continue:');
    for (const error of report.errors) {
      console.error(`  - ${error}`);
    }
    throw new Error('item validation failed during sync (rerun this command after fixing)');
  }

  const records = report.results.filter((result) => result.meta).map((result) => result.meta);
  const updated = syncReadmeIndex({ readmeDir: REPO_ROOT, records });
  const dependabotUpdated = syncDependabot({ repoRoot: REPO_ROOT, items: report.results });
  console.log(
    updated.length === 0 && !dependabotUpdated
      ? '  sync targets already up to date'
      : `  updated ${[...updated, ...(dependabotUpdated ? ['.github/dependabot.yml'] : [])].join(' and ')}`,
  );
}

function check(options) {
  console.log('\n▸ Final validation');
  const report = validateRepository();

  for (const error of report.errors) {
    console.error(`  ✗ ${error}`);
  }
  for (const warning of report.warnings) {
    console.warn(`  ! ${warning}`);
  }

  if (report.errors.length > 0) {
    throw new Error(`${report.errors.length} validation error(s) — fix them and rerun`);
  }

  console.log(`  ✓ ${report.count} item(s) valid`);

  runNpm(['test'], 'unit tests');
  runNpm(
    ['run', 'screenshot', '--', '--slug', `${options.type}/${options.slug}`, '--check'],
    'render check',
  );

  return report;
}

// ---------------------------------------------------------------- 3. review

async function review(ask, options) {
  console.log('\n▸ Review — confirmations only a person can make');
  console.log(`  1. Open http://127.0.0.1:4173/${options.type}/${options.slug}/ (run "npm run preview" in another terminal).`);

  const viewed = await askYesNo(
    ask,
    '  Have you reviewed the demo in a browser at 1440 / 768 / 390 px (including keyboard focus and main interactions)?',
    false,
  );
  if (!viewed) {
    throw new Error('review the demo first, then rerun this command — nothing has been committed yet');
  }

  const promptFinal = await askYesNo(
    ask,
    '  Is prompt.md the reproducible brief for the FINAL accepted build (not a draft)?',
    false,
  );
  if (!promptFinal) {
    throw new Error(
      'regenerate prompt.md from the finished implementation and acceptance criteria, then rerun',
    );
  }

  const promptSource = (
    await ask('  Prompt source (e.g. self-written brief, reconstructed after acceptance, or source URL): ')
  ).trim();
  if (!promptSource) {
    throw new Error('prompt source description is required (do not guess or leave blank)');
  }

  return { viewed: true, promptFinal: true, promptSource };
}

// ---------------------------------------------------------------- 4. PR

async function openPullRequest(ask, options, answers) {
  if (options.noPr) {
    console.log('\n▸ Skipping the PR step (--no-pr). Files are ready to commit.');
    return;
  }

  console.log('\n▸ Opening the pull request');
  const branch = branchNameFor(options);
  const current = git(['rev-parse', '--abbrev-ref', 'HEAD'], 'could not read the current branch').trim();

  if (current !== branch) {
    const existing = git(['branch', '--list', branch], 'could not list branches').trim();
    git(existing ? ['switch', branch] : ['switch', '-c', branch], `could not switch to ${branch}`);
  }

  git(
    [
      'add',
      '--',
      `collections/${options.type}/${options.slug}`,
      'README.md',
      'README.en.md',
      '.github/dependabot.yml',
    ],
    'could not stage the item and synced files',
  );

  const meta = JSON.parse(readFileSync(path.join(itemSourceDir(options), 'meta.json'), 'utf8'));
  const trailers = await resolveTrailers(ask, options);
  const message = [
    `feat(${options.type}): add ${options.slug}`,
    '',
    `${meta.title} — ${meta.description}`,
    `Demo after merge: https://vibe.baiwumm.com/${options.type}/${options.slug}/`,
    '',
    ...commitBody(options, answers, meta),
    trailers,
  ].join('\n');

  const gitDir = git(['rev-parse', '--git-dir'], 'could not resolve the git directory').trim();
  const messagePath = path.resolve(gitDir, 'COMMIT_TRAILER_MSG');
  writeFileSync(messagePath, message, 'utf8');

  const normalizeArgs = ['node', SKILL_NORMALIZE, 'check', '--require-assisted-by', '--message', messagePath];
  const checkResult = spawnSync(normalizeArgs[0], normalizeArgs.slice(1), { stdio: 'inherit' });

  if (checkResult.status !== 0) {
    throw new Error('commit message failed the trailer check — fix the message and rerun');
  }

  git(['commit', '-F', messagePath], 'the commit failed (the commit-msg hook may have rejected the message)');
  git(['push', '-u', 'origin', branch], `could not push ${branch}`);

  const bodyPath = path.join(tmpdir(), `vk-pr-body-${options.type}-${options.slug}.md`);
  writeFileSync(bodyPath, prBody(options, meta, answers), 'utf8');
  const prTitle = `feat(${options.type}): add ${options.slug}`;
  const created = spawnSync(
    'gh',
    ['pr', 'create', '--base', 'main', '--head', branch, '--title', prTitle, '--body-file', bodyPath],
    { stdio: 'pipe', encoding: 'utf8' },
  );

  if (created.status !== 0) {
    console.error(String(created.stderr || created.stdout));
    throw new Error('the commit is pushed, but "gh pr create" failed — open the PR manually');
  }

  options.prUrl = String(created.stdout).trim();
}

function commitBody(options, answers, meta) {
  const sourceType = meta.source?.type ?? 'original';
  return [
    `- Source type: ${sourceType}${meta.source?.url ? ` (${meta.source.url})` : ''}`,
    `- Prompt source: ${answers.promptSource}`,
    `- Demo reviewed at 1440/768/390 px and by keyboard: ${answers.viewed ? 'yes' : 'no'}`,
    `- prompt.md finalized against the accepted build: ${answers.promptFinal ? 'yes' : 'no'}`,
    '',
  ];
}

function prBody(options, meta, answers) {
  const sourceType = meta.source?.type ?? 'original';
  const sourceLine =
    sourceType === 'original'
      ? '`original`'
      : sourceType === 'inspired-by'
        ? `\`inspired-by\` (${meta.source.url})`
        : `\`adapted\` (${meta.source.url}, ${meta.source.license})`;

  return `## What this PR does

Adds the \`${options.type}/${options.slug}\` entry: ${meta.description}

## Type of change

- [x] New item (${options.type})

## Item details

- **Type:** ${options.type}
- **Slug:** ${options.slug}
- **Category:** ${meta.category ?? '(n/a for styles)'}
- **Style:** ${meta.style}
- **Demo after merge:** https://vibe.baiwumm.com/${options.type}/${options.slug}/
- **Source type:** ${sourceLine}
- **Prompt source:** ${answers.promptSource}
- **Initial build models (\`meta.models\`):** ${meta.models?.join(', ') || 'not specified'}

- [x] \`meta.json\`, \`README.md\`, \`prompt.md\`, source, and \`preview.<ext>\` are all present and pass \`npm run validate\`${options.type === 'styles' ? ' (plus DESIGN.md and tokens.json)' : ''}
- [x] Preview generated with \`npm run screenshot -- --slug ${options.type}/${options.slug}\` (1440×900)
- [x] README showcase and \`dependabot.yml\` synced via \`npm run sync\`
- [x] Demo reviewed in a browser at 1440 / 768 / 390 px and with keyboard navigation
- [x] Asset paths load under \`/${options.type}/${options.slug}/\` (render check passed)
- [ ] Sections, interactions, and responsiveness match \`prompt.md\` (maintainer review)

## Verification

Actual commands run by \`npm run add\` (all exited 0):

\`\`\`text
$ npm run sync
$ npm run build -- --slug ${options.type}/${options.slug}
$ npm run screenshot -- --slug ${options.type}/${options.slug}
$ npm run validate
$ npm test
$ npm run screenshot -- --slug ${options.type}/${options.slug} --check
\`\`\`

## AI assistance

- Tools / models: recorded in the commit trailers
- Reviewed by: the maintainer (demo, prompt.md, and source declaration confirmed above)

## Checklist

- [x] One logical change: one item and its synced files, nothing else
- [ ] Source and assets are original or permissively licensed, with traceable provenance
- [x] No paid template prompts, source, build kits, screenshots, or brand assets were copied
`;
}

async function resolveTrailers(ask, options) {
  if (!existsSync(SKILL_NORMALIZE)) {
    throw new Error(`ai-commit-trailer normalize script not found at ${SKILL_NORMALIZE}; refusing to bypass trailer gate`);
  }

  if (options.assistedBy) {
    const separator = options.assistedBy.indexOf(':');
    const host = separator > 0 ? options.assistedBy.slice(0, separator) : options.assistedBy;
    const model = separator > 0 ? options.assistedBy.slice(separator + 1) : '';
    if (!model || !isValidModelItem(`${host}:${model}`)) {
      throw new Error('--assisted-by expects <host:model> with non-empty host and model');
    }
    const resolved = spawnSync(
      'node',
      [SKILL_NORMALIZE, 'resolve', host, '--model', model],
      { stdio: 'pipe', encoding: 'utf8' },
    );

    if (resolved.status !== 0) {
      throw new Error(`could not resolve "${options.assistedBy}" to canonical trailers: ${String(resolved.stderr).trim()}`);
    }

    return String(resolved.stdout).trim();
  }

  const detected = spawnSync('node', [SKILL_NORMALIZE, 'detect'], { stdio: 'pipe', encoding: 'utf8' });

  if (detected.status === 1) {
    return ''; // Explicit human-only terminal session: no AI trailers.
  }
  if (detected.status !== 0) {
    throw new Error('agent detection was ambiguous (multiple sessions); pass --assisted-by <host:model> explicitly');
  }

  const host = String(detected.stdout).match(/Co-authored-by: ([^<]+)</)?.[1]?.trim() ?? 'this agent';
  const model = (await ask(`  Assisted-by model for ${host} (host:model or model): `)).trim();
  if (!model) {
    throw new Error('model is required for an AI-assisted session (pass --assisted-by <host:model> or answer the prompt)');
  }

  const value = model.includes(':') ? model : `${host}:${model}`;
  const withModel = spawnSync('node', [SKILL_NORMALIZE, 'detect', '--model', value], {
    stdio: 'pipe',
    encoding: 'utf8',
  });

  if (withModel.status !== 0) {
    throw new Error(`detect --model failed: ${String(withModel.stderr).trim()}`);
  }

  const trailers = String(withModel.stdout).trim();
  if (!trailers) throw new Error('trailer resolution produced an empty result for an AI-assisted session');
  return trailers;
}

// ---------------------------------------------------------------- output

function summarize(options, report) {
  const meta = JSON.parse(readFileSync(path.join(itemSourceDir(options), 'meta.json'), 'utf8'));
  console.log('\n▸ Summary');
  console.log(`  item:      collections/${options.type}/${options.slug}/`);
  console.log(`  preview:   collections/${options.type}/${options.slug}/${meta.preview} (1440×900)`);
  console.log(`  showcase:  README.md + README.en.md + .github/dependabot.yml synced`);
  console.log(`  validate:  ✓ ${report.count} item(s), 0 errors`);
}

function done(options) {
  if (options.noPr) {
    console.log('\n✓ Done. Commit and open the PR when ready (--no-pr was set).');
    return;
  }

  console.log(`\n✓ Pull request ready: ${options.prUrl ?? '(see above)'}`);
  console.log('  Per policy the merge is manual: wait for CI, review the PR, then merge.');
}

// ---------------------------------------------------------------- helpers

function templateReadmeSkeleton(meta) {
  return `# ${meta.title}

${meta.description}

> TODO: replace this scaffold. At minimum describe (see docs/template-spec.md → "README.md"):
> what the template is for, its page sections and key interactions, how to run it, where each
> asset came from (with licenses), and its known limits.

## What it is for

TODO

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| TODO | TODO | TODO |

## Run it

TODO

## Assets and credit

TODO — every font, icon, and image needs a traceable license.

## Known limits

TODO
`;
}

function templatePromptSkeleton(meta) {
  return `# Build brief — ${meta.slug}

> TODO: this file must describe the FINAL accepted build, not a draft: goal, audience, structure,
> visual direction, key interactions, constraints, and acceptance checks. Regenerate it from the
> finished implementation after acceptance. See docs/template-spec.md → "prompt.md" and
> docs/licensing.md section 4 for prompt-source rules.

## What to build

TODO

## Acceptance checks

- TODO
`;
}

function titleCase(slug) {
  return slug
    .split('-')
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');
}

async function askDefault(ask, label, fallback) {
  const answer = (await ask(`  ${label} [${fallback}]: `)).trim();
  return answer || fallback;
}

function isValidModelItem(item) {
  if (typeof item !== 'string' || item.length < 3 || item.length > 100) return false;
  if (!/^[^:\s][^:]*:\S/.test(item)) return false;
  return !item.slice(0, item.indexOf(':')).endsWith(' ');
}

function parseModelsList(raw) {
  return [...new Set(String(raw).split(',').map((item) => item.trim()).filter(Boolean))];
}

function validModelsList(items) {
  return Array.isArray(items) && items.length >= 1 && items.length <= 8 && items.every(isValidModelItem);
}

async function askInitialModels(ask, fallback) {
  const defaultLabel = fallback.length > 0 ? ` [${fallback.join(', ')}]` : ' (optional, Enter to skip)';

  for (;;) {
    let answer = '';
    try {
      answer = (await ask(`  Initial build models${defaultLabel}: `)).trim();
    } catch (error) {
      if (!process.stdin.isTTY && /non-interactive stdin ended/.test(error.message)) return fallback;
      throw error;
    }
    const items = answer ? parseModelsList(answer) : fallback;

    if (items.length === 0 || validModelsList(items)) return items;
    if (!process.stdin.isTTY) {
      throw new Error('Initial build models must be 1–8 unique "host:model" entries');
    }

    console.log('    use 1–8 unique "host:model" entries (e.g. Doubao:Kimi K3.2 Flash), separated by commas');
  }
}

async function askDescription(ask) {
  for (;;) {
    const answer = (await ask('  Description (20–240 chars): ')).trim();

    if (answer.length >= 20 && answer.length <= 240) return answer;
    if (!process.stdin.isTTY) {
      throw new Error(`--description (or piped Description answer) must be 20–240 characters, got ${answer.length}`);
    }

    console.log(`    ${answer.length} characters — needs 20–240`);
  }
}

async function askCategory(ask, type) {
  const categories = CATEGORIES_BY_TYPE[type] ?? [];
  console.log(`  Categories for ${type}:`);
  categories.forEach((category, index) => {
    console.log(`    ${index + 1}. ${category} (${CATEGORY_LABELS[category] ?? category})`);
  });

  for (;;) {
    const answer = (await ask('  Category [1]: ')).trim();

    if (answer === '') return categories[0];

    const byNumber = Number.parseInt(answer, 10);
    const category = Number.isInteger(byNumber) ? categories[byNumber - 1] : answer;

    if (category && categories.includes(category)) return category;

    console.log('    pick a number or a category name');
  }
}

async function askStyle(ask, defaultStyle) {
  console.log(`  Suggested styles: ${SUGGESTED_STYLES.join(', ')}`);
  for (;;) {
    const answer = (await ask(`  Main style slug (lowercase kebab-case)${defaultStyle ? ` [${defaultStyle}]` : ''}: `)).trim();
    const value = answer || defaultStyle || 'minimal';
    if (SLUG_RE.test(value)) return value;
    console.log('    must be lowercase kebab-case (a-z, 0-9, single hyphens)');
  }
}

const SOURCE_TYPES_BY_PICK = new Map([
  ['1', 'original'],
  ['2', 'inspired-by'],
  ['3', 'adapted'],
  ['original', 'original'],
  ['inspired-by', 'inspired-by'],
  ['adapted', 'adapted'],
]);

async function askSource(ask) {
  console.log('  Source type:');
  console.log('    1. original    — built from your own brief (recommended)');
  console.log('    2. inspired-by — a URL was the high-level inspiration; everything else is original');
  console.log('    3. adapted     — modified from a permissively licensed source');

  let type;
  for (;;) {
    const answer = (await ask('  Source type [1]: ')).trim();
    const pick = answer === '' ? '1' : answer.toLowerCase();

    if (SOURCE_TYPES_BY_PICK.has(pick)) {
      type = SOURCE_TYPES_BY_PICK.get(pick);
      break;
    }

    console.log('    pick 1, 2, 3, or a type name');
  }

  if (type === 'original') return { type: 'original' };

  let url;
  for (;;) {
    url = (await ask('  Source URL (https://…): ')).trim();
    if (/^https?:\/\/\S+$/.test(url)) break;
    if (!process.stdin.isTTY) throw new Error('Source URL must be a valid http(s) URL');
    console.log('    a http(s) URL is required');
  }

  if (type === 'inspired-by') return { type, url };

  console.log(`  Licenses: ${LICENSES.join(', ')}`);
  const license = (await ask('  Source license [MIT]: ')).trim() || 'MIT';

  if (!LICENSES.includes(license)) {
    throw new Error(`"${license}" is not in the allowed license list`);
  }

  return { type, url, license };
}

async function askYesNo(ask, question, fallback) {
  const suffix = fallback ? '[Y/n]' : '[y/N]';
  const answer = (await ask(`  ${question} ${suffix}`)).trim().toLowerCase();

  if (answer === '') return fallback;
  return answer === 'y' || answer === 'yes';
}

function runNpm(args, label) {
  console.log(`\n▸ npm ${args.slice(0, 4).join(' ')}`);
  // npm.cmd needs shell:true on Windows, which forbids an args array (DEP0190); every
  // argument here is a script name or a slug already matched against SLUG_RE.
  const command = process.platform === 'win32' ? `npm.cmd ${args.join(' ')}` : null;
  const result = command
    ? spawnSync(command, { cwd: REPO_ROOT, stdio: 'inherit', shell: true })
    : spawnSync('npm', args, { cwd: REPO_ROOT, stdio: 'inherit' });

  if (result.error) {
    throw new Error(`${label} failed to start: ${result.error.message}`);
  }

  if (result.status !== 0) {
    throw new Error(`${label} exited with ${result.status ?? 'unknown'} — fix the output above and rerun`);
  }
}

function git(args, failureMessage) {
  const result = spawnSync('git', args, { cwd: REPO_ROOT, stdio: 'pipe', encoding: 'utf8' });

  if (result.status !== 0 || result.error) {
    throw new Error(`${failureMessage}: ${String(result.stderr || result.error?.message || '').trim()}`);
  }

  return String(result.stdout);
}

function statOrNull(filePath) {
  try {
    return statSync(filePath);
  } catch {
    return null;
  }
}
