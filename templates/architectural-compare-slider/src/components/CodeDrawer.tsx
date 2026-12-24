import { Check, Copy, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { content } from '../content';

interface CodeDrawerProps {
  code: string;
  dampingLabel: string;
  showPills: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

const TOKEN_REGEX =
  /(<\/?[A-Za-z][A-Za-z0-9.]*|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\b(?:import|from|export|const|let|var|function|return|if|else|for|of|in|type|interface|as|new|class|private|public|readonly|static|true|false|null|undefined|void|extends)\b)/g;

function highlightInline(text: string, lineIdx: number, offsetKey: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_REGEX.lastIndex = 0;
  let i = 0;

  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<span key={`${lineIdx}-${offsetKey}-t${i}`}>{text.slice(lastIndex, match.index)}</span>);
      i += 1;
    }
    const token = match[0];
    const colorClass = token.startsWith('<')
      ? 'text-[#9CC5E8]'
      : token.startsWith("'") || token.startsWith('"')
        ? 'text-[#DCC08A]'
        : 'text-[#E59A7B]';
    nodes.push(
      <span key={`${lineIdx}-${offsetKey}-m${i}`} className={colorClass}>
        {token}
      </span>,
    );
    i += 1;
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(<span key={`${lineIdx}-${offsetKey}-tail`}>{text.slice(lastIndex)}</span>);
  }
  return nodes;
}

function renderHighlightedLines(code: string): ReactNode[] {
  const lines = code.split('\n');
  let inBlockComment = false;

  return lines.map((line, lineIdx) => {
    const parts: ReactNode[] = [];
    let remaining = line;
    let segKey = 0;

    while (remaining.length > 0) {
      if (inBlockComment) {
        const endIdx = remaining.indexOf('*/');
        if (endIdx === -1) {
          parts.push(
            <span key={`c-${segKey}`} className="italic text-[#8C8478]">
              {remaining}
            </span>,
          );
          remaining = '';
        } else {
          const commentText = remaining.slice(0, endIdx + 2);
          parts.push(
            <span key={`c-${segKey}`} className="italic text-[#8C8478]">
              {commentText}
            </span>,
          );
          remaining = remaining.slice(endIdx + 2);
          inBlockComment = false;
        }
        segKey += 1;
        continue;
      }

      const blockStart = remaining.indexOf('/*');
      const lineCommentStart = remaining.indexOf('//');

      if (lineCommentStart !== -1 && (blockStart === -1 || lineCommentStart < blockStart)) {
        if (lineCommentStart > 0) {
          parts.push(...highlightInline(remaining.slice(0, lineCommentStart), lineIdx, `${segKey}a`));
        }
        parts.push(
          <span key={`lc-${segKey}`} className="italic text-[#8C8478]">
            {remaining.slice(lineCommentStart)}
          </span>,
        );
        remaining = '';
        break;
      }

      if (blockStart !== -1) {
        if (blockStart > 0) {
          parts.push(...highlightInline(remaining.slice(0, blockStart), lineIdx, `${segKey}b`));
        }
        remaining = remaining.slice(blockStart);
        inBlockComment = true;
        segKey += 1;
        continue;
      }

      parts.push(...highlightInline(remaining, lineIdx, `${segKey}c`));
      remaining = '';
    }

    return (
      <div key={`ln-${lineIdx}`} className="table-row">
        <span className="table-cell w-10 pr-4 text-right text-[#5E564C] select-none">{lineIdx + 1}</span>
        <span className="table-cell whitespace-pre">{parts.length > 0 ? parts : ' '}</span>
      </div>
    );
  });
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CodeDrawer({ code, dampingLabel, showPills, onClose, returnFocusRef }: CodeDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const copyButtonRef = useRef<HTMLButtonElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const highlightedLines = useMemo(() => renderHighlightedLines(code), [code]);

  useEffect(() => {
    // Body scroll lock with scrollbar width compensation (prevents layout shift).
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    copyButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const container = drawerRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (ok) {
      setCopied(true);
      setCopyFailed(false);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyFailed(true);
      timerRef.current = window.setTimeout(() => setCopyFailed(false), 2400);
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 z-40 bg-[#121210]/30 backdrop-blur-[2px]"
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="code-drawer-title"
        className="animate-drawer-in fixed inset-y-0 right-0 z-50 flex w-full max-w-135 flex-col overflow-hidden rounded-l-[14px] border-l border-[#292524] bg-[#141210] text-[#F5F2EB] shadow-[-24px_0_64px_rgba(0,0,0,0.38)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#292524] px-5 pt-5 pb-4">
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] font-medium tracking-[0.16em] text-[#A89F92]">
              {content.codeDrawer.eyebrow}
            </p>
            <h2 id="code-drawer-title" className="mt-1.5 font-mono text-[15px] font-semibold text-[#FAF9F5]">
              {content.codeDrawer.title}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              ref={copyButtonRef}
              type="button"
              onClick={handleCopy}
              className={`flex h-10 items-center gap-2 rounded-full px-4 text-[12.5px] font-medium outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-98 ${
                copied
                  ? 'bg-[#2D4A38] text-[#C9F5D8] ring-1 ring-[#5FA776]/50'
                  : 'bg-[#C89B63] text-[#1C1917] hover:bg-[#D6AC75]'
              }`}
            >
              {copied ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <Copy size={14} strokeWidth={2.2} aria-hidden="true" />}
              <span aria-live="polite">
                {copied
                  ? content.codeDrawer.copiedLabel
                  : copyFailed
                    ? content.codeDrawer.copyFailedLabel
                    : content.codeDrawer.copyLabel}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={content.codeDrawer.closeLabel}
              className="flex size-10 items-center justify-center rounded-full text-[#C9C2B6] outline-none transition-colors duration-150 hover:bg-[#292524] hover:text-[#FAF9F5] focus-visible:ring-2 focus-visible:ring-[#C89B63]"
            >
              <X size={17} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="border-b border-[#24211D] bg-[#191614] px-5 py-3">
          <p className="text-[12px] leading-relaxed text-[#B8B0A3]">{content.codeDrawer.description}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-[#8C8478]">{content.codeDrawer.settingsPrefix}</span>
            <span className="rounded-full border border-[#38322B] bg-[#221E1A] px-2.5 py-0.5 font-mono text-[11px] text-[#E2C08E]">
              {dampingLabel}
            </span>
            <span className="rounded-full border border-[#38322B] bg-[#221E1A] px-2.5 py-0.5 font-mono text-[11px] text-[#E2C08E]">
              {showPills ? content.controls.pillsShown : content.controls.pillsHidden}
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden">
          <pre className="code-scroll h-full w-full overflow-auto px-4 py-4 font-mono text-[12px] leading-6 text-[#E8E2D5]">
            <code className="table">{highlightedLines}</code>
          </pre>
        </div>

        <div className="border-t border-[#292524] bg-[#181512] px-5 py-3 text-[11.5px] text-[#8C8478]">
          {content.codeDrawer.fileFooter}
        </div>
      </aside>
    </>
  );
}
