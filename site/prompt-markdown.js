// Pure Markdown parser for the gallery Prompt drawer.
// Returns plain data objects only (never HTML strings). Callers build DOM with
// createElement / textContent so prompt text can never inject executable markup.

export function parseInlineTokens(text) {
  const source = String(text ?? '');
  const tokens = [];

  for (const part of source.split(/(`[^`\n]+`)/g)) {
    if (!part) continue;
    if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
      tokens.push({ type: 'code', text: part.slice(1, -1) });
      continue;
    }

    // Render links as their label text only; prompt text never creates clickable URLs.
    const noLinks = part.replace(/\[([^\]]+)\]\([^)\n]+\)/g, '$1');
    for (const piece of noLinks.split(/(\*\*[^*\n]+\*\*)/g)) {
      if (!piece) continue;
      if (piece.length > 4 && piece.startsWith('**') && piece.endsWith('**')) {
        tokens.push({ type: 'strong', text: piece.slice(2, -2) });
      } else {
        tokens.push({ type: 'text', text: piece });
      }
    }
  }

  return tokens;
}

const RE_HEADING = /^(#{1,4})\s+(.+?)(?:\s+#+)?\s*$/;
const RE_HR = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;
const RE_FENCE = /^\s*(`{3,}|~{3,})([^`\n]*)\s*$/;
const RE_UL = /^\s*[-*+]\s+(.+)$/;
const RE_OL = /^\s*\d+[.)]\s+(.+)$/;
const RE_QUOTE = /^\s{0,3}>\s?(.*)$/;
const RE_TABLE = /^\s*\|/;
const RE_CONTINUATION = /^\s{2,}\S/;
const RE_SEPARATOR_ROW = /^[\s|:-]+$/;

function startsSpecialBlock(line) {
  return (
    RE_HEADING.test(line) ||
    RE_HR.test(line) ||
    RE_FENCE.test(line) ||
    RE_QUOTE.test(line) ||
    RE_TABLE.test(line) ||
    RE_UL.test(line) ||
    RE_OL.test(line)
  );
}

function collectList(lines, startIndex, itemRegex) {
  const items = [];
  let index = startIndex;

  while (index < lines.length) {
    const match = lines[index].match(itemRegex);
    if (!match || RE_HR.test(lines[index])) break;

    let text = match[1].trim();
    index += 1;

    // Fold indented continuation lines of a multi-line bullet/numbered item.
    while (
      index < lines.length &&
      lines[index].trim() !== '' &&
      RE_CONTINUATION.test(lines[index]) &&
      !RE_UL.test(lines[index]) &&
      !RE_OL.test(lines[index]) &&
      !RE_FENCE.test(lines[index]) &&
      !RE_HEADING.test(lines[index])
    ) {
      text += ` ${lines[index].trim()}`;
      index += 1;
    }

    items.push(text);
    if (index < lines.length && lines[index].trim() === '') break;
  }

  return { items, nextIndex: index };
}

export function parsePromptMarkdown(markdown) {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      i += 1;
      continue;
    }

    const fence = line.match(RE_FENCE);
    if (fence) {
      const markerChar = fence[1][0];
      const markerLength = fence[1].length;
      const closeRe = new RegExp(`^\\s*${markerChar === '`' ? '`' : '~'}{${markerLength},}\\s*$`);
      const lang = fence[2].trim().split(/\s+/)[0] ?? '';
      const body = [];
      i += 1;
      while (i < lines.length && !closeRe.test(lines[i])) {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', lang, text: body.join('\n') });
      continue;
    }

    const heading = line.match(RE_HEADING);
    if (heading) {
      blocks.push({ type: 'heading', depth: heading[1].length, text: heading[2] });
      i += 1;
      continue;
    }

    if (RE_HR.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    if (RE_QUOTE.test(line)) {
      const parts = [];
      while (i < lines.length) {
        const quote = lines[i].match(RE_QUOTE);
        if (!quote) break;
        if (quote[1].trim()) parts.push(quote[1].trim());
        i += 1;
      }
      blocks.push({ type: 'quote', text: parts.join(' ') });
      continue;
    }

    if (RE_TABLE.test(line)) {
      const tableLines = [];
      while (i < lines.length && RE_TABLE.test(lines[i])) {
        const row = lines[i].trim();
        if (!RE_SEPARATOR_ROW.test(row)) tableLines.push(row);
        i += 1;
      }
      if (tableLines.length > 0) blocks.push({ type: 'table', lines: tableLines });
      continue;
    }

    if (RE_UL.test(line) && !RE_HR.test(line)) {
      const { items, nextIndex } = collectList(lines, i, RE_UL);
      blocks.push({ type: 'ul', items });
      i = nextIndex;
      continue;
    }

    if (RE_OL.test(line)) {
      const { items, nextIndex } = collectList(lines, i, RE_OL);
      blocks.push({ type: 'ol', items });
      i = nextIndex;
      continue;
    }

    const paragraph = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() !== '' && !startsSpecialBlock(lines[i])) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'p', text: paragraph.join(' ') });
  }

  return blocks;
}
