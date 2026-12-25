import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  CATEGORIES,
  CATEGORIES_BY_TYPE,
  CATEGORY_LABELS,
  ITEM_TYPES,
  LICENSES,
  META_KEYS,
  REPO_ROOT,
  SOURCE_TYPES,
} from '../scripts/lib/repo.mjs';
import { defaultLocale, locales } from '../site/locales/index.mjs';

const schema = JSON.parse(
  readFileSync(path.join(REPO_ROOT, 'schema', 'template.schema.json'), 'utf8'),
);

test('every locale provides display labels for style slugs', () => {
  for (const locale of locales) {
    const labels = locale.styleLabels ?? {};
    assert.ok(Object.keys(labels).length > 0, `${locale.code} styleLabels must not be empty`);
    for (const [slug, label] of Object.entries(labels)) {
      assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${locale.code} style key "${slug}" must be kebab-case`);
      assert.ok(typeof label === 'string' && label.trim().length > 0, `${locale.code} style label for "${slug}" is empty`);
    }
  }
});

test('Chinese is the default locale at the site root and English lives under /en/', () => {
  assert.equal(defaultLocale.code, 'zh');
  assert.equal(defaultLocale.route, '');
  assert.equal(locales.find((locale) => locale.code === 'en')?.route, 'en/');
});

// The schema is what editors show while meta.json is typed; the validator is what CI
// enforces. Nothing executes the schema, so this test is what keeps the two honest.
test('the JSON schema and the validator agree on every enum', () => {
  assert.deepEqual(schema.properties.type.enum, [...ITEM_TYPES]);
  assert.deepEqual(schema.properties.license.enum, [...LICENSES]);
  assert.deepEqual(schema.properties.source.properties.type.enum, [...SOURCE_TYPES]);
  assert.deepEqual(schema.properties.source.properties.license.enum, [...LICENSES]);

  for (const rule of schema.allOf) {
    const type = rule.if.properties.type.const;
    assert.ok(ITEM_TYPES.includes(type), `schema allOf targets unknown type ${type}`);
    assert.ok(rule.then.required.includes('category'), `${type} must require category in schema`);
    assert.deepEqual(rule.then.properties.category.enum, [...CATEGORIES_BY_TYPE[type]]);
  }

  for (const type of ['templates', 'components', 'motion']) {
    assert.ok(
      schema.allOf.some((rule) => rule.if.properties.type.const === type),
      `schema must constrain category for ${type}`,
    );
  }
  assert.ok(!schema.allOf.some((rule) => rule.if.properties.type.const === 'styles'));
});

test('every schema property is a field the validator accepts, and vice versa', () => {
  const schemaFields = Object.keys(schema.properties).filter((name) => name !== '$schema');
  assert.deepEqual(schemaFields.sort(), [...META_KEYS].filter((name) => name !== '$schema').sort());
});

test('every required schema field is a known meta key, and type/style are required', () => {
  for (const field of schema.required) {
    assert.ok(META_KEYS.has(field), `schema requires unknown field ${field}`);
  }
  assert.ok(schema.required.includes('type'));
  assert.ok(schema.required.includes('style'));
  assert.ok(!schema.required.includes('category'), 'category is required per type, not for styles');
});

test('each type keeps a bounded category vocabulary and locales label every category and type', () => {
  for (const type of ITEM_TYPES) {
    assert.ok(
      CATEGORIES_BY_TYPE[type].length <= 12,
      `${type} has too many categories: ${CATEGORIES_BY_TYPE[type].length}`,
    );
  }
  assert.deepEqual(CATEGORIES, [
    ...CATEGORIES_BY_TYPE.templates,
    ...CATEGORIES_BY_TYPE.components,
    ...CATEGORIES_BY_TYPE.motion,
  ]);
  assert.equal(new Set(CATEGORIES).size, CATEGORIES.length, 'category slugs must not collide across types');
  assert.ok(!CATEGORIES_BY_TYPE.templates.includes('resume') && !CATEGORIES_BY_TYPE.templates.includes('3d-webgl'));

  for (const category of CATEGORIES) {
    assert.ok(CATEGORY_LABELS[category], `missing CATEGORY_LABELS entry for ${category}`);
  }

  for (const locale of locales) {
    assert.deepEqual(Object.keys(locale.categories).sort(), [...CATEGORIES].sort());
    assert.deepEqual(Object.keys(locale.typeLabels), [...ITEM_TYPES]);
    assert.deepEqual(Object.keys(locale.messages.types), [...ITEM_TYPES]);
  }
});

test('the idea issue form offers exactly the allowed item types', () => {
  const issueTemplate = readFileSync(
    path.join(REPO_ROOT, '.github', 'ISSUE_TEMPLATE', 'template-idea.yml'),
    'utf8',
  ).replace(/\r\n/g, '\n');
  const typeSection = issueTemplate.split('    id: type\n')[1];
  assert.ok(typeSection, 'template-idea.yml must have a type dropdown with id "type"');
  const optionsBlock = typeSection.split('      options:\n')[1].split('    validations:')[0];
  const options = [...optionsBlock.matchAll(/^\s+- ([a-z-]+)\s*$/gm)].map((m) => m[1]);
  assert.deepEqual(options, [...ITEM_TYPES]);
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
