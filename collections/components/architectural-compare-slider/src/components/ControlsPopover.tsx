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

const sectionLabelClass = 'font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#6E6255] whitespace-nowrap';
const choiceBaseClass =
  'rounded-[4px] px-2.5 py-1.5 text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#E4572E]';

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
      className="animate-popover-in absolute right-0 bottom-13 z-40 w-74 max-w-[calc(100vw-32px)] origin-bottom-right rounded-[6px] border-2 border-[#1B1713] bg-[#F4EDDC] p-4 shadow-[6px_7px_0_rgba(0,0,0,0.45)]"
    >
      <div className="mb-3.5">
        <h2 className="font-display text-[19px] leading-tight font-bold tracking-[-0.01em] text-[#1B1713]">
          {content.controls.title}
        </h2>
        <p className="mt-0.5 text-[11.5px] text-[#5B5146]">{content.controls.subtitle}</p>
      </div>

      {/* Spring damping */}
      <div className="mb-3.5">
        <p id="ctrl-damping-label" className={`${sectionLabelClass} mb-2`}>
          {content.controls.dampingLabel}
        </p>
        <div
          role="group"
          aria-labelledby="ctrl-damping-label"
          className="grid grid-cols-3 gap-1 rounded-[5px] bg-[#E4D9C1] p-1"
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
                    ? 'bg-[#1B1713] text-[#F4EDDC] shadow-sm'
                    : 'text-[#5B5146] hover:bg-[#EFE6D2] hover:text-[#1B1713]'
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
          className="flex rounded-[5px] bg-[#E4D9C1] p-0.5"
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
                className={`rounded-[4px] px-2.5 py-1 text-[11.5px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#E4572E] ${
                  active
                    ? 'bg-[#1B1713] text-[#F4EDDC] shadow-sm'
                    : 'text-[#5B5146] hover:text-[#1B1713]'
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
                className={`flex min-h-8 items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#E4572E] ${
                  active
                    ? 'bg-[#E4D9C1] font-medium text-[#1B1713]'
                    : 'text-[#4A4035] hover:bg-[#EFE6D2] hover:text-[#1B1713]'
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
                  <span className="font-mono text-[10.5px] text-[#6E6255]">{tone.hex}</span>
                  {active ? (
                    <span className="size-1.5 rounded-full bg-[#E4572E]" aria-hidden="true" />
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
            className={`flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#E4572E] active:scale-98 ${
              isSweeping
                ? 'bg-[#E4572E]/22 text-[#1C1917] ring-1 ring-[#C89B63]/50'
                : 'bg-[#1B1713] text-[#F4EDDC] hover:bg-[#332C24]'
            }`}
          >
            <Play size={12} strokeWidth={2.2} aria-hidden="true" />
            <span>{isSweeping ? content.controls.autoSweepActive : content.controls.autoSweep}</span>
          </button>
          <button
            type="button"
            onClick={onResetSplit}
            className="flex min-h-9 items-center justify-center gap-1.5 rounded-[5px] border border-[#C9BCA1] bg-[#EFE6D2] px-3 text-[12px] font-medium text-[#1C1917] outline-none transition-all duration-150 hover:bg-[#E4D9C1] focus-visible:ring-2 focus-visible:ring-[#E4572E] active:scale-98"
          >
            <RotateCcw size={12} strokeWidth={2.2} aria-hidden="true" />
            <span>{content.controls.resetSplit}</span>
          </button>
        </div>
      </div>

      {/* Press stock note — replaces any external inspiration link */}
      <div className="mt-3.5 flex items-center justify-between border-t border-dashed border-[#B9AB90] pt-2.5 font-mono text-[10px] tracking-[0.05em] text-[#5B5146] uppercase">
        <span>{content.controls.specLabel}</span>
        <span>{content.paperStock}</span>
      </div>
    </div>
  );
}
