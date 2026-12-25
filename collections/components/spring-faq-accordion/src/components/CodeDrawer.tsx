import { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { CodeCopy } from '../content';

interface CodeDrawerProps {
  open: boolean;
  copy: CodeCopy;
  source: string;
  onClose: () => void;
}

type CopyState = 'idle' | 'copied' | 'error';

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function CodeDrawer({ open, copy, source, onClose }: CodeDrawerProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setCopyState('idle');
      return;
    }
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    const copied = await writeToClipboard(source);
    setCopyState(copied ? 'copied' : 'error');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
  };

  const copyLabel =
    copyState === 'copied' ? copy.copiedLabel : copyState === 'error' ? copy.copyErrorLabel : copy.copyLabel;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[#2B241D]/22 transition-opacity duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="stage-code-title"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-135 flex-col border-l border-[#E4DDD0] bg-[#FCFBF8] transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open
            ? 'translate-x-0 shadow-[-30px_0_80px_-40px_rgba(74,54,33,0.45)]'
            : 'translate-x-full shadow-none'
        }`}
      >
        <header className="shrink-0 border-b border-[#E4DDD0] px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#B84A27]">
                {copy.kicker}
              </p>
              <h2
                id="stage-code-title"
                className="mt-1.5 truncate font-mono text-[13.5px] font-medium tracking-[-0.01em] text-[#1E1B18]"
              >
                {copy.title}
              </h2>
              <p className="mt-1.5 max-w-[26rem] text-[11.5px] leading-[1.5] text-[#5E574E]">
                {copy.description}
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              title={copy.closeLabel}
              className="-mr-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-[#8B8276] transition-colors duration-150 hover:bg-[#F7F3EA] hover:text-[#1E1B18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/35"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </button>
          </div>
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8B8276]">
            {copy.stackLabel}
          </p>
        </header>

        <div className="min-h-0 flex-1 px-5 py-4 sm:px-6">
          <pre
            aria-label={copy.codeLabel}
            tabIndex={0}
            className="stage-code-scroll h-full overflow-auto whitespace-pre-wrap wrap-anywhere rounded-xl border border-[#E4DDD0] bg-[#F8F5EE] p-3.5 font-mono text-[10.8px] leading-[1.62] text-[#3A342D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/30"
          >
            <code>{source}</code>
          </pre>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E4DDD0] px-5 py-4 sm:px-6">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8B8276]">
            {source.split('\n').length} lines
          </p>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex h-9 items-center justify-center gap-2 rounded-xl border px-3.5 text-[11.5px] font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF8] active:scale-98 ${
              copyState === 'copied'
                ? 'border-[#2E6F56]/35 bg-[#2E6F56]/10 text-[#2E6F56] focus-visible:ring-[#2E6F56]/35'
                : 'border-[#1E1B18] bg-[#1E1B18] text-[#FCFBF8] hover:bg-[#3A342D] focus-visible:ring-[#B84A27]/40'
            }`}
          >
            {copyState === 'copied' ? (
              <Check aria-hidden="true" className="size-3.5" strokeWidth={2} />
            ) : (
              <Copy aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            )}
            <span aria-live="polite">{copyLabel}</span>
          </button>
        </footer>
      </aside>
    </>
  );
}
