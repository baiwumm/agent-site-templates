import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Grid2x2,
  Maximize2,
  Minimize2,
  Printer,
} from 'lucide-react';
import { brand, slides } from './content';
import { clamp, printWhenFontsReady, releasePointerFocus } from './lib/format';
import { useCountdown } from './hooks/useCountdown';
import { useSessionClock } from './hooks/useSessionClock';
import { useStageScale } from './hooks/useStageScale';
import { FernMark } from './components/art/CoverPlateArt';
import OverviewGrid from './components/OverviewGrid';
import FacilitatorDrawer from './components/FacilitatorDrawer';
import JournalPackModal from './components/JournalPackModal';
import SpecimenCoverSlide from './components/slides/SpecimenCoverSlide';
import TrailAgendaSlide from './components/slides/TrailAgendaSlide';
import LeafKeySlide from './components/slides/LeafKeySlide';
import TrackQuizSlide from './components/slides/TrackQuizSlide';
import QuadratSurveySlide from './components/slides/QuadratSurveySlide';
import PhenologyWheelSlide from './components/slides/PhenologyWheelSlide';
import FieldTimerSlide from './components/slides/FieldTimerSlide';
import LookalikesSlide from './components/slides/LookalikesSlide';
import WeatherQuizSlide from './components/slides/WeatherQuizSlide';
import KitLoadSlide from './components/slides/KitLoadSlide';
import FieldLogSlide from './components/slides/FieldLogSlide';
import ClosingHandoutSlide from './components/slides/ClosingHandoutSlide';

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
  return Boolean(
    target.closest('button, a, input, select, textarea, summary, [role="button"], [role="checkbox"]'),
  );
}

