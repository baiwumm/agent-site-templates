import { Code2, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { content } from '../content';
import type { CanvasTone, DampingMode } from '../types/compare';
import { CodeDrawer } from './CodeDrawer';
import { ControlsPopover } from './ControlsPopover';

interface StageCornerChromeProps {
  muted: boolean;
  onToggleMute: () => void;
  damping: DampingMode;
  onDampingChange: (mode: DampingMode) => void;
  showPills: boolean;
  onShowPillsChange: (shown: boolean) => void;
  canvasTone: CanvasTone;
  onCanvasToneChange: (tone: CanvasTone) => void;
  isSweeping: boolean;
  onAutoSweep: () => void;
  onResetSplit: () => void;
  exportedCode: string;
  dampingLabel: string;
}

/**
 * Floating stage chrome pinned at the bottom-right 16px inset.
 *
 * The outer wrapper carries `data-stage-chrome` (neutral hook for host galleries
 * to hide chrome in automated card thumbnails / hover videos) and is completely
 * decoupled from the slider and artwork components.
 */
export function StageCornerChrome(props: StageCornerChromeProps) {
  const {
    muted,
    onToggleMute,
    damping,
    onDampingChange,
    showPills,
    onShowPillsChange,
    canvasTone,
    onCanvasToneChange,
    isSweeping,
    onAutoSweep,
    onResetSplit,
    exportedCode,
    dampingLabel,
  } = props;

  const [controlsOpen, setControlsOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  const chromeRootRef = useRef<HTMLDivElement | null>(null);
  const controlsButtonRef = useRef<HTMLButtonElement | null>(null);
  const codeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Close Controls popover on outside click (clicks inside popover or chrome pill are ignored).
  useEffect(() => {
    if (!controlsOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && chromeRootRef.current && !chromeRootRef.current.contains(target)) {
        setControlsOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [controlsOpen]);

  // Escape closes Controls popover and restores focus to its trigger.
  useEffect(() => {
    if (!controlsOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setControlsOpen(false);
        controlsButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [controlsOpen]);

  const handleToggleControls = () => {
    setControlsOpen((prev) => !prev);
    setCodeOpen(false);
  };

  const handleToggleCode = () => {
    setCodeOpen((prev) => !prev);
    setControlsOpen(false);
  };

  const handleCloseCode = () => {
    setCodeOpen(false);
  };

  return (
    <div data-stage-chrome className="fixed right-4 bottom-4 z-30">
      <div ref={chromeRootRef} className="relative">
        {controlsOpen ? (
          <ControlsPopover
            damping={damping}
            onDampingChange={onDampingChange}
            showPills={showPills}
            onShowPillsChange={onShowPillsChange}
            canvasTone={canvasTone}
            onCanvasToneChange={onCanvasToneChange}
            isSweeping={isSweeping}
            onAutoSweep={onAutoSweep}
            onResetSplit={onResetSplit}
          />
        ) : null}

        <div className="flex h-9.5 items-center rounded-full border border-[#E1DCD0] bg-[#FAF9F5]/95 px-1 shadow-[0_10px_30px_-10px_rgba(28,25,23,0.18)] backdrop-blur-md">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? content.chrome.soundOffLabel : content.chrome.soundOnLabel}
            aria-pressed={!muted}
            title={muted ? content.chrome.soundOnLabel : content.chrome.soundOnShort}
            className="flex h-8 min-w-9 items-center justify-center rounded-full px-2 text-[#1C1917] outline-none transition-all duration-140 hover:bg-[#EFECE4] focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-95"
          >
            {muted ? (
              <VolumeX size={15} strokeWidth={2} className="text-[#78716C]" aria-hidden="true" />
            ) : (
              <Volume2 size={15} strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          <span className="mx-0.5 h-4 w-px bg-[#E1DCD0]" aria-hidden="true" />

          <button
            ref={controlsButtonRef}
            type="button"
            onClick={handleToggleControls}
            aria-expanded={controlsOpen}
            aria-controls="stage-controls-popover"
            aria-haspopup="dialog"
            className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none transition-all duration-140 focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-95 ${
              controlsOpen
                ? 'bg-[#1C1917] text-[#FAF9F5]'
                : 'text-[#1C1917] hover:bg-[#EFECE4]'
            }`}
          >
            <SlidersHorizontal size={14} strokeWidth={2} aria-hidden="true" />
            <span>{content.chrome.controlsLabel}</span>
          </button>

          <span className="mx-0.5 h-4 w-px bg-[#E1DCD0]" aria-hidden="true" />

          <button
            ref={codeButtonRef}
            type="button"
            onClick={handleToggleCode}
            aria-expanded={codeOpen}
            aria-haspopup="dialog"
            className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium outline-none transition-all duration-140 focus-visible:ring-2 focus-visible:ring-[#C89B63] active:scale-95 ${
              codeOpen
                ? 'bg-[#1C1917] text-[#FAF9F5]'
                : 'text-[#1C1917] hover:bg-[#EFECE4]'
            }`}
          >
            <Code2 size={14} strokeWidth={2} aria-hidden="true" />
            <span>{content.chrome.codeLabel}</span>
          </button>
        </div>
      </div>

      {codeOpen ? (
        <CodeDrawer
          code={exportedCode}
          dampingLabel={dampingLabel}
          showPills={showPills}
          onClose={handleCloseCode}
          returnFocusRef={codeButtonRef as RefObject<HTMLButtonElement | null>}
        />
      ) : null}
    </div>
  );
}
