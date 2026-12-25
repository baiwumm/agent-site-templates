import { Play, RotateCcw } from 'lucide-react';
import { content } from '../content';
import type { CanvasTone, DampingMode } from '../types/compare';

interface ControlsPopoverProps {
  damping: DampingMode;
  onDampingChange: (mode: DampingMode) => void;
  showPills: boolean;
  onShowPillsChange: (shown: boolean) => void;
  canvasTone: CanvasTone;
  onCanvasToneChange: (tone: CanvasTone) => void;
  isSweeping: boolean;
  onAutoSweep: () => void;
  onResetSplit: () => void;
}

const sectionLabelClass = 'font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#78716C] whitespace-nowrap';
const choiceBaseClass =
  'rounded-full px-2.5 py-1.5 text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#C89B63]';

export function ControlsPopover({
  damping,
  onDampingChange,
  showPills,
  onShowPillsChange,
  canvasTone,
  onCanvasToneChange,
  isSweeping,
  onAutoSweep,
  onResetSplit,
}: ControlsPopoverProps) {
  return (
    <div
      id="stage-controls-popover"
      role="dialog"
      aria-label={content.controls.title}
      className="animate-popover-in absolute right-0 bottom-13 z-40 w-74 max-w-[calc(100vw-32px)] origin-bottom-right rounded-2xl border border-[#E1DCD0] bg-[#FAF9F5]/96 p-4 shadow-[0_22px_54px_-14px_rgba(28,25,23,0.16)] backdrop-blur-xl"
    >
      <div className="mb-3.5">
        <h2 className="font-serif text-[19px] leading-tight font-semibold text-[#1C1917]">
          {content.controls.title}
        </h2>
        <p className="mt-0.5 text-[11.5px] text-[#78716C]">{content.controls.subtitle}</p>
      </div>

      {/* Spring damping */}
      <div className="mb-3.5">
        <p id="ctrl-damping-label" className={`${sectionLabelClass} mb-2`}>
          {content.controls.dampingLabel}
        </p>
        <div
          role="group"
          aria-labelledby="ctrl-damping-label"
          className="grid grid-cols-3 gap-1 rounded-full bg-[#EFECE4] p-1"
        >
          {content.dampingModes.map((mode) => {
            const active = mode.id === damping;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => onDampingChange(mode.id)}
                className={`${choiceBaseClass} px-1.5 ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF9F5] shadow-sm'
                    : 'text-[#78716C] hover:bg-white/70 hover:text-[#1C1917]'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Percentage readout pills */}
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <span className={`${sectionLabelClass} shrink-0`}>{content.controls.pillsLabel}</span>
        <div
          role="group"
          aria-label={content.controls.pillsLabel}
          className="flex rounded-full bg-[#EFECE4] p-0.5"
        >
          {[
            { label: content.controls.pillsShown, value: true },
            { label: content.controls.pillsHidden, value: false },
          ].map((option) => {
            const active = option.value === showPills;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => onShowPillsChange(option.value)}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#C89B63] ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF9F5] shadow-sm'
                    : 'text-[#78716C] hover:text-[#1C1917]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage canvas swatches */}
      <div className="mb-3.5">
        <p id="ctrl-canvas-label" className={`${sectionLabelClass} mb-2`}>
          {content.controls.canvasLabel}
        </p>
        <div role="group" aria-labelledby="ctrl-canvas-label" className="flex flex-col gap-1">
          {content.canvasTones.map((tone) => {
            const active = tone.id === canvasTone;
            return (
              <button
                key={tone.id}
                type="button"
                aria-pressed={active}
                onClick={() => onCanvasToneChange(tone.id)}
                className={`flex min-h-8 items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[12px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#C89B63] ${
                  active
                    ? 'bg-[#EFECE4] font-medium text-[#1C1917]'
                    : 'text-[#5E5752] hover:bg-[#F2EFE8] hover:text-[#1C1917]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="size-4 shrink-0 rounded-full border border-[#1C1917]/22 shadow-inner"
                    style={{ backgroundColor: tone.swatch }}
                    aria-hidden="true"
                  />
                  <span>{tone.label}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] text-[#78716C]">{tone.hex}</span>
                  {active ? (
                    <span className="size-1.5 rounded-full bg-[#C89B63]" aria-hidden="true" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <p className={`${sectionLabelClass} mb-2`}>{content.controls.actionsLabel}</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onAutoSweep}
            className={`flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-98 ${
              isSweeping
                ? 'bg-[#C89B63]/22 text-[#1C1917] ring-1 ring-[#C89B63]/50'
                : 'bg-[#1C1917] text-[#FAF9F5] hover:bg-[#2E2925]'
            }`}
          >
            <Play size={12} strokeWidth={2.2} aria-hidden="true" />
            <span>{isSweeping ? content.controls.autoSweepActive : content.controls.autoSweep}</span>
          </button>
          <button
            type="button"
            onClick={onResetSplit}
            className="flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[#E1DCD0] bg-white/60 px-3 text-[12px] font-medium text-[#1C1917] outline-none transition-all duration-150 hover:bg-white focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-98"
          >
            <RotateCcw size={12} strokeWidth={2.2} aria-hidden="true" />
            <span>{content.controls.resetSplit}</span>
          </button>
        </div>
      </div>

      {/* Voluntary inspiration credit, tucked inside popover to keep canvas free of footers */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[#E1DCD0] pt-2.5 text-[10.5px] text-[#78716C]">
        <span>{content.controls.creditPrefix}</span>
        <a
          href={content.controls.creditUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#5E5752] underline decoration-[#D6CFC2] underline-offset-4 transition-colors hover:text-[#1C1917] hover:decoration-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B63]"
        >
          {content.controls.creditLabel} ↗
        </a>
      </div>
    </div>
  );
}
