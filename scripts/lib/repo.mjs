import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { locales } from '../../site/locales/index.mjs';
import { scanTemplateContent } from './content-scan.mjs';
import { ITEM_TYPES } from './constants.mjs';
import { isDependabotStale } from './dependabot.mjs';
import { staleIndexBlocks } from './readme-index.mjs';
import { readImageSize } from './image-size.mjs';
import { scanTemplateClasses } from './tailwind-classes.mjs';

export { ITEM_TYPES };

export const REPO_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const COLLECTIONS_DIR = path.join(REPO_ROOT, 'collections');
export const SITE_DIR = path.join(REPO_ROOT, 'site');
export const OUTPUT_DIR = path.join(REPO_ROOT, '_site');

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// `type` (directory + URL first segment) is the delivery form. `category` is the
// sub-category inside that form, with a separate vocabulary per type.
export const CATEGORIES_BY_TYPE = Object.freeze({
  templates: Object.freeze([
    'landing-page',
    'portfolio',
    'saas',
    'dashboard',
    'ecommerce',
    'presentation',
    'blog',
    'interactive',
  ]),
  components: Object.freeze([
    'cards',
    'forms',
    'navigation',
    'overlays',
    'feedback',
    'data-display',
    'buttons',
    'widgets',
  ]),
  motion: Object.freeze([
    'text',
    'transition',
    'shader',
    'scroll',
    'data-viz',
    'loader',
    'hover',
    'intro',
  ]),
  styles: Object.freeze([]),
});

export const CATEGORY_LABELS = Object.freeze({
  'landing-page': 'Landing page',
  portfolio: 'Portfolio',
  saas: 'SaaS',
  dashboard: 'Dashboard',
  ecommerce: 'E-commerce',
  presentation: 'Presentation',
  blog: 'Blog',
  interactive: 'Interactive / 3D',
  cards: 'Cards',
  forms: 'Forms',
  navigation: 'Navigation',
  overlays: 'Overlays',
  feedback: 'Feedback',
  'data-display': 'Data display',
  buttons: 'Buttons',
  widgets: 'Widgets',
  text: 'Typography',
  transition: 'Transitions',
  shader: 'Shaders',
  scroll: 'Scroll',
  'data-viz': 'Data visualization',
  loader: 'Loaders',
  hover: 'Hover',
  intro: 'Intros',
});

export const CATEGORIES = Object.freeze([
  ...CATEGORIES_BY_TYPE.templates,
  ...CATEGORIES_BY_TYPE.components,
  ...CATEGORIES_BY_TYPE.motion,
]);

// Non-binding suggestions for meta.style (a free-form lowercase kebab-case slug so new
// aesthetics do not require a schema change). `styles` items without an explicit style
// use their own slug as the style tag.
export const SUGGESTED_STYLES = Object.freeze([
  'minimal',
  'editorial',
  'dark',
  'swiss',
  'glass',
  'luxury',
  'bento',
  'tactile',
  'aurora',
  'playful',
  'retro',
  'terminal',
  'brutalist',
  'warm',
  'warm-paper',
  'pixel',
  'cyberpunk',
  'clay',
  'isometric',
  'blueprint',
]);

export const LICENSES = Object.freeze([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  '0BSD',
  'CC0-1.0',
  'CC-BY-4.0',
  'Unlicense',
]);

export const SOURCE_TYPES = Object.freeze(['original', 'inspired-by', 'adapted']);
export const PREVIEW_EXTENSIONS = Object.freeze(['.webp', '.png', '.jpg', '.jpeg']);

export const RESERVED_SLUGS = Object.freeze(
  new Set([
    'previews',
    'prompts',
    'assets',
    'catalog',
    ...locales.map((locale) => locale.route.replace(/\/$/, '')).filter(Boolean),
  ]),
);

export const README_SHOWCASE_FILES = Object.freeze([
  { file: 'README.md', locale: 'zh' },
  { file: 'README.en.md', locale: 'en' },
]);

