import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Clock, MessageCircle, X } from 'lucide-react';
import { facilitatorNotes, slides, waypoints } from '../content';
import { formatMS, releasePointerFocus } from '../lib/format';

const SEGMENT_COLORS = ['#223A2C', '#3E6B48', '#D49B35', '#BE5A3A'];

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

export default function FacilitatorDrawer({
  slideIndex,
  elapsedSeconds,
  onClose,
  onPrev,
  onNext,
}: {
  slideIndex: number;
  elapsedSeconds: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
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
        // Ignore focus restoration errors.
      }
    };
  }, []);

  const meta = slides[slideIndex];
  const note = facilitatorNotes[slideIndex] ?? facilitatorNotes[0];

  return (
    <>
      <div className="drawer-scrim no-print" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        className="drawer-panel no-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="facilitator-drawer-title"
        onKeyDown={(e) => trapTab(e, panelRef.current)}
        data-no-swipe
      >
        <div className="bg-moss text-cream px-5 py-4 border-b-4 border-pollen flex items-start justify-between gap-3 shrink-0">
          <div>
            <h2 id="facilitator-drawer-title" className="font-serif font-semibold text-[25px] text-cream leading-tight m-0">
              Facilitator notes
            </h2>
            <p className="font-mono text-[11.5px] text-pollen mt-1 mb-0">
              Wren Halvorsen&apos;s field guide · slide {meta.number} of 12
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close facilitator notes"
            className="rounded-md border border-cream/30 bg-cream/10 text-cream p-2 hover:bg-cream/20"
            onClick={(e) => {
              releasePointerFocus(e);
              onClose();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Session clock and 180-minute pacing bar */}
        <div className="bg-manila border-b border-rule-strong px-5 py-3.5 shrink-0">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11.5px] uppercase tracking-widest text-muted flex items-center gap-1.5">
              <Clock size={14} className="text-berry" aria-hidden="true" />
              Session elapsed
            </span>
            <span className="font-mono font-bold text-[24px] text-moss leading-none" style={{ fontVariantNumeric: 'tabular-nums' }} data-testid="session-elapsed">
              {formatMS(Math.floor(elapsedSeconds))}
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between font-mono text-[10.5px] text-muted mb-1">
              <span>180-minute pacing</span>
              <span>{meta.groupLabel}</span>
            </div>
            <div className="flex h-3.5 rounded-full overflow-hidden gap-0.5" aria-hidden="true">
              {waypoints.map((wp, idx) => {
                const current = meta.groupIndex === idx;
                return (
                  <div
                    key={wp.id}
                    style={{
                      width: `${(wp.minutes / 180) * 100}%`,
                      backgroundColor: SEGMENT_COLORS[idx],
                      opacity: current ? 1 : 0.32,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1 font-mono text-[10.5px]">
              {waypoints.map((wp, idx) => (
                <span key={wp.id} className={meta.groupIndex === idx ? 'font-bold text-berry' : 'text-muted'}>
                  {wp.number} · {wp.minutes}m
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Slide-specific field teaching notes */}
        <div className="p-5" style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <div className="bg-cream border border-rule-strong rounded-lg p-3.5">
            <p className="font-mono font-bold text-[11px] uppercase tracking-widest text-berry m-0">
              Plate {String(meta.number).padStart(2, '0')} · {meta.shortTitle}
            </p>
            <h3 className="font-serif font-semibold text-[21px] text-moss leading-snug mt-1 mb-2">{meta.title}</h3>
            <span className="inline-block bg-pollen-soft text-moss font-mono text-[11.5px] font-bold px-2 py-1 rounded">
              {note.timingCue}
            </span>
          </div>

          <h4 className="font-mono font-bold text-[11.5px] uppercase tracking-widest text-fern mt-4 mb-2">Talking points</h4>
          <ul className="list-none p-0 m-0 space-y-2.5">
            {note.talkingPoints.map((point) => (
              <li key={point} className="text-[14px] leading-snug text-ink flex items-start gap-2">
                <span className="text-berry font-bold shrink-0">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 bg-fern-soft/70 border-l-4 border-fern rounded-r-lg p-3.5">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-fern flex items-center gap-1.5 m-0">
              <MessageCircle size={13} aria-hidden="true" />
              Ask the group
            </p>
            <p className="font-serif italic text-[17px] text-moss leading-snug mt-1.5 mb-0">{note.askGroup}</p>
          </div>
        </div>

        <div className="bg-cream border-t border-rule-strong px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            className="btn-herb"
            disabled={slideIndex === 0}
            onClick={(e) => {
              releasePointerFocus(e);
              onPrev();
            }}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Prev slide
          </button>
          <span className="font-mono text-[10.5px] text-muted">Esc closes</span>
          <button
            type="button"
            className="btn-herb"
            disabled={slideIndex === slides.length - 1}
            onClick={(e) => {
              releasePointerFocus(e);
              onNext();
            }}
          >
            Next slide
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </aside>
    </>
  );
}
