import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Grid,
  Maximize2,
  Minimize2,
  Printer,
} from 'lucide-react';
import {
  brand,
  quizzes,
  slides,
  uiContent,
} from './content';
import { clamp, formatHMS, releasePointerFocus } from './lib/format';
import { useSessionClock } from './hooks/useSessionClock';
import { useStageScale } from './hooks/useStageScale';
import { BrandMark } from './components/ui';
import OverviewGrid from './components/OverviewGrid';
import InstructorDrawer from './components/InstructorDrawer';
import LabPackModal from './components/LabPackModal';
import CoverSlide from './components/slides/CoverSlide';
import AgendaSlide from './components/slides/AgendaSlide';
import LifecycleSlide from './components/slides/LifecycleSlide';
import QuizSlide from './components/slides/QuizSlide';
import IdempotencySlide from './components/slides/IdempotencySlide';
import SimulatorSlide from './components/slides/SimulatorSlide';
import BreakoutSlide from './components/slides/BreakoutSlide';
import PitfallsSlide from './components/slides/PitfallsSlide';
import GoldenSignalsSlide from './components/slides/GoldenSignalsSlide';
import ChecklistSlide from './components/slides/ChecklistSlide';
import ClosingSlide from './components/slides/ClosingSlide';

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (target as HTMLInputElement).type;
    return !['range', 'checkbox', 'button', 'radio'].includes(type);
  }
  return false;
}

function isRangeTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && target.type === 'range';
}

function isInteractiveActivator(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('button, a, input, select, textarea, summary, [role="button"], [role="checkbox"]'));
}