export const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;
export const PREFERRED_PREVIEW_BYTES = 1024 * 1024;
export const PREVIEW_WIDTH = 1440;
export const PREVIEW_HEIGHT = 900;
export const MIN_TEXT_CHARS = 40;
export const MIN_DESIGN_CHARS = 200;

export const META_KEYS = new Set([
  '$schema',
  'type',
  'slug',
  'title',
  'description',
  'i18n',
  'category',
  'style',
  'tags',
  'createdAt',
  'updatedAt',
  'stack',
  'models',
  'source',
  'license',
  'entry',
  'preview',
  'buildOutput',
  'featured',
]);

const SOURCE_KEYS = new Set(['type', 'url', 'license']);

export function itemDirFor(type, slug, baseDir = REPO_ROOT) {
  return path.join(baseDir, 'collections', type, slug);
}

export function itemId(type, slug) {
  return `${type}/${slug}`;
}

export function effectiveStyleOf(meta) {
  return meta.style ?? (meta.type === 'styles' ? meta.slug : null);
}

// Resolves a CLI target (`<type>/<slug>` or a globally unique bare `<slug>`) against
// the item folders on disk.
export function resolveItemTarget(target, baseDir = REPO_ROOT) {
  const all = listItemDirs(baseDir);
  const raw = String(target ?? '').trim();

  if (raw.includes('/')) {
    const parts = raw.split('/');
    if (parts.length !== 2 || !ITEM_TYPES.includes(parts[0]) || !SLUG_RE.test(parts[1])) {
      throw new Error(`invalid item target "${raw}"; expected <type>/<slug> or <slug>`);
    }
    const match = all.find((item) => item.type === parts[0] && item.slug === parts[1]);
    if (!match) throw new Error(`item ${raw} does not exist`);
    return match;
  }

  if (!SLUG_RE.test(raw)) {
    throw new Error(`invalid slug "${raw}"; expected lowercase kebab-case or <type>/<slug>`);
  }
  const matches = all.filter((item) => item.slug === raw);
  if (matches.length === 0) throw new Error(`no item with slug "${raw}" exists`);
  if (matches.length > 1) throw new Error(`slug "${raw}" is ambiguous; pass <type>/<slug>`);
  return matches[0];
}

const SAFE_PATH_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;

export function isSafeRelativePath(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  if (value.includes('\\') || value.includes('\0') || value.includes(':')) return false;
  if (value.startsWith('/')) return false;
  return value.split('/').every(
    (segment) =>
      segment !== '' &&
      segment !== '.' &&
      segment !== '..' &&
      SAFE_PATH_SEGMENT_RE.test(segment),
  );
}

function isHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function statOrNull(filePath) {
  try {
    return statSync(filePath);
  } catch {
    return null;
  }
}

function isFile(filePath) {
  return Boolean(statOrNull(filePath)?.isFile());
}

function findSymlinks(dir, skipDirs, relative = '') {
  const found = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const entryRelative = path.join(relative, entry.name);

    if (entry.isSymbolicLink()) {
      found.push(entryRelative);
    } else if (entry.isDirectory() && !skipDirs.has(entry.name)) {
      found.push(...findSymlinks(path.join(dir, entry.name), skipDirs, entryRelative));
    }
  }

  return found;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateStringArray(value, field, errors, options) {
  const { minItems, maxItems, pattern, itemDescription, maxLength } = options;

  if (!Array.isArray(value)) {
    errors.push(`"${field}" is required and must be an array of strings`);
    return;
  }

  if (value.length < minItems || value.length > maxItems) {
    errors.push(`"${field}" must contain ${minItems}–${maxItems} items`);
  }

  const seen = new Set();

  value.forEach((item, index) => {
    if (typeof item !== 'string' || item.trim().length === 0) {
      errors.push(`"${field}[${index}]" must be a non-empty string`);
      return;
    }

    if (item !== item.trim()) {
      errors.push(`"${field}[${index}]" must not have leading or trailing spaces`);
    }

    if (maxLength && item.length > maxLength) {
      errors.push(`"${field}[${index}]" must be at most ${maxLength} characters`);
    }

    if (pattern && !pattern.test(item)) {
      errors.push(`"${field}[${index}]" must be ${itemDescription}`);
    }

    if (seen.has(item)) {
      errors.push(`"${field}" contains duplicate value "${item}"`);
    }

    seen.add(item);
  });
}

