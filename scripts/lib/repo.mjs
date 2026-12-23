import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { locales } from '../../site/locales/index.mjs';
import { scanTemplateContent } from './content-scan.mjs';
import { hasIndexBlocks, staleIndexBlocks } from './readme-index.mjs';
import { readImageSize } from './image-size.mjs';
import { scanTemplateClasses } from './tailwind-classes.mjs';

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

// Demos live at /<slug> on the site root, so these names would collide with generated paths.
export const RESERVED_SLUGS = Object.freeze(
  new Set([
    'templates',
    'previews',
    'assets',
    ...locales.map((locale) => locale.route.replace(/\/$/, '')).filter(Boolean),
  ]),
);

// Root READMEs that carry the generated template index, kept in sync with templates/.
export const README_INDEX_FILES = Object.freeze([
  { file: 'README.md', locale: 'en' },
  { file: 'README.zh-CN.md', locale: 'zh' },
]);

export const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;
export const PREFERRED_PREVIEW_BYTES = 1024 * 1024;
export const PREVIEW_WIDTH = 1440;
export const PREVIEW_HEIGHT = 900;
export const MIN_TEXT_CHARS = 40;

export const META_KEYS = new Set([
  '$schema',
  'slug',
  'title',
  'description',
  'category',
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

export function validateTemplate(slug, baseDir = TEMPLATES_DIR, { previewOptional = false } = {}) {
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
    validateMeta(meta, slug, errors);
  }

  validateRequiredTextFile(dir, 'README.md', errors);
  validateRequiredTextFile(dir, 'prompt.md', errors);

  if (meta && typeof meta.preview === 'string' && isSafeRelativePath(meta.preview)) {
    const previewPath = path.join(dir, meta.preview);
    const previewStat = statOrNull(previewPath);

    if (!previewStat?.isFile()) {
      if (previewOptional) {
        warnings.push(
          `preview image not found: ${meta.preview} (it will be captured by "npm run screenshot -- --slug ${slug}")`,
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
        warnings.push(
          `could not read the dimensions of ${meta.preview}; previews must be ${PREVIEW_WIDTH}×${PREVIEW_HEIGHT}`,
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

  if (
    meta &&
    typeof meta.license === 'string' &&
    LICENSES.includes(meta.license) &&
    meta.license !== 'MIT'
  ) {
    const hasLicenseFile = readdirSync(dir).some(
      (name) => /^LICENSE(?:[.-]|$)/i.test(name) && isFile(path.join(dir, name)),
    );

    if (!hasLicenseFile) {
      errors.push(
        `templates licensed as ${meta.license} must include a LICENSE file with the full license text`,
      );
    }
  }

  // node_modules (local installs) and the build output are not part of the template source.
  const skipDirs = new Set(['node_modules', '.git']);
  if (meta && typeof meta.buildOutput === 'string' && isSafeRelativePath(meta.buildOutput)) {
    skipDirs.add(meta.buildOutput.split('/')[0]);
  }

  for (const link of findSymlinks(dir, skipDirs)) {
    errors.push(`symlinks are not allowed in a template: ${link.split(path.sep).join('/')}`);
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

export function validateRepository({
  baseDir = TEMPLATES_DIR,
  checkReadmeIndex = baseDir === TEMPLATES_DIR,
  readmeDir = REPO_ROOT,
  previewOptionalSlugs = [],
} = {}) {
  const optionalPreviews = new Set(previewOptionalSlugs);
  const results = listTemplateDirs(baseDir).map((slug) =>
    validateTemplate(slug, baseDir, { previewOptional: optionalPreviews.has(slug) }),
  );
  const repositoryErrors = [];

  if (checkReadmeIndex) {
    const indexes = README_INDEX_FILES.map(({ file, locale }) => ({
      file,
      locale,
      content: isFile(path.join(readmeDir, file))
        ? readFileSync(path.join(readmeDir, file), 'utf8')
        : null,
    }));
    const existingSlugs = new Set(results.map((result) => result.slug));
    const records = results.filter((result) => result.meta).map((result) => result.meta);

    for (const result of results) {
      for (const { file, content } of indexes) {
        if (content === null) {
          result.errors.push(`${file} is missing, so the template table cannot be checked`);
        } else if (!hasIndexBlocks(content) && !content.includes(`templates/${result.slug}/`)) {
          result.errors.push(`${file} has no row for templates/${result.slug}/; add it to the template table`);
        }
      }
    }

    for (const { file, content, locale } of indexes) {
      if (content === null) continue;

      // Files with the generated markers are compared against freshly rendered output;
      // files without them fall back to the legacy row-presence check above.
      if (hasIndexBlocks(content)) {
        const stale = staleIndexBlocks(content, records, locale);

        if (stale.length > 0) {
          repositoryErrors.push(
            `${file} template index (${stale.join(', ')}) is out of date; run "npm run sync" to regenerate it`,
          );
        }
      }

      const listed = new Set(
        [...content.matchAll(/(?<![A-Za-z0-9_-])templates\/([a-z0-9]+(?:-[a-z0-9]+)*)\//g)].map(
          (match) => match[1],
        ),
      );

      for (const slug of [...listed].sort()) {
        if (!existingSlugs.has(slug)) {
          repositoryErrors.push(
            `${file} lists templates/${slug}/, but that template does not exist; remove the stale row`,
          );
        }
      }
    }
  }

  const resultErrors = results.flatMap((result) =>
    result.errors.map((message) => `${result.slug}: ${message}`),
  );

  return {
    count: results.length,
    results,
    repositoryErrors,
    errors: [...repositoryErrors, ...resultErrors],
    warnings: results.flatMap((result) =>
      result.warnings.map((message) => `${result.slug}: ${message}`),
    ),
  };
}
