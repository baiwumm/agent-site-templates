#!/usr/bin/env node

import { validateRepository } from './lib/repo.mjs';

const report = validateRepository();

if (report.results.length === 0) {
  console.log('No items yet — the repository scaffold validates.');
}

for (const error of report.repositoryErrors) {
  console.log(`✗ ${error}`);
}

for (const result of report.results) {
  const icon = result.errors.length > 0 ? '✗' : '✓';
  console.log(`${icon} collections/${result.type}/${result.slug}`);

  for (const error of result.errors) {
    console.log(`    - ${error}`);
  }

  for (const warning of result.warnings) {
    console.log(`    ! ${warning}`);
  }
}

if (report.errors.length > 0) {
  console.error(`\n${report.errors.length} validation error(s) found.`);
  process.exit(1);
}

if (report.results.length > 0) {
  const warningCount = report.warnings.length;
  console.log(
    `\nValidated ${report.count} item${report.count === 1 ? '' : 's'}${
      warningCount > 0 ? ` with ${warningCount} warning${warningCount === 1 ? '' : 's'}` : ''
    }.`,
  );
}