function validateMeta(meta, folderSlug, folderType, errors) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
    errors.push('meta.json must contain a JSON object');
    return;
  }

  for (const key of Object.keys(meta)) {
    if (!META_KEYS.has(key)) {
      errors.push(`unknown field "meta.${key}"`);
    }
  }

  if ('$schema' in meta && (typeof meta.$schema !== 'string' || meta.$schema.trim().length === 0)) {
    errors.push('"$schema" must be a non-empty string when present');
  }

  if (!ITEM_TYPES.includes(meta.type)) {
    errors.push(`"type" must be one of: ${ITEM_TYPES.join(', ')}`);
  } else if (meta.type !== folderType) {
    errors.push(`"type" ("${meta.type}") must match the containing directory ("${folderType}")`);
  }

  const effectiveType = ITEM_TYPES.includes(folderType) ? folderType : meta.type;

  if (typeof meta.slug !== 'string' || !SLUG_RE.test(meta.slug)) {
    errors.push('"slug" must be lowercase kebab-case (a-z, 0-9, single hyphens)');
  } else if (meta.slug !== folderSlug) {
    errors.push(`"slug" must match the folder name "${folderSlug}"`);
  }

  if (typeof meta.title !== 'string') {
    errors.push('"title" is required and must be a string');
  } else if (meta.title !== meta.title.trim()) {
    errors.push('"title" must not have leading or trailing spaces');
  } else if (meta.title.length < 2 || meta.title.length > 80) {
    errors.push('"title" must be 2–80 characters');
  }

  if (typeof meta.description !== 'string') {
    errors.push('"description" is required and must be a string');
  } else if (meta.description !== meta.description.trim()) {
    errors.push('"description" must not have leading or trailing spaces');
  } else if (meta.description.length < 20 || meta.description.length > 240) {
    errors.push('"description" must be 20–240 characters');
  }

  if ('i18n' in meta) {
    if (meta.i18n === null || typeof meta.i18n !== 'object' || Array.isArray(meta.i18n)) {
      errors.push('"i18n" must be an object with a "zh" entry');
    } else {
      for (const key of Object.keys(meta.i18n)) {
        if (key !== 'zh') {
          errors.push(`unknown field "i18n.${key}" (only "zh" is supported; root title/description are the English default)`);
        }
      }
      const zh = meta.i18n.zh;
      if (zh === null || typeof zh !== 'object' || Array.isArray(zh)) {
        errors.push('"i18n.zh" is required and must be an object with "title" and "description"');
      } else {
        for (const key of Object.keys(zh)) {
          if (key !== 'title' && key !== 'description') errors.push(`unknown field "i18n.zh.${key}"`);
        }
        if (typeof zh.title !== 'string') {
          errors.push('"i18n.zh.title" is required and must be a string');
        } else if (zh.title !== zh.title.trim()) {
          errors.push('"i18n.zh.title" must not have leading or trailing spaces');
        } else if (zh.title.length < 2 || zh.title.length > 80) {
          errors.push('"i18n.zh.title" must be 2–80 characters');
        }

        if (typeof zh.description !== 'string') {
          errors.push('"i18n.zh.description" is required and must be a string');
        } else if (zh.description !== zh.description.trim()) {
          errors.push('"i18n.zh.description" must not have leading or trailing spaces');
        } else if (zh.description.length < 20 || zh.description.length > 240) {
          errors.push('"i18n.zh.description" must be 20–240 characters');
        }
      }
    }
  }

  if (effectiveType === 'styles') {
    if ('category' in meta && (typeof meta.category !== 'string' || !SLUG_RE.test(meta.category))) {
      errors.push('"category" is optional for styles and must be lowercase kebab-case when present');
    }
  } else if (typeof meta.category !== 'string' || !CATEGORIES_BY_TYPE[effectiveType]?.includes(meta.category)) {
    errors.push(
      `"category" for ${effectiveType} must be one of: ${(CATEGORIES_BY_TYPE[effectiveType] ?? []).join(', ')}`,
    );
  }

  if (effectiveType === 'styles' && !('style' in meta)) {
    // Optional for styles; defaults to meta.slug at build time.
  } else if (typeof meta.style !== 'string' || !SLUG_RE.test(meta.style)) {
    errors.push('"style" must be a lowercase kebab-case style slug (e.g. "swiss", "warm-paper")');
  }

  validateStringArray(meta.tags, 'tags', errors, {
    minItems: 1,
    maxItems: 8,
    pattern: SLUG_RE,
    itemDescription: 'lowercase kebab-case',
  });

  if (!isValidDate(meta.createdAt)) {
    errors.push('"createdAt" must be a valid date in YYYY-MM-DD format');
  }

  if ('updatedAt' in meta) {
    if (!isValidDate(meta.updatedAt)) {
      errors.push('"updatedAt" must be a valid date in YYYY-MM-DD format');
    } else if (isValidDate(meta.createdAt) && meta.updatedAt < meta.createdAt) {
      errors.push('"updatedAt" must not be earlier than "createdAt"');
    }
  }

  validateStringArray(meta.stack, 'stack', errors, {
    minItems: 1,
    maxItems: 8,
    maxLength: 40,
  });

  if ('models' in meta) {
    const modelItemPattern = /^[^:\s][^:]*:\S/;
    validateStringArray(meta.models, 'models', errors, {
      minItems: 1,
      maxItems: 8,
      maxLength: 100,
      pattern: modelItemPattern,
      itemDescription: 'in host:model format (non-empty host and model, starting with non-space characters)',
    });

    if (Array.isArray(meta.models)) {
      meta.models.forEach((item, index) => {
        if (typeof item !== 'string' || !modelItemPattern.test(item)) return;
        if (item.slice(0, item.indexOf(':')).endsWith(' ')) {
          errors.push(`"models[${index}]" must not have a space before the colon ("host:model")`);
        }
      });
    }
  }

  if (typeof meta.license !== 'string' || !LICENSES.includes(meta.license)) {
    errors.push(`"license" must be one of: ${LICENSES.join(', ')}`);
  }

  if (typeof meta.entry !== 'string' || !isSafeRelativePath(meta.entry)) {
    errors.push('"entry" must be a safe relative path (no leading slash, backslashes, ".", or "..")');
  }

  if (typeof meta.preview !== 'string' || !isSafeRelativePath(meta.preview)) {
    errors.push('"preview" must be a safe relative path (no leading slash, backslashes, ".", or "..")');
  } else if (!PREVIEW_EXTENSIONS.includes(path.extname(meta.preview).toLowerCase())) {
    errors.push(`"preview" must use one of these extensions: ${PREVIEW_EXTENSIONS.join(', ')}`);
  }

  if ('buildOutput' in meta) {
    if (typeof meta.buildOutput !== 'string' || !isSafeRelativePath(meta.buildOutput)) {
      errors.push('"buildOutput" must be a safe relative directory path');
    } else if (meta.buildOutput === 'node_modules' || meta.buildOutput.startsWith('node_modules/')) {
      errors.push('"buildOutput" cannot be node_modules');
    }
  }

  if ('featured' in meta && typeof meta.featured !== 'boolean') {
    errors.push('"featured" must be a boolean when present');
  }

  if (!meta.source || typeof meta.source !== 'object' || Array.isArray(meta.source)) {
    errors.push('"source" is required and must be an object');
    return;
  }

  const source = meta.source;

  for (const key of Object.keys(source)) {
    if (!SOURCE_KEYS.has(key)) {
      errors.push(`unknown field "source.${key}"`);
    }
  }

  if (!SOURCE_TYPES.includes(source.type)) {
    errors.push(`"source.type" must be one of: ${SOURCE_TYPES.join(', ')}`);
  }

  const hasUrl = 'url' in source;
  const hasLicense = 'license' in source;

  if (hasUrl && !isHttpUrl(source.url)) {
    errors.push('"source.url" must be a valid http(s) URL');
  }

  if (hasLicense && !LICENSES.includes(source.license)) {
    errors.push(`"source.license" must be one of: ${LICENSES.join(', ')}`);
  }

  if (source.type === 'original' && (hasUrl || hasLicense)) {
    errors.push('"source.url" and "source.license" must be omitted when source.type is "original"');
  }

  if (source.type === 'inspired-by' && !hasUrl) {
    errors.push('"source.url" is required when source.type is "inspired-by"');
  }

  if (source.type === 'adapted') {
    if (!hasUrl) errors.push('"source.url" is required when source.type is "adapted"');
    if (!hasLicense) errors.push('"source.license" is required when source.type is "adapted"');
  }
}

