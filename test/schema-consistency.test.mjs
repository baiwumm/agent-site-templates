import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  CATEGORIES,
  LICENSES,
  META_KEYS,
  REPO_ROOT,
  SOURCE_TYPES,
} from '../scripts/lib/repo.mjs';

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
