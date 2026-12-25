import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

// Extensions that are scanned for secrets and machine-specific paths. Everything else
// (images, fonts, archives) is treated as binary and skipped.
const TEXT_EXTENSIONS = new Set([
  '.astro', '.c', '.cjs', '.cpp', '.cs', '.css', '.csv', '.go', '.h', '.htm', '.html',
  '.java', '.js', '.json', '.jsx', '.kt', '.md', '.mdx', '.mjs', '.php', '.ps1', '.py',
  '.rb', '.rs', '.scss', '.sh', '.svelte', '.svg', '.swift', '.toml', '.ts', '.tsx',
  '.txt', '.vue', '.xml', '.yaml', '.yml',
]);

const MAX_SCAN_BYTES = 2 * 1024 * 1024;
const SKIPPED_FILE_NAMES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml']);

const CONTENT_RULES = [
  { label: 'possible private key block', pattern: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/ },
  { label: 'possible GitHub token', pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b/ },
  { label: 'possible GitHub fine-grained token', pattern: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { label: 'possible npm token', pattern: /\bnpm_[A-Za-z0-9]{36}\b/ },
  { label: 'possible AWS access key', pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { label: 'possible OpenAI API key', pattern: /\b(?:sk-proj-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{48})\b/ },
  { label: 'possible Anthropic API key', pattern: /\bsk-ant-api\d{2}-[A-Za-z0-9_-]{20,}\b/ },
  { label: 'possible Google API key', pattern: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { label: 'possible Slack token', pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { label: 'local Windows user path', pattern: /(?<![A-Za-z0-9_])[A-Za-z]:[\\/]+Users[\\/]+[^\s"'`<>|]+/ },
  { label: 'local home directory path', pattern: /(?<![\w.-])\/(?:Users|home)\/[A-Za-z0-9._-]+\// },
];

/**
 * Scans the text files of one template folder. Returns one message per finding; the
 * matched value is never included so a validated log cannot leak it.
 */
export function scanTemplateContent(templateDir, { skipRoots = new Set() } = {}) {
  const findings = [];

  walk(templateDir);
  return findings;

  function walk(dir) {
    let entries;

    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relative = path.relative(templateDir, fullPath).split(path.sep).join('/');

      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue;
        if (skipRoots.has(relative.split('/')[0])) continue;
        walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;

      if (entry.name === '.env' || (entry.name.startsWith('.env.') && entry.name !== '.env.example')) {
        findings.push(`.env file must not be committed: ${relative}`);
        continue;
      }

      if (SKIPPED_FILE_NAMES.has(entry.name)) continue;

      const extension = path.extname(entry.name).toLowerCase();
      const isPlainText = extension === '' || TEXT_EXTENSIONS.has(extension);
      if (!isPlainText) continue;

      let content;
      try {
        if (statSync(fullPath).size > MAX_SCAN_BYTES) {
          findings.push(`${relative}: text file exceeds the 2 MB scan limit; reduce or split it`);
          continue;
        }
        content = readFileSync(fullPath, 'utf8');
      } catch {
        continue;
      }

      const lines = content.split(/\r?\n/);
      lines.forEach((line, index) => {
        for (const rule of CONTENT_RULES) {
          if (rule.pattern.test(line)) {
            findings.push(`${rule.label} in ${relative}:${index + 1}`);
          }
        }
      });
    }
  }
}