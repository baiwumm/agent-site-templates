import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { ITEM_TYPES } from './constants.mjs';

// Dependabot does not support wildcard `directory` values, so every project item's folder
// must be listed explicitly. `npm run sync` regenerates this file from the item scan and
// `npm run validate` fails when it drifts.

const PREAMBLE = `version: 2

updates:
  # Root tooling (playwright-core for screenshots) and GitHub Actions are fixed entries below.
  # Project items (folders with a package.json under collections/<type>/<slug>/) are appended
  # by \`npm run sync\`; do not add or edit those blocks by hand.

  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "09:00"
      timezone: Asia/Shanghai
    open-pull-requests-limit: 3
    commit-message:
      prefix: "chore(deps)"
    groups:
      root-minor-patch:
        applies-to: version-updates
        update-types:
          - minor
          - patch

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "09:00"
      timezone: Asia/Shanghai
    open-pull-requests-limit: 3
    commit-message:
      prefix: "ci(deps)"
    groups:
      actions-minor-patch:
        applies-to: version-updates
        update-types:
          - minor
          - patch
`;

function projectBlock(item) {
  const directory = `/collections/${item.type}/${item.slug}`;
  return `
  # ${item.type}/${item.slug}: monthly grouped minor/patch updates (staggered from weekly root tooling
  # so 14+ project directories do not all open PRs and queue on branch protection in one morning).
  - package-ecosystem: npm
    directory: ${directory}
    schedule:
      interval: monthly
      time: "09:00"
      timezone: Asia/Shanghai
    open-pull-requests-limit: 2
    commit-message:
      prefix: "chore(deps)"
    groups:
      item-minor-patch:
        applies-to: version-updates
        update-types:
          - minor
          - patch
`;
}

function sortItems(items) {
  const typeRank = new Map(ITEM_TYPES.map((type, index) => [type, index]));
  return [...items].sort(
    (a, b) =>
      (typeRank.get(a.type) ?? 99) - (typeRank.get(b.type) ?? 99) ||
      a.slug.localeCompare(b.slug, 'en'),
  );
}

export function renderDependabot(items) {
  const projects = sortItems(items.filter((item) => item.hasPackageJson !== false));
  const blocks = projects.map(projectBlock).join('');
  return `${PREAMBLE}${blocks}`;
}

export function syncDependabot({ repoRoot, items }) {
  const filePath = path.join(repoRoot, '.github', 'dependabot.yml');
  const next = renderDependabot(items);
  let current = null;
  try {
    current = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  } catch {
    current = null;
  }
  if (current === next) return false;
  writeFileSync(filePath, next, 'utf8');
  return true;
}

export function isDependabotStale(content, items) {
  if (content === null) return true;
  return content.replace(/\r\n/g, '\n') !== renderDependabot(items);
}