export default function App() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });
  const { isDesktop, scale } = useStageScale(viewportRef);
  const elapsedSeconds = useSessionClock();
  const timer = useCountdown(600);

  const scrollStageTop = useCallback(() => {
    if (!isDesktop) {
      try {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch {
        // Ignore in non-scrolling containers.
      }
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
      // Fullscreen can be denied by iframe sandbox or browser policy; fail silently.
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      try {
        setIsFullscreen(Boolean(document.fullscreenElement));
      } catch {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === 'Escape') {
        if (journalOpen) {
          event.preventDefault();
          setJournalOpen(false);
        } else if (overviewOpen) {
          event.preventDefault();
          setOverviewOpen(false);
        } else if (drawerOpen) {
          event.preventDefault();
          setDrawerOpen(false);
        }
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const textEntry = isTextEntryTarget(event.target);
      const key = event.key;
      const lower = key.toLowerCase();

      if (!textEntry && (lower === 'g' || lower === 'n' || lower === 'f')) {
        if (journalOpen) return;
        event.preventDefault();
        if (lower === 'g') toggleOverview();
        else if (lower === 'n') toggleDrawer();
        else toggleFullscreen();
        return;
      }

      if (journalOpen || overviewOpen || textEntry) return;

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
  }, [goNext, goPrev, goTo, toggleOverview, toggleDrawer, toggleFullscreen, overviewOpen, drawerOpen, journalOpen]);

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
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < -50) goNext();
      else goPrev();
    }
  };

  const openJournal = useCallback(() => {
    setJournalOpen(true);
    setDrawerOpen(false);
    setOverviewOpen(false);
  }, []);

  const renderSlide = (index: number) => {
    const meta = slides[index];
    switch (meta.id) {
      case 'specimen-cover':
        return <SpecimenCoverSlide meta={meta} />;
      case 'trail-agenda':
        return <TrailAgendaSlide meta={meta} onJumpTo={goTo} />;
      case 'leaf-key':
        return <LeafKeySlide meta={meta} />;
      case 'track-quiz':
        return <TrackQuizSlide meta={meta} />;
      case 'quadrat-lab':
        return <QuadratSurveySlide meta={meta} />;
      case 'phenology':
        return <PhenologyWheelSlide meta={meta} />;
      case 'timer':
        return <FieldTimerSlide meta={meta} timer={timer} />;
      case 'lookalikes':
        return <LookalikesSlide meta={meta} />;
      case 'weather-quiz':
        return <WeatherQuizSlide meta={meta} />;
      case 'kit-load':
        return <KitLoadSlide meta={meta} />;
      case 'field-log':
        return <FieldLogSlide meta={meta} />;
      case 'closing':
        return <ClosingHandoutSlide meta={meta} onOpenJournal={openJournal} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-root">
      <main className="stage-shell">
        <div
          ref={viewportRef}
          className="stage-viewport"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-label="Field observation slide stage"
        >
          <div
            className="deck-pages"
            style={isDesktop ? { width: `${1440 * scale}px`, height: `${810 * scale}px` } : undefined}
          >
            {slides.map((slide, index) => (
              <section
                key={slide.id}
                className={index === slideIndex ? 'slide-page is-active' : 'slide-page'}
                data-active={index === slideIndex ? 'true' : 'false'}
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

      {/* Single cohesive bottom field-tray dock */}
      <nav className="field-dock no-print" aria-label="Presentation controls">
        <div className="dock-left-cluster flex items-center gap-3.5">
          <div className="dock-group dock-brand-wrap">
            <span className="text-pollen shrink-0">
              <FernMark size={26} />
            </span>
            <span className="font-serif font-semibold text-[15.5px] text-parchment leading-tight">
              <span className="dock-brand-text">{brand.schoolName}</span>
              <span className="dock-brand-short">Fernhollow</span>
            </span>
          </div>

          <div className="dock-group" style={{ gap: 7 }}>
            <button
              type="button"
              className="dock-nav-btn"
              aria-label="Previous slide"
              onClick={(e) => {
                releasePointerFocus(e);
                goPrev();
              }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span className="dock-nav-text">Prev</span>
            </button>
            <span className="dock-counter" aria-live="polite" data-testid="slide-counter">
              {String(slideIndex + 1).padStart(2, '0')} / 12
            </span>
            <button
              type="button"
              className="dock-nav-btn"
              aria-label="Next slide"
              onClick={(e) => {
                releasePointerFocus(e);
                goNext();
              }}
            >
              <span className="dock-nav-text">Next</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="specimen-tab-strip" role="group" aria-label="Slide tabs">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className="specimen-tab"
              title={`Slide ${slide.number}: ${slide.shortTitle}`}
              aria-label={`Slide ${slide.number}: ${slide.shortTitle}`}
              aria-current={index === slideIndex ? 'step' : undefined}
              onClick={(e) => {
                releasePointerFocus(e);
                goTo(index);
              }}
            >
              <svg width="13" height="15" viewBox="0 0 16 20" aria-hidden="true">
                <path d="M8 19 L8 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M8 4 C3 5, 2 11, 8 14 C14 11, 13 5, 8 4 Z" fill="currentColor" opacity="0.78" />
              </svg>
              <span className="font-mono text-[9px] leading-none mt-0.5">{slide.number}</span>
            </button>
          ))}
        </div>

        <div className="dock-group dock-utils" style={{ gap: 6 }}>
          <button
            type="button"
            className="dock-btn"
            aria-pressed={overviewOpen}
            aria-label="Overview"
            title="Overview (G)"
            onClick={(e) => {
              releasePointerFocus(e);
              toggleOverview();
            }}
          >
            <Grid2x2 size={15} aria-hidden="true" />
            <span className="dock-btn-text">Overview</span>
          </button>
          <button
            type="button"
            className="dock-btn"
            aria-pressed={drawerOpen}
            aria-label="Facilitator notes"
            title="Facilitator notes (N)"
            onClick={(e) => {
              releasePointerFocus(e);
              toggleDrawer();
            }}
          >
            <FileText size={15} aria-hidden="true" />
            <span className="dock-btn-text">Facilitator notes</span>
          </button>
          <button
            type="button"
            className="dock-btn"
            aria-pressed={isFullscreen}
            aria-label="Fullscreen"
            title="Fullscreen (F)"
            onClick={(e) => {
              releasePointerFocus(e);
              toggleFullscreen();
            }}
          >
            {isFullscreen ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
            <span className="dock-btn-text">Fullscreen</span>
          </button>
          <button
            type="button"
            className="dock-btn"
            aria-label="Print handout"
            title="Print 16:9 field handout PDF"
            onClick={(e) => {
              releasePointerFocus(e);
              printWhenFontsReady();
            }}
          >
            <Printer size={15} className="text-pollen" aria-hidden="true" />
            <span className="dock-btn-text">Print handout</span>
          </button>
        </div>
      </nav>

      {overviewOpen ? (
        <OverviewGrid
          currentIndex={slideIndex}
          onSelect={(index) => {
            setSlideIndex(index);
            setOverviewOpen(false);
          }}
          onClose={() => setOverviewOpen(false)}
        />
      ) : null}

      {drawerOpen ? (
        <FacilitatorDrawer
          slideIndex={slideIndex}
          elapsedSeconds={elapsedSeconds}
          onClose={() => setDrawerOpen(false)}
          onPrev={goPrev}
          onNext={goNext}
        />
      ) : null}

      {journalOpen ? <JournalPackModal onClose={() => setJournalOpen(false)} /> : null}
    </div>
  );
}