const PLACEHOLDER_PATTERNS = [
  /Replace this scaffold/i,
  /^>\s*TODO:/m,
  /^TODO\s*$/m,
];

function validateRequiredTextFile(dir, fileName, errors, minChars = MIN_TEXT_CHARS) {
  const filePath = path.join(dir, fileName);

  if (!isFile(filePath)) {
    errors.push(`missing ${fileName}`);
    return;
  }

  const content = readFileSync(filePath, 'utf8').trim();
  if (content.length < minChars) {
    errors.push(`${fileName} should be substantive (at least ${minChars} characters)`);
  }
  if (PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(content))) {
    errors.push(`${fileName} still contains unfilled scaffold placeholders; replace all TODO sections`);
  }
}

const ALLOWED_TOKEN_DOLLAR_KEYS = new Set([
  '$type',
  '$value',
  '$description',
  '$extensions',
  '$deprecated',
]);

function validateStyleTokens(dir, errors) {
  const tokensPath = path.join(dir, 'tokens.json');
  if (!isFile(tokensPath)) {
    errors.push('styles must include tokens.json');
    return;
  }

  let tokens;
  try {
    tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));
  } catch (error) {
    errors.push(`tokens.json is not valid JSON: ${error.message}`);
    return;
  }

  if (!tokens || typeof tokens !== 'object' || Array.isArray(tokens)) {
    errors.push('tokens.json must contain a JSON object');
    return;
  }

  const colorValues = [];

  const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  function visitGroup(group, groupPath, inheritedType) {
    const entries = Object.entries(group);
    for (const [key] of entries) {
      if (key.startsWith('$')) {
        if (!ALLOWED_TOKEN_DOLLAR_KEYS.has(key)) {
          errors.push(`tokens.json has unknown token property "${key}" at ${groupPath || '(root)'}`);
        }
      } else if (groupPath === '') {
        // Root keys are group names, checked below.
      }
    }

    const groupType = group.$type ?? inheritedType;
    if (group.$type !== undefined && typeof group.$type !== 'string') {
      errors.push(`tokens.json "$type" at ${groupPath || '(root)'} must be a string`);
    }

    let childCount = 0;
    for (const [key, value] of entries) {
      if (key.startsWith('$')) continue;
      childCount += 1;
      const childPath = groupPath ? `${groupPath}.${key}` : key;
      if (!isPlainObject(value)) {
        errors.push(`tokens.json "${childPath}" must be a group or a DTCG token object with "$value"`);
        continue;
      }
      if ('$value' in value) {
        for (const key2 of Object.keys(value)) {
          if (key2.startsWith('$') && !ALLOWED_TOKEN_DOLLAR_KEYS.has(key2)) {
            errors.push(`tokens.json has unknown token property "${key2}" at "${childPath}"`);
          } else if (!key2.startsWith('$')) {
            errors.push(`tokens.json token "${childPath}" must not also contain child tokens ("${key2}")`);
          }
        }
        const tokenType = value.$type ?? groupType;
        if (value.$value === undefined || value.$value === null || value.$value === '') {
          errors.push(`tokens.json token "${childPath}" has an empty "$value"`);
        }
        if (tokenType === 'color') {
          if (typeof value.$value !== 'string') {
            errors.push(`tokens.json color token "${childPath}" "$value" must be a CSS color string`);
          } else {
            colorValues.push({ path: childPath, value: value.$value });
          }
        }
      } else {
        if (Object.keys(value).length === 0) {
          errors.push(`tokens.json group "${childPath}" must not be empty`);
        }
        visitGroup(value, childPath, groupType);
      }
    }

    if (childCount === 0 && groupPath !== '') {
      errors.push(`tokens.json group "${groupPath}" must contain at least one token`);
    }
  }

  visitGroup(tokens, '', undefined);

  if (colorValues.length === 0) {
    errors.push('styles tokens.json must define at least one color token under "color"');
    return;
  }

  const designPath = path.join(dir, 'DESIGN.md');
  if (isFile(designPath)) {
    const normalize = (value) => value.replace(/\s+/g, '').toLowerCase();
    const designNormalized = normalize(readFileSync(designPath, 'utf8'));
    for (const { path: tokenPath, value } of colorValues) {
      if (!designNormalized.includes(normalize(value))) {
        errors.push(`color token "${tokenPath}" value "${value}" is not declared in DESIGN.md`);
      }
    }
  }
}

