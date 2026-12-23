import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { agendaModules, slides, totalAgendaMinutes, uiContent } from '../content';
import { formatHMS } from '../lib/format';

interface InstructorDrawerProps {
  slideIndex: number;
  elapsedSeconds: number;
  clockRunning: boolean;
  onPauseClock: () => void;
  onResumeClock: () => void;
  onResetClock: () => void;
  onJumpTo: (index: number) => void;
  onClose: () => void;
}

export default function InstructorDrawer({
  slideIndex,
  elapsedSeconds,
  clockRunning,
  onPauseClock,
  onResumeClock,
  onResetClock,
  onJumpTo,
  onClose,
}: InstructorDrawerProps) {
  const slide = slides[slideIndex];
  const note = slide.facilitation;
  const elapsedMin = elapsedSeconds / 60;
  let activeModule = agendaModules[0];
  agendaModules.forEach((m) => {
    if (elapsedMin >= m.startMin) activeModule = m;
  });
  const pacingPct = Math.min(100, (elapsedMin / totalAgendaMinutes) * 100);

  return (
    <aside
      className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-102.5 bg-card border-l border-rule shadow-overlay flex flex-col no-print overlay-fade"
      aria-label={uiContent.drawerTitle}
    >
      <div className="px-5 py-4 border-b border-rule flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display font-bold text-[18px] text-ink m-0">{uiContent.drawerTitle}</h2>
          <span className="keycap">{uiContent.notesKey}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-md border border-rule bg-paper text-muted hover:text-ink flex items-center justify-center"
          aria-label={uiContent.close}
          autoFocus
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Live session clock + 3h pacing */}
        <div className="rounded-lg bg-paper border border-rule p-4">
          <div className="flex items-center justify-between">
            <span className="card-kicker">{uiContent.sessionTimerTitle}</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-diag-deep">
              <span className={`w-1.5 h-1.5 rounded-full ${clockRunning ? 'bg-diag' : 'bg-faint'}`} />
              {clockRunning ? 'RUNNING' : 'PAUSED'}
            </span>
          </div>
          <div className="font-mono text-[34px] font-semibold text-ink tabular-nums tracking-tight mt-1">{formatHMS(elapsedSeconds)}</div>
          <div className="flex items-center gap-2 mt-2.5">
            {clockRunning ? (
              <button
                type="button"
                onClick={onPauseClock}
                className="h-8 px-3 rounded-md bg-card border border-rule text-ink-soft font-medium text-[12px] inline-flex items-center gap-1.5 hover:border-blueprint-line hover:text-blueprint"
              >
                <Pause size={13} aria-hidden="true" />
                {uiContent.pauseClock}
              </button>
            ) : (
              <button
                type="button"
                onClick={onResumeClock}
                className="h-8 px-3 rounded-md bg-blueprint text-white font-medium text-[12px] inline-flex items-center gap-1.5 hover:bg-blueprint-deep"
              >
                <Play size={13} aria-hidden="true" />
                {uiContent.resumeClock}
              </button>
            )}
            <button
              type="button"
              onClick={onResetClock}
              className="h-8 px-3 rounded-md bg-card border border-rule text-muted font-medium text-[12px] inline-flex items-center gap-1.5 hover:text-ink"
            >
              <RotateCcw size={12} aria-hidden="true" />
              {uiContent.resetClock}
            </button>
          </div>
          <div className="mt-4 pt-3 border-t border-rule">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted">
              <span>{uiContent.agendaPacingLabel}</span>
              <span>
                {Math.floor(elapsedMin)} / {totalAgendaMinutes} min
              </span>
            </div>
            <div className="mt-2.5 relative h-2.5 rounded-full bg-rule overflow-hidden">
              <div className="absolute inset-0 flex">
                {agendaModules.map((m) => {
                  const passed = elapsedMin >= m.startMin + m.durationMin;
                  const current = m.id === activeModule.id;
                  return (
                    <div
                      key={m.id}
                      className={`h-full border-r border-card last:border-r-0 ${passed ? 'bg-blueprint' : current ? 'bg-blueprint/55' : ''}`}
                      style={{ width: `${(m.durationMin / totalAgendaMinutes) * 100}%` }}
                    />
                  );
                })}
              </div>
              <div
                className="absolute inset-y-0 w-0.5 bg-ink transition-all duration-300"
                style={{ left: `min(100%, ${pacingPct}%)` }}
              />
            </div>
            <p className="font-mono text-[11px] text-blueprint mt-2 mb-0">
              Clock suggests: {activeModule.title} ({activeModule.timeWindow})
            </p>
          </div>
        </div>

        {/* Current slide facilitation notes */}
        <div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono text-[11px] font-semibold text-blueprint bg-blueprint-soft rounded px-2 py-1">
              SLIDE {slide.number} / 12
            </span>
            <span className="font-mono text-[11px] text-muted">
              {uiContent.suggestedPaceLabel}: <strong className="text-ink">{note.suggestedMin} min</strong> · {note.windowLabel}
            </span>
          </div>
          <h3 className="font-display font-bold text-[19px] text-ink mt-2.5 leading-snug m-0">{slide.shortTitle}</h3>
        </div>

        <div className="rounded-lg bg-blueprint-soft/60 border border-blueprint-line p-3.5">
          <div className="card-kicker text-blueprint">{uiContent.keyMessageLabel}</div>
          <p className="text-[13.5px] font-medium text-ink leading-snug mt-1.5 mb-0">{note.keyMessage}</p>
        </div>

        <div>
          <div className="card-kicker mb-2.5">{uiContent.talkingLabel}</div>
          <ul className="m-0 pl-4 list-disc space-y-2 text-[13px] text-ink-soft leading-snug">
            {note.talkingPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-diag-soft border border-diag-line p-3.5">
          <div className="card-kicker text-diag-deep">{uiContent.askRoomLabel}</div>
          <p className="text-[13px] text-ink leading-snug mt-1.5 mb-0">{note.askRoom}</p>
        </div>

        <div className="rounded-lg bg-breakout-soft border border-breakout-line p-3.5">
          <div className="card-kicker text-breakout-deep">{uiContent.watchForLabel}</div>
          <p className="text-[13px] text-ink leading-snug mt-1.5 mb-0">{note.watchFor}</p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-rule bg-paper shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onJumpTo(Math.max(0, slideIndex - 1))}
            disabled={slideIndex === 0}
            className="h-8 px-3 rounded-md border border-rule bg-card text-[12px] font-medium text-ink-soft inline-flex items-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            Prev
          </button>
          <span className="font-mono text-[11px] text-muted">{slide.number} / 12</span>
          <button
            type="button"
            onClick={() => onJumpTo(Math.min(slides.length - 1, slideIndex + 1))}
            disabled={slideIndex === slides.length - 1}
            className="h-8 px-3 rounded-md border border-rule bg-card text-[12px] font-medium text-ink-soft inline-flex items-center gap-1 disabled:opacity-40"
          >
            Next
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
        <p className="font-mono text-[10px] text-faint leading-relaxed mt-2 mb-0 text-center">{uiContent.drawerHint}</p>
      </div>
    </aside>
  );
}
