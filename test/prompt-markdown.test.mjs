import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseInlineTokens, parsePromptMarkdown } from '../site/prompt-markdown.js';

test('parseInlineTokens handles bold, code spans and renders links as plain label text', () => {
  const tokens = parseInlineTokens('Run **npm ci** first, then see `docs/template-spec.md` or [the policy](https://example.com/x).');
  assert.deepEqual(tokens, [
    { type: 'text', text: 'Run ' },
    { type: 'strong', text: 'npm ci' },
    { type: 'text', text: ' first, then see ' },
    { type: 'code', text: 'docs/template-spec.md' },
    { type: 'text', text: ' or the policy.' },
  ]);

  const mixed = parseInlineTokens('**bold** and `a * b` and `**not bold**` and [link](https://evil.example)');
  assert.deepEqual(mixed, [
    { type: 'strong', text: 'bold' },
    { type: 'text', text: ' and ' },
    { type: 'code', text: 'a * b' },
    { type: 'text', text: ' and ' },
    { type: 'code', text: '**not bold**' },
    { type: 'text', text: ' and link' },
  ]);
});

test('parsePromptMarkdown folds multi-line numbered items, bullets and quotes', () => {
  const md = [
    '# Title',
    '',
    '> **Note.** This brief was',
    '> written afterwards.',
    '',
    '1. **Header** — sticky 56px,',
    '   transparent until scrolled.',
    '2. Second item',
    '',
    '- First bullet',
    '  continued on next line',
    '- Second bullet',
    '',
    'Closing paragraph line one',
    'line two.',
  ].join('\n');

  assert.deepEqual(parsePromptMarkdown(md), [
    { type: 'heading', depth: 1, text: 'Title' },
    { type: 'quote', text: '**Note.** This brief was written afterwards.' },
    { type: 'ol', items: ['**Header** — sticky 56px, transparent until scrolled.', 'Second item'] },
    { type: 'ul', items: ['First bullet continued on next line', 'Second bullet'] },
    { type: 'p', text: 'Closing paragraph line one line two.' },
  ]);
});

test('parsePromptMarkdown keeps fenced code raw, strips table separators, and never executes HTML', () => {
  const md = [
    '## Code & table',
    '```bash',
    'npm run build',
    '# not a heading inside code',
    '```',
    '',
    '| Col | Value |',
    '| --- | --- |',
    '| size | 12px |',
    '',
    '<script>window.__xss = 1</script><img src=x onerror=alert(1)>',
  ].join('\n');

  const blocks = parsePromptMarkdown(md);
  assert.deepEqual(blocks[0], { type: 'heading', depth: 2, text: 'Code & table' });
  assert.deepEqual(blocks[1], { type: 'code', lang: 'bash', text: 'npm run build\n# not a heading inside code' });
  assert.deepEqual(blocks[2], { type: 'table', lines: ['| Col | Value |', '| size | 12px |'] });
  assert.equal(blocks[3].type, 'p');
  assert.ok(blocks[3].text.includes('<script>'));
  // Data-only output: no HTML markup field exists for a caller to assign via innerHTML.
  assert.ok(!('html' in blocks[3]));
});

test('parsePromptMarkdown handles unclosed fences, horizontal rules and CRLF input without hanging', () => {
  const md = '---\r\n\r\n```js\r\nconst a = 1;';
  assert.deepEqual(parsePromptMarkdown(md), [
    { type: 'hr' },
    { type: 'code', lang: 'js', text: 'const a = 1;' },
  ]);
  assert.deepEqual(parsePromptMarkdown(''), []);
});