export function validateItem({ type = 'templates', slug, baseDir = REPO_ROOT, previewOptional = false } = {}) {
  const errors = [];
  const warnings = [];
  const dir = path.join(baseDir, 'collections', type, slug);

  if (!ITEM_TYPES.includes(type)) {
    errors.push(`folder parent "${type}" is not one of: ${ITEM_TYPES.join(', ')}`);
    return { type, slug, id: itemId(type, slug), dir, meta: null, hasPackageJson: false, errors, warnings };
  }

  if (!SLUG_RE.test(slug)) {
    errors.push('folder name must be lowercase kebab-case (a-z, 0-9, single hyphens)');
    return { type, slug, id: itemId(type, slug), dir, meta: null, hasPackageJson: false, errors, warnings };
  }

  if (!statOrNull(dir)?.isDirectory()) {
    errors.push('item folder does not exist');
    return { type, slug, id: itemId(type, slug), dir, meta: null, hasPackageJson: false, errors, warnings };
  }

  if (RESERVED_SLUGS.has(slug)) {
    errors.push(`"${slug}" is reserved for the generated site; choose another slug`);
  }

  let meta = null;
  const metaPath = path.join(dir, 'meta.json');

  if (!isFile(metaPath)) {
    errors.push('missing meta.json');
  } else {
    try {
      meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    } catch (error) {
      errors.push(`meta.json is not valid JSON: ${error.message}`);
    }
  }

  if (meta) {
    validateMeta(meta, slug, type, errors);
  }

  validateRequiredTextFile(dir, 'README.md', errors);
  validateRequiredTextFile(dir, 'prompt.md', errors);

  if (type === 'styles') {
    validateRequiredTextFile(dir, 'DESIGN.md', errors, MIN_DESIGN_CHARS);
    validateStyleTokens(dir, errors);
  }

  if (meta && typeof meta.preview === 'string' && isSafeRelativePath(meta.preview)) {
    const previewPath = path.join(dir, meta.preview);
    const previewStat = statOrNull(previewPath);

    if (!previewStat?.isFile()) {
      if (previewOptional) {
        warnings.push(
          `preview image not found: ${meta.preview} (it will be captured by "npm run screenshot -- --slug ${type}/${slug}")`,
        );
      } else {
        errors.push(`preview image not found: ${meta.preview}`);
      }
    } else if (!PREVIEW_EXTENSIONS.includes(path.extname(meta.preview).toLowerCase())) {
      // The extension error is reported by validateMeta; avoid a duplicate here.
    } else {
      if (previewStat.size > MAX_PREVIEW_BYTES) {
        errors.push(
          `preview is ${formatBytes(previewStat.size)}; maximum is ${formatBytes(MAX_PREVIEW_BYTES)}`,
        );
      } else if (previewStat.size > PREFERRED_PREVIEW_BYTES) {
        warnings.push(
          `preview is ${formatBytes(previewStat.size)}; consider compressing to 1 MB or less`,
        );
      }

      const size = readImageSize(readFileSync(previewPath));

      if (!size) {
        errors.push(
          `could not read the dimensions of ${meta.preview}; previews must be a valid ${PREVIEW_WIDTH}×${PREVIEW_HEIGHT} image`,
        );
      } else if (size.width !== PREVIEW_WIDTH || size.height !== PREVIEW_HEIGHT) {
        errors.push(
          `preview must be ${PREVIEW_WIDTH}×${PREVIEW_HEIGHT} (found ${size.width}×${size.height})`,
        );
      }
    }
  }

  const packagePath = path.join(dir, 'package.json');
  const packageStat = statOrNull(packagePath);
  const hasPackageJson = Boolean(packageStat?.isFile());

  if (hasPackageJson) {
    let pkg = null;

    try {
      pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
    } catch (error) {
      errors.push(`package.json is not valid JSON: ${error.message}`);
    }

    if (pkg && (typeof pkg.scripts !== 'object' || pkg.scripts === null || typeof pkg.scripts.build !== 'string' || pkg.scripts.build.trim().length === 0)) {
      errors.push('project items must define "scripts.build" in package.json');
    }

    if (!isFile(path.join(dir, 'package-lock.json'))) {
      errors.push('project items must include package-lock.json');
    }
  } else if (meta && typeof meta.entry === 'string' && isSafeRelativePath(meta.entry)) {
    const entryPath = path.join(dir, meta.entry);

    if (!isFile(entryPath)) {
      errors.push(`entry file not found: ${meta.entry}`);
    }
  }

  if (!hasPackageJson && meta && 'buildOutput' in meta) {
    errors.push('"buildOutput" is only allowed for project items with a package.json build step');
  }

  if (meta?.source?.type === 'adapted') {
    validateRequiredTextFile(dir, 'CREDITS.md', errors, 20);
  }

  if (
    meta &&
    typeof meta.license === 'string' &&
    LICENSES.includes(meta.license) &&
    meta.license !== 'MIT'
  ) {
    const hasLicenseFile = readdirSync(dir).some(
      (name) =>
        /^LICENSE(?:[.-]|$)/i.test(name) &&
        isFile(path.join(dir, name)) &&
        statSync(path.join(dir, name)).size >= 200,
    );

    if (!hasLicenseFile) {
      errors.push(
        `items licensed as ${meta.license} must include a LICENSE file with the full license text`,
      );
    }
  }

  // node_modules (local installs) and the build output are not part of the item source.
  const skipDirs = new Set(['node_modules', '.git']);
  if (meta && typeof meta.buildOutput === 'string' && isSafeRelativePath(meta.buildOutput)) {
    skipDirs.add(meta.buildOutput.split('/')[0]);
  }

  for (const link of findSymlinks(dir, skipDirs)) {
    errors.push(`symlinks are not allowed in an item: ${link.split(path.sep).join('/')}`);
  }

  for (const finding of scanTemplateContent(dir, { skipRoots: skipDirs })) {
    errors.push(finding);
  }

  const seenClasses = new Set();
  for (const issue of scanTemplateClasses(dir, { skipDirectories: [...skipDirs] })) {
    const key = `${issue.file}\0${issue.found}\0${issue.replacement}`;
    if (seenClasses.has(key)) continue;
    seenClasses.add(key);
    errors.push(
      `non-canonical Tailwind class "${issue.found}" in ${issue.file}; use "${issue.replacement}"`,
    );
  }

  return {
    type,
    slug,
    id: itemId(type, slug),
    dir,
    meta,
    hasPackageJson,
    errors,
    warnings,
  };
}

