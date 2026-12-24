import faqTypesSource from '../types/faq.ts?raw';
import paperAudioSource from './paperAudio.ts?raw';
import reducedMotionSource from '../hooks/useReducedMotion.ts?raw';
import springHeightSource from '../components/SpringHeight.tsx?raw';
import plusMinusSource from '../components/PlusMinusGlyph.tsx?raw';
import accordionSource from '../components/SpringFaqAccordion.tsx?raw';

/**
 * The drawer exports the components exactly as they ship, so the snippet cannot
 * drift from the live demo. Modules are concatenated in dependency order and
 * every top-level `import` statement is dropped — the single header import
 * below supplies React and the Lucide icons that remain.
 */
const HEADER = [
  '/**',
  ' * SpringFaqAccordion — a self-contained spring FAQ card.',
  ' *',
  ' * Requires react, lucide-react, and Tailwind CSS 4.',
  ' *',
  ' * Usage:',
  ' *   <SpringFaqAccordion items={items} copy={copy} />',
  ' *',
  ' * Optional props: expansionMode ("multi" | "single"), preset',
  ' * ("silk" | "snappy" | "editorial"), soundEnabled, resetToken, className.',
  ' */',
  "import {",
  '  useEffect,',
  '  useId,',
  '  useLayoutEffect,',
  '  useMemo,',
  '  useRef,',
  '  useState,',
  '  type AriaRole,',
  '  type CSSProperties,',
  '  type KeyboardEvent as ReactKeyboardEvent,',
  '  type ReactNode,',
  "} from 'react';",
  "import { ChevronsDownUp, ChevronsUpDown, Search, X } from 'lucide-react';",
].join('\n');

/** Remove top-level `import … from '…';` statements, keeping everything else. */
function stripModuleImports(source: string): string {
  let output = '';
  let index = 0;

  while (index < source.length) {
    const atLineStart = index === 0 || source[index - 1] === '\n';
    const nextChar = source[index + 6];
    const isImportStatement =
      atLineStart &&
      source.startsWith('import', index) &&
      (nextChar === ' ' || nextChar === '{' || nextChar === '*');

    if (!isImportStatement) {
      output += source[index];
      index += 1;
      continue;
    }

    let cursor = index + 6;
    let braceDepth = 0;

    while (cursor < source.length) {
      const char = source[cursor];
      if (char === '{') braceDepth += 1;
      else if (char === '}') braceDepth -= 1;
      else if (char === ';' && braceDepth === 0) break;
      cursor += 1;
    }

    index = Math.min(cursor + 1, source.length);
    while (index < source.length && (source[index] === '\n' || source[index] === '\r')) {
      index += 1;
    }
  }

  return output.trim();
}

function section(title: string, source: string): string {
  const rule = `// ${'-'.repeat(60)}`;
  return [rule, `// ${title}`, rule, stripModuleImports(source)].join('\n');
}

export const standaloneAccordionSource = [
  HEADER,
  section('Types', faqTypesSource),
  section('Paper-click audio (gesture-gated Web Audio)', paperAudioSource),
  section('Reduced-motion preference', reducedMotionSource),
  section('SpringHeight — requestAnimationFrame damped harmonic spring', springHeightSource),
  section('PlusMinusGlyph — geometric hairline indicator', plusMinusSource),
  section('SpringFaqAccordion — the card', accordionSource),
  '',
].join('\n');
