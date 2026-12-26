import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileText, X } from 'lucide-react';
import { brand, journalStarterMarkdown } from '../content';
import { copyTextToClipboard, releasePointerFocus } from '../lib/format';

function trapTab(e: React.KeyboardEvent, root: HTMLElement | null) {
  if (e.key !== 'Tab' || !root) return;
  const focusables = Array.from(
    root.querySelectorAll<HTMLElement>('button, a[href], textarea, [tabindex]:not([tabindex="-1"])'),
  ).filter((el) => !el.hasAttribute('disabled'));
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export default function JournalPackModal({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let previous: Element | null = null;
    try {
      previous = document.activeElement;
    } catch {
      previous = null;
    }
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      try {
        if (previous instanceof HTMLElement) previous.focus();
      } catch {
        // Ignore focus restoration errors.
      }
    };
  }, []);

  const handleDownload = () => {
    try {
      const blob = new Blob([journalStarterMarkdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'reading-the-understory-field-journal.md';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore revoke errors.
        }
      }, 2000);
      setStatusMsg('Starter file prepared for download');
    } catch {
      setStatusMsg('Downloads blocked here — use Copy Markdown above');
    }
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(journalStarterMarkdown);
    setStatusMsg(ok ? 'Copied Markdown to clipboard' : 'Clipboard blocked — select the preview text to copy');
  };

  return (
    <div
      className="overlay-backdrop no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="journal-modal-title"
        onKeyDown={(e) => trapTab(e, panelRef.current)}
        data-no-swipe
      >
        <div className="bg-moss text-cream px-5 py-4 border-b-4 border-pollen flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded bg-cream/10 text-pollen flex items-center justify-center shrink-0">
              <FileText size={21} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="journal-modal-title" className="font-serif font-semibold text-[25px] text-cream leading-tight m-0">
                Field journal starter pack
              </h2>
              <p className="font-mono text-[11.5px] text-pollen mt-0.5 mb-0">
                {brand.schoolName} · {brand.instructorName} · Markdown
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close journal starter dialog"
            className="rounded-md border border-cream/30 bg-cream/10 text-cream p-2 hover:bg-cream/20 shrink-0"
            onClick={(e) => {
              releasePointerFocus(e);
              onClose();
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="bg-manila border-b border-rule-strong px-5 py-3 flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              className="btn-herb btn-berry px-4 py-2"
              onClick={(e) => {
                releasePointerFocus(e);
                handleDownload();
              }}
            >
              <Download size={15} aria-hidden="true" />
              Download .md
            </button>
            <button
              type="button"
              className="btn-herb px-4 py-2"
              onClick={async (e) => {
                releasePointerFocus(e);
                await handleCopy();
              }}
            >
              {statusMsg === 'Copied Markdown to clipboard' ? (
                <Check size={15} className="text-fern" aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              Copy Markdown
            </button>
            <span aria-live="polite" role="status" className="font-mono text-[12px] text-fern font-bold" data-testid="journal-status">
              {statusMsg}
            </span>
          </div>
          <span className="font-mono text-[11.5px] text-muted hidden md:inline">Esc or backdrop click closes</span>
        </div>

        <div className="p-5 bg-parchment" style={{ overflowY: 'auto', flex: 1, minHeight: 0 }} data-no-swipe>
          <div className="flex items-center justify-between font-mono text-[11.5px] text-muted mb-2">
            <span>PREVIEW · reading-the-understory-field-journal.md</span>
            <span>{journalStarterMarkdown.split('\n').length} lines</span>
          </div>
          <pre className="m-0 font-mono text-[12.5px] leading-relaxed text-ink bg-cream border border-rule-strong rounded-lg p-4 whitespace-pre-wrap break-words">
            {journalStarterMarkdown}
          </pre>
          <p className="font-mono text-[11px] text-muted mt-3 mb-0">
            Pack contents: species account card template · 1 m × 1 m quadrat log table · five weekend observation missions · safety reminders.
          </p>
        </div>
      </div>
    </div>
  );
}
