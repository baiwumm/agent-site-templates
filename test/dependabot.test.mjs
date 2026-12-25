import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { isDependabotStale, renderDependabot } from '../scripts/lib/dependabot.mjs';
import { REPO_ROOT, validateRepository } from '../scripts/lib/repo.mjs';

test('dependabot lists each project item under /collections/<type>/<slug>', () => {
  const yaml = renderDependabot([
    { type: 'templates', slug: 'zeta-site', hasPackageJson: true },
    { type: 'components', slug: 'alpha-card', hasPackageJson: true },
    { type: 'motion', slug: 'static-shader', hasPackageJson: false },
    { type: 'styles', slug: 'swiss', hasPackageJson: true },
  ]);

  assert.match(yaml, /directory: \/collections\/components\/alpha-card/);
  assert.match(yaml, /directory: \/collections\/templates\/zeta-site/);
  assert.match(yaml, /directory: \/collections\/styles\/swiss/);
  assert.doesNotMatch(yaml, /static-shader/);

  // Sorted by ITEM_TYPES order (templates, components, motion, styles), then slug.
  const alphaIndex = yaml.indexOf('/collections/components/alpha-card');
  const swissIndex = yaml.indexOf('/collections/styles/swiss');
  const zetaIndex = yaml.indexOf('/collections/templates/zeta-site');
  assert.ok(zetaIndex < alphaIndex && alphaIndex < swissIndex);
});

test('the committed .github/dependabot.yml matches the current repository scan', () => {
  const report = validateRepository({ checkReadmeIndex: false });
  assert.deepEqual(report.errors, []);
  const content = readFileSync(path.join(REPO_ROOT, '.github', 'dependabot.yml'), 'utf8');
  assert.equal(isDependabotStale(content, report.results), false);
});
