import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  CATEGORIES,
  CATEGORY_LABELS,
  LICENSES,
  META_KEYS,
  REPO_ROOT,
  SOURCE_TYPES,
} from '../scripts/lib/repo.mjs';
import { locales } from '../site/locales/index.mjs';

const schema = JSON.parse(
  readFileSync(path.join(REPO_ROOT, 'schema', 'template.schema.json'), 'utf8'),
);

// The schema is what editors show while meta.json is typed; the validator is what CI
// enforces. Nothing executes the schema, so this test is what keeps the two honest.
test('the JSON schema and the validator agree on every enum', () => {
  assert.deepEqual(schema.properties.category.enum, [...CATEGORIES]);
  assert.deepEqual(schema.properties.license.enum, [...LICENSES]);
  assert.deepEqual(schema.properties.source.properties.type.enum, [...SOURCE_TYPES]);
  assert.deepEqual(schema.properties.source.properties.license.enum, [...LICENSES]);
});

test('every schema property is a field the validator accepts, and vice versa', () => {
  const schemaFields = Object.keys(schema.properties).filter((name) => name !== '$schema');
  assert.deepEqual(schemaFields.sort(), [...META_KEYS].filter((name) => name !== '$schema').sort());
});

test('every required schema field is required by the validator too', () => {
  for (const field of schema.required) {
    assert.ok(META_KEYS.has(field), `schema requires unknown field ${field}`);
  }
});

test('the category taxonomy stays within 8 categories and locales label each one', () => {
  assert.ok(CATEGORIES.length <= 8, `expected at most 8 categories, got ${CATEGORIES.length}`);
  assert.deepEqual(Object.keys(CATEGORY_LABELS), [...CATEGORIES]);
  assert.ok(!CATEGORIES.includes('resume') && !CATEGORIES.includes('3d-webgl'));

  for (const locale of locales) {
    assert.deepEqual(Object.keys(locale.categories).sort(), [...CATEGORIES].sort());
  }
});

test('the template idea issue dropdown offers exactly the allowed categories', () => {
  const issueTemplate = readFileSync(
    path.join(REPO_ROOT, '.github', 'ISSUE_TEMPLATE', 'template-idea.yml'),
    'utf8',
  ).replace(/\r\n/g, '\n');
  const categorySection = issueTemplate.split('    id: category\n')[1];
  assert.ok(categorySection, 'template-idea.yml must have a category dropdown with id "category"');
  const optionsBlock = categorySection.split('      options:\n')[1].split('    validations:')[0];
  const options = [...optionsBlock.matchAll(/^\s+- ([a-z-]+)\s*$/gm)].map((m) => m[1]);
  assert.deepEqual(options, [...CATEGORIES]);
});

test('models stays optional in the schema with limits matching the validator', () => {
  assert.ok(!schema.required.includes('models'), 'models must stay optional');
  const modelsSchema = schema.properties.models;
  assert.deepEqual(
    {
      type: modelsSchema.type,
      minItems: modelsSchema.minItems,
      maxItems: modelsSchema.maxItems,
      uniqueItems: modelsSchema.uniqueItems,
      maxLength: modelsSchema.items.maxLength,
    },
    { type: 'array', minItems: 1, maxItems: 8, uniqueItems: true, maxLength: 100 },
  );
  assert.equal(modelsSchema.items.minLength, 3);
});