export function listItemDirs(baseDir = REPO_ROOT) {
  const found = [];

  for (const type of ITEM_TYPES) {
    const typeDir = path.join(baseDir, 'collections', type);
    if (!statOrNull(typeDir)?.isDirectory()) continue;

    for (const entry of readdirSync(typeDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
      found.push({
        type,
        slug: entry.name,
        id: itemId(type, entry.name),
        dir: path.join(typeDir, entry.name),
      });
    }
  }

  return found.sort((a, b) => a.type.localeCompare(b.type, 'en') || a.slug.localeCompare(b.slug, 'en'));
}

export function validateRepository({
  baseDir = REPO_ROOT,
  checkReadmeIndex = baseDir === REPO_ROOT,
  readmeDir = REPO_ROOT,
  checkDependabot = baseDir === REPO_ROOT,
  previewOptionalSlugs = [],
} = {}) {
  const optionalPreviews = new Set(previewOptionalSlugs);
  const results = listItemDirs(baseDir).map(({ type, slug }) =>
    validateItem({
      type,
      slug,
      baseDir,
      previewOptional: optionalPreviews.has(slug) || optionalPreviews.has(itemId(type, slug)),
    }),
  );
  const repositoryErrors = [];

  const bySlug = new Map();
  for (const result of results) {
    const list = bySlug.get(result.slug) ?? [];
    list.push(result.id);
    bySlug.set(result.slug, list);
  }
  for (const [slug, ids] of bySlug) {
    if (ids.length > 1) {
      repositoryErrors.push(
        `slug "${slug}" is used by multiple items (${ids.join(', ')}); slugs must be globally unique`,
      );
    }
  }

  if (checkReadmeIndex) {
    const records = results
      .filter((result) => result.meta)
      .map((result) => ({ ...result.meta, type: result.meta.type ?? result.type }));

    if (records.length === results.length) {
      for (const { file, locale } of README_SHOWCASE_FILES) {
        const filePath = path.join(readmeDir, file);
        const content = isFile(filePath) ? readFileSync(filePath, 'utf8') : null;

        if (content === null) {
          repositoryErrors.push(`${file} is missing, so the README showcase cannot be checked`);
          continue;
        }

        const stale = staleIndexBlocks(content, records, locale);
        if (stale.length > 0) {
          repositoryErrors.push(
            `${file} template index (${stale.join(', ')}) is out of date; run "npm run sync" to regenerate it`,
          );
        }
      }
    }
  }

  if (checkDependabot) {
    const dependabotPath = path.join(readmeDir, '.github', 'dependabot.yml');
    const content = isFile(dependabotPath) ? readFileSync(dependabotPath, 'utf8') : null;
    if (isDependabotStale(content, results)) {
      repositoryErrors.push(
        '.github/dependabot.yml is out of date with project item directories; run "npm run sync" to regenerate it',
      );
    }
  }

  const resultErrors = results.flatMap((result) =>
    result.errors.map((message) => `${result.id}: ${message}`),
  );

  return {
    count: results.length,
    results,
    repositoryErrors,
    errors: [...repositoryErrors, ...resultErrors],
    warnings: results.flatMap((result) =>
      result.warnings.map((message) => `${result.id}: ${message}`),
    ),
  };
}
