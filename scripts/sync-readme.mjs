#!/usr/bin/env node

// Regenerates the gallery showcase block in README.md / README.zh-CN.md from the template
// count. Run after adding or removing a template; `npm run add` calls it as part of its
// pipeline. Root READMEs no longer carry per-template tables.

import { validateRepository, REPO_ROOT } from './lib/repo.mjs';
import { syncReadmeIndex } from './lib/readme-index.mjs';

function parseArgs(argv) {
  const slugs = [];

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === '--slug' && argv[index + 1]) {
      slugs.push(argv[index + 1]);
      index += 1;
    } else if (argument.startsWith('--slug=')) {
      slugs.push(argument.slice('--slug='.length));
    } else if (argument === '--help' || argument === '-h') {
      console.log('Usage: npm run sync [-- --slug <template-slug>]');
      console.log();
      console.log('  --slug  let the named template lack its preview image (bootstrap builds).');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${argument} (use --slug <template-slug>)`);
      process.exit(2);
    }
  }

  return slugs;
}

const slugs = parseArgs(process.argv.slice(2));
const report = validateRepository({ checkReadmeIndex: false, previewOptionalSlugs: slugs });

if (report.errors.length > 0) {
  console.error('Template validation failed; fix these before syncing the README showcase:');
  for (const error of report.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const records = report.results.filter((result) => result.meta).map((result) => result.meta);
const updated = syncReadmeIndex({ readmeDir: REPO_ROOT, records });

if (updated.length === 0) {
  console.log('README showcase is already up to date.');
} else {
  console.log(`Regenerated the README showcase in ${updated.join(' and ')}.`);
  console.log('Run "npm run validate" to confirm, then commit both READMEs with the template.');
}
