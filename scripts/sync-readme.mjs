#!/usr/bin/env node

// Regenerates the README showcase block and .github/dependabot.yml from the current
// item folders on disk. Run after adding, moving, or removing an item; `npm run add`
// calls it as part of its pipeline.

import { validateRepository, REPO_ROOT } from './lib/repo.mjs';
import { syncReadmeIndex } from './lib/readme-index.mjs';
import { syncDependabot } from './lib/dependabot.mjs';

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
      console.log('Usage: npm run sync [-- --slug <type/slug-or-slug>]');
      console.log();
      console.log('  --slug  let the named item lack its preview image (bootstrap builds).');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${argument} (use --slug <type/slug>)`);
      process.exit(2);
    }
  }

  return slugs;
}

const slugs = parseArgs(process.argv.slice(2));
const report = validateRepository({
  checkReadmeIndex: false,
  checkDependabot: false,
  previewOptionalSlugs: slugs,
});

if (report.errors.length > 0) {
  console.error('Item validation failed; fix these before syncing generated files:');
  for (const error of report.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const records = report.results.filter((result) => result.meta).map((result) => result.meta);
const updated = syncReadmeIndex({ readmeDir: REPO_ROOT, records });
const dependabotUpdated = syncDependabot({ repoRoot: REPO_ROOT, items: report.results });

if (updated.length === 0 && !dependabotUpdated) {
  console.log('README showcase and dependabot.yml are already up to date.');
} else {
  if (updated.length > 0) console.log(`Regenerated the README showcase in ${updated.join(' and ')}.`);
  if (dependabotUpdated) console.log('Regenerated .github/dependabot.yml from project item directories.');
  console.log('Run "npm run validate" to confirm, then commit the updated files.');
}
