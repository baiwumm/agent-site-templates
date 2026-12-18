import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const TEMPLATES_DIR = path.join(REPO_ROOT, 'templates');
export const SITE_DIR = path.join(REPO_ROOT, 'site');
export const OUTPUT_DIR = path.join(REPO_ROOT, '_site');

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CATEGORY_LABELS = Object.freeze({
  'landing-page': 'Landing page',
  portfolio: 'Portfolio',
  saas: 'SaaS',
  dashboard: 'Dashboard',
  ecommerce: 'E-commerce',
  'mobile-app': 'Mobile app',
  presentation: 'Presentation',
  resume: 'Resume',
  blog: 'Blog',
  '3d-webgl': '3D / WebGL',
  interactive: 'Interactive',
  other: 'Other',
});

export const CATEGORIES = Object.freeze(Object.keys(CATEGORY_LABELS));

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
export const PREVIEW_EXTENSIONS = Object.freeze(['.webp', '.png', '.jpg', '.jpeg', '.avif']);

export const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;
export const PREFERRED_PREVIEW_BYTES = 1024 * 1024;
export const MIN_TEXT_CHARS = 40;

const META_KEYS = new Set([
  '$schema',
  'slug',
  'title',
  'description',
  'category',
  'tags',
  'createdAt',
  'stack',
  'source',
  'license',
  'entry',
  'preview',
  'buildOutput',
  'featured',
]);

const SOURCE_KEYS = new Set(['type', 'url', 'license']);

export function isSafeRelativePath(value) {
  if (typeof value !== 'string' || value.length === 0) return false;
  if (value.includes('\\') || value.includes('\0') || value.includes(':')) return false;
  if (value.startsWith('/')) return false;
  return value.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..');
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

function validateMeta(meta, folderSlug, errors) {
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

  if (typeof meta.category !== 'string' || !CATEGORIES.includes(meta.category)) {
    errors.push(`"category" must be one of: ${CATEGORIES.join(', ')}`);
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

  validateStringArray(meta.stack, 'stack', errors, {
    minItems: 1,
    maxItems: 8,
    maxLength: 40,
  });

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

function validateRequiredTextFile(dir, fileName, errors) {
  const filePath = path.join(dir, fileName);

  if (!isFile(filePath)) {
    errors.push(`missing ${fileName}`);
    return;
  }

  const content = readFileSync(filePath, 'utf8').trim();
  if (content.length < MIN_TEXT_CHARS) {
    errors.push(`${fileName} should be substantive (at least ${MIN_TEXT_CHARS} characters)`);
  }
}

export function validateTemplate(slug, baseDir = TEMPLATES_DIR) {
  const errors = [];
  const warnings = [];
  const dir = path.join(baseDir, slug);

  if (!SLUG_RE.test(slug)) {
    errors.push('folder name must be lowercase kebab-case (a-z, 0-9, single hyphens)');
    return { slug, dir, meta: null, errors, warnings };
  }

  if (!statOrNull(dir)?.isDirectory()) {
    errors.push('template folder does not exist');
    return { slug, dir, meta: null, errors, warnings };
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
    validateMeta(meta, slug, errors);
  }

  validateRequiredTextFile(dir, 'README.md', errors);
  validateRequiredTextFile(dir, 'prompt.md', errors);

  if (meta && typeof meta.preview === 'string' && isSafeRelativePath(meta.preview)) {
    const previewPath = path.join(dir, meta.preview);
    const previewStat = statOrNull(previewPath);

    if (!previewStat?.isFile()) {
      errors.push(`preview image not found: ${meta.preview}`);
    } else if (!PREVIEW_EXTENSIONS.includes(path.extname(meta.preview).toLowerCase())) {
      // The extension error is reported by validateMeta; avoid a duplicate here.
    } else if (previewStat.size > MAX_PREVIEW_BYTES) {
      errors.push(
        `preview is ${formatBytes(previewStat.size)}; maximum is ${formatBytes(MAX_PREVIEW_BYTES)}`,
      );
    } else if (previewStat.size > PREFERRED_PREVIEW_BYTES) {
      warnings.push(
        `preview is ${formatBytes(previewStat.size)}; consider compressing to 1 MB or less`,
      );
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
      errors.push('project templates must define "scripts.build" in package.json');
    }

    if (!isFile(path.join(dir, 'package-lock.json'))) {
      errors.push('project templates must include package-lock.json');
    }
  } else if (meta && typeof meta.entry === 'string' && isSafeRelativePath(meta.entry)) {
    const entryPath = path.join(dir, meta.entry);

    if (!isFile(entryPath)) {
      errors.push(`entry file not found: ${meta.entry}`);
    }
  }

  if (!hasPackageJson && meta && 'buildOutput' in meta) {
    warnings.push('"buildOutput" is only used for templates with a package.json build step');
  }

  if (meta?.source?.type === 'adapted' && !isFile(path.join(dir, 'CREDITS.md'))) {
    errors.push('adapted templates must include CREDITS.md');
  }

  return { slug, dir, meta, errors, warnings };
}

export function listTemplateDirs(baseDir = TEMPLATES_DIR) {
  if (!statOrNull(baseDir)?.isDirectory()) {
    return [];
  }

  return readdirSync(baseDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en'));
}

export function validateRepository(baseDir = TEMPLATES_DIR) {
  const results = listTemplateDirs(baseDir).map((slug) => validateTemplate(slug, baseDir));

  return {
    count: results.length,
    results,
    errors: results.flatMap((result) => result.errors.map((message) => `${result.slug}: ${message}`)),
    warnings: results.flatMap((result) =>
      result.warnings.map((message) => `${result.slug}: ${message}`),
    ),
  };
}