export default function App() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [labPackOpen, setLabPackOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });
  const { isDesktop, scale } = useStageScale(viewportRef);
  const sessionClock = useSessionClock();

  const scrollStageTop = useCallback(() => {
    if (!isDesktop && viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [isDesktop]);

  const goTo = useCallback(
    (index: number) => {
      setSlideIndex(clamp(index, 0, slides.length - 1));
      scrollStageTop();
    },
    [scrollStageTop],
  );

  const goNext = useCallback(() => {
    setSlideIndex((i) => Math.min(slides.length - 1, i + 1));
    scrollStageTop();
  }, [scrollStageTop]);

  const goPrev = useCallback(() => {
    setSlideIndex((i) => Math.max(0, i - 1));
    scrollStageTop();
  }, [scrollStageTop]);

  const toggleOverview = useCallback(() => {
    setOverviewOpen((open) => {
      if (!open) setDrawerOpen(false);
      return !open;
    });
  }, []);

  const toggleDrawer = useCallback(() => {
    setDrawerOpen((open) => {
      if (!open) setOverviewOpen(false);
      return !open;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      } else if (document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Fullscreen can be blocked by browser policy; ignore gracefully.
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === 'Escape') {
        if (labPackOpen) {
          setLabPackOpen(false);
          event.preventDefault();
        } else if (overviewOpen) {
          setOverviewOpen(false);
          event.preventDefault();
        } else if (drawerOpen) {
          setDrawerOpen(false);
          event.preventDefault();
        }
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const textEntry = isTextEntryTarget(event.target);
      const key = event.key;
      const lower = key.toLowerCase();

      if (!textEntry && (lower === 'g' || lower === 'n' || lower === 'f')) {
        if (labPackOpen) return;
        event.preventDefault();
        if (lower === 'g') toggleOverview();
        else if (lower === 'n') toggleDrawer();
        else toggleFullscreen();
        return;
      }

      // While a modal overlay is open, keep navigation keys inside the overlay.
      if (overviewOpen || labPackOpen) return;
      if (textEntry) return;

      const rangeFocused = isRangeTarget(event.target);

      if (key === 'ArrowRight' || key === 'PageDown') {
        if (rangeFocused) return;
        event.preventDefault();
        goNext();
      } else if (key === 'ArrowLeft' || key === 'PageUp') {
        if (rangeFocused) return;
        event.preventDefault();
        goPrev();
      } else if (key === ' ' || key === 'Spacebar') {
        if (isInteractiveActivator(event.target)) return;
        event.preventDefault();
        if (event.shiftKey) goPrev();
        else goNext();
      } else if (key === 'Home') {
        if (rangeFocused) return;
        event.preventDefault();
        goTo(0);
      } else if (key === 'End') {
        if (rangeFocused) return;
        event.preventDefault();
        goTo(slides.length - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, goTo, toggleOverview, toggleDrawer, toggleFullscreen, overviewOpen, drawerOpen, labPackOpen]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest('[data-no-swipe]')) {
      touchRef.current.active = false;
      return;
    }
    const t = event.touches[0];
    if (!t) return;
    touchRef.current = { x: t.clientX, y: t.clientY, active: true };
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (!touchRef.current.active) return;
    touchRef.current.active = false;
    const t = event.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const renderSlide = (index: number) => {
    const meta = slides[index];
    switch (meta.id) {
      case 'cover':
        return <CoverSlide />;
      case 'agenda':
        return <AgendaSlide meta={meta} onJumpTo={goTo} elapsedSeconds={sessionClock.elapsedSeconds} />;
      case 'lifecycle':
        return <LifecycleSlide meta={meta} />;
      case 'quiz-1':
        return <QuizSlide meta={meta} quiz={quizzes['quiz-1']} />;
      case 'idempotency':
        return <IdempotencySlide meta={meta} />;
      case 'simulator':
        return <SimulatorSlide meta={meta} />;
      case 'breakout':
        return <BreakoutSlide meta={meta} />;
      case 'pitfalls':
        return <PitfallsSlide meta={meta} />;
      case 'quiz-2':
        return <QuizSlide meta={meta} quiz={quizzes['quiz-2']} />;
      case 'golden-signals':
        return <GoldenSignalsSlide meta={meta} />;
      case 'checklist':
        return <ChecklistSlide meta={meta} />;
      case 'closing':
        return <ClosingSlide meta={meta} onOpenLabPack={() => setLabPackOpen(true)} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-root">
      {/* Top instructor / presentation bar */}
      <header className="topbar no-print">
        <div className="topbar-left">
          <BrandMark size={25} />
          <span className="topbar-brand-text font-display text-[15px] font-semibold text-ink tracking-tight">
            {brand.brandName}
          </span>
          <span className="topbar-course">{brand.courseTitle}</span>
        </div>

        <div className="topbar-actions">
          <span className="clock-pill" title="Live session clock">
            <span className="clock-dot" aria-hidden="true" />
            {formatHMS(sessionClock.elapsedSeconds)}
          </span>
          <button
            type="button"
            className="topbtn"
            aria-pressed={overviewOpen}
            onClick={toggleOverview}
            title={`${uiContent.overview} (${uiContent.overviewKey})`}
            aria-label={uiContent.overview}
          >
            <Grid size={15} aria-hidden="true" />
            <span className="topbtn-label">{uiContent.overview}</span>
            <span className="keycap">{uiContent.overviewKey}</span>
          </button>
          <button
            type="button"
            className="topbtn"
            aria-pressed={drawerOpen}
            onClick={toggleDrawer}
            title={`${uiContent.notes} (${uiContent.notesKey})`}
            aria-label={uiContent.notes}
          >
            <FileText size={15} aria-hidden="true" />
            <span className="topbtn-label">{uiContent.notes}</span>
            <span className="keycap">{uiContent.notesKey}</span>
          </button>
          <button
            type="button"
            className="topbtn topbar-fullscreen-btn"
            aria-pressed={isFullscreen}
            onClick={toggleFullscreen}
            title={`${uiContent.fullscreen} (${uiContent.fullscreenKey})`}
            aria-label={isFullscreen ? uiContent.exitFullscreen : uiContent.fullscreen}
          >
            {isFullscreen ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
            <span className="topbtn-label">{uiContent.fullscreen}</span>
            <span className="keycap">{uiContent.fullscreenKey}</span>
          </button>
          <button
            type="button"
            className="topbtn"
            onClick={() => window.print()}
            title="Print PDF handout"
            aria-label={uiContent.print}
          >
            <Printer size={15} className="text-blueprint" aria-hidden="true" />
            <span className="topbtn-label">{uiContent.print}</span>
          </button>
        </div>
      </header>

      {/* Stage */}
      <main className="stage-shell">
        <div
          ref={viewportRef}
          className="stage-viewport"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-label="Workshop slide stage"
        >
          <div
            className="deck-pages"
            style={isDesktop ? { width: `${1440 * scale}px`, height: `${810 * scale}px` } : undefined}
          >
            {slides.map((slide, index) => (
              <section
                key={slide.id}
                className={index === slideIndex ? 'slide-page is-active' : 'slide-page'}
                aria-hidden={index !== slideIndex}
                aria-label={`Slide ${slide.number}: ${slide.shortTitle}`}
              >
                <div
                  className="slide-canvas"
                  style={isDesktop ? { transform: `scale(${scale})` } : undefined}
                >
                  {renderSlide(index)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      {/* Bottom navigation & segmented progress */}
      <nav className="bottombar no-print" aria-label="Slide navigation">
        <button
          type="button"
          onClick={(e) => {
            goPrev();
            releasePointerFocus(e);
          }}
          disabled={slideIndex === 0}
          className="w-9 h-9 rounded-md border border-rule bg-paper text-ink-soft hover:text-blueprint hover:border-blueprint-line flex items-center justify-center disabled:opacity-40 shrink-0 transition-colors"
          aria-label={uiContent.prevSlide}
          title={`${uiContent.prevSlide} (←)`}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <div className="seg-rail" role="group" aria-label="Slide progress">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={(e) => {
                goTo(index);
                releasePointerFocus(e);
              }}
              aria-current={index === slideIndex ? 'step' : undefined}
              aria-label={`${uiContent.goToSlide} ${slide.number}: ${slide.shortTitle}`}
              title={`${slide.number} · ${slide.shortTitle}`}
              className={index < slideIndex ? 'seg-btn is-past' : 'seg-btn'}
            >
              <span className="seg-fill" />
            </button>
          ))}
        </div>

        <span className="font-mono text-[13px] font-semibold text-ink tabular-nums shrink-0" aria-live="off">
          {slides[slideIndex].number}/12
        </span>

        <button
          type="button"
          onClick={(e) => {
            goNext();
            releasePointerFocus(e);
          }}
          disabled={slideIndex === slides.length - 1}
          className="w-9 h-9 rounded-md border border-rule bg-paper text-ink-soft hover:text-blueprint hover:border-blueprint-line flex items-center justify-center disabled:opacity-40 shrink-0 transition-colors"
          aria-label={uiContent.nextSlide}
          title={`${uiContent.nextSlide} (→)`}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>

      {/* Subtle continuous indigo bottom progress rail */}
      <div className="progress-rail no-print" aria-hidden="true">
        <div className="progress-rail-fill" style={{ width: `${((slideIndex + 1) / slides.length) * 100}%` }} />
      </div>

      {/* Overlays */}
      {overviewOpen ? (
        <OverviewGrid
          current={slideIndex}
          onSelect={(index) => {
            goTo(index);
            setOverviewOpen(false);
          }}
          onClose={() => setOverviewOpen(false)}
        />
      ) : null}

      {drawerOpen ? (
        <InstructorDrawer
          slideIndex={slideIndex}
          elapsedSeconds={sessionClock.elapsedSeconds}
          clockRunning={sessionClock.running}
          onPauseClock={sessionClock.pause}
          onResumeClock={sessionClock.resume}
          onResetClock={sessionClock.reset}
          onJumpTo={goTo}
          onClose={() => setDrawerOpen(false)}
        />
      ) : null}

      {labPackOpen ? <LabPackModal onClose={() => setLabPackOpen(false)} /> : null}

      {/* Polite announcement of current slide for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {uiContent.liveRegionPrefix} {slides[slideIndex].number}: {slides[slideIndex].title}
      </div>
    </div>
  );
}
