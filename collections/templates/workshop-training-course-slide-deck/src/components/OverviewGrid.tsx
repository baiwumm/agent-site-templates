import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { slides } from '../content';
import { releasePointerFocus } from '../lib/format';
import SlideThumb from './art/Thumbs';

function trapTab(e: React.KeyboardEvent, root: HTMLElement | null) {
  if (e.key !== 'Tab' || !root) return;
  const focusables = Array.from(
    root.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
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

export default function OverviewGrid({
  currentIndex,
  onSelect,
  onClose,
}: {
  currentIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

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
        // Ignore focus restoration failures in embedded previews.
      }
    };
  }, []);

  return (
    <div className="overlay-backdrop no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        className="overview-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="overview-dialog-title"
        onKeyDown={(e) => trapTab(e, panelRef.current)}
        data-no-swipe
      >
        <div className="bg-manila border-b border-rule-strong px-5 py-3 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="overview-dialog-title" className="font-serif font-semibold text-[24px] text-moss leading-tight m-0">
              Specimen index — all 12 plates
            </h2>
            <p className="font-mono text-[11.5px] text-muted mt-0.5 mb-0">
              Select a card to jump · keyboard G toggles this index · Esc closes
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close overview"
            className="btn-herb px-3 py-2"
            onClick={(e) => {
              releasePointerFocus(e);
              onClose();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="p-4" style={{ overflowY: 'auto' }}>
          <div className="overview-grid-cards grid grid-cols-4 gap-3">
            {slides.map((slide, index) => {
              const active = index === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  className={`specimen-card text-left p-2.5 flex flex-col ${active ? 'leaf-card-selected' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  aria-label={`Slide ${slide.number}: ${slide.shortTitle}`}
                  title={slide.title}
                  onClick={(e) => {
                    releasePointerFocus(e);
                    onSelect(index);
                  }}
                >
                  <SlideThumb kind={slide.kind} active={active} />
                  <div className="mt-2 flex items-center justify-between w-full">
                    <span className="font-mono font-bold text-[12px] text-berry">{String(slide.number).padStart(2, '0')}</span>
                    {active ? (
                      <span className="font-mono text-[10px] font-bold text-cream bg-berry px-1.5 py-0.5 rounded">CURRENT</span>
                    ) : null}
                  </div>
                  <span className="font-serif font-semibold text-[16px] text-moss leading-snug mt-0.5">{slide.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
