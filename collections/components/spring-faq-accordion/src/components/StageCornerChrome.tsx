import { useEffect, useRef, useState } from 'react';
import { Code2, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { CodeDrawer } from './CodeDrawer';
import { ControlsPopover } from './ControlsPopover';
import type { ChromeCopy, CodeCopy, ControlsCopy } from '../content';
import type { ExpansionMode, SpringPreset } from '../types/faq';

interface StageCornerChromeProps {
  chromeCopy: ChromeCopy;
  controlsCopy: ControlsCopy;
  codeCopy: CodeCopy;
  expansionMode: ExpansionMode;
  preset: SpringPreset;
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  onExpansionModeChange: (mode: ExpansionMode) => void;
  onPresetChange: (preset: SpringPreset) => void;
  onReset: () => void;
  codeSource: string;
}

type Panel = 'controls' | 'code' | null;

const TRIGGER_BASE =
  'inline-flex h-full items-center justify-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/40 focus-visible:ring-inset';

export function StageCornerChrome({
  chromeCopy,
  controlsCopy,
  codeCopy,
  expansionMode,
  preset,
  soundEnabled,
  onSoundEnabledChange,
  onExpansionModeChange,
  onPresetChange,
  onReset,
  codeSource,
}: StageCornerChromeProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const controlsTriggerRef = useRef<HTMLButtonElement>(null);
  const codeTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!panel) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      const trigger = panel === 'controls' ? controlsTriggerRef.current : codeTriggerRef.current;
      setPanel(null);
      trigger?.focus();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [panel]);

  useEffect(() => {
    if (panel !== 'controls') return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (controlsTriggerRef.current?.contains(target)) return;
      setPanel(null);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [panel]);

  useEffect(() => {
    if (panel !== 'code') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      codeTriggerRef.current?.focus();
    };
  }, [panel]);

  const togglePanel = (next: Exclude<Panel, null>) => {
    setPanel((current) => (current === next ? null : next));
  };

  const closePanel = () => {
    setPanel(null);
  };

  return (
    <div
      data-vf-stage-chrome
      className="fixed bottom-4 right-4 z-30 flex flex-col items-end"
    >
      {panel === 'controls' && (
        <div ref={popoverRef}>
          <ControlsPopover
            copy={controlsCopy}
            expansionMode={expansionMode}
            preset={preset}
            onExpansionModeChange={onExpansionModeChange}
            onPresetChange={onPresetChange}
            onReset={() => {
              onReset();
              setPanel(null);
            }}
            onClose={closePanel}
          />
        </div>
      )}

      <CodeDrawer open={panel === 'code'} copy={codeCopy} source={codeSource} onClose={closePanel} />

      <div className="inline-flex h-9.5 items-center rounded-full border border-[#E4DDD0] bg-[#FCFBF8]/95 p-0.5 shadow-[0_10px_26px_-16px_rgba(74,54,33,0.4),0_1px_2px_rgba(74,54,33,0.06)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => onSoundEnabledChange(!soundEnabled)}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? chromeCopy.muteLabel : chromeCopy.unmuteLabel}
          title={soundEnabled ? chromeCopy.audioOnLabel : chromeCopy.audioOffLabel}
          className={`${TRIGGER_BASE} relative w-8 px-0 text-[#5E574E] hover:bg-[#F7F3EA] hover:text-[#1E1B18]`}
        >
          {soundEnabled ? (
            <Volume2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
          ) : (
            <VolumeX aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
          )}
          <span
            aria-hidden="true"
            className={`absolute right-1.75 top-1.75 size-1 rounded-full transition-colors duration-200 ${
              soundEnabled ? 'bg-[#2E6F56]' : 'bg-[#C4BAA9]'
            }`}
          />
        </button>

        <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-[#E4DDD0]" />

        <button
          ref={controlsTriggerRef}
          type="button"
          onClick={() => togglePanel('controls')}
          aria-expanded={panel === 'controls'}
          aria-haspopup="dialog"
          className={`${TRIGGER_BASE} ${
            panel === 'controls'
              ? 'bg-[#F7F3EA] text-[#B84A27]'
              : 'text-[#1E1B18] hover:bg-[#F7F3EA]'
          }`}
        >
          <SlidersHorizontal aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
          {chromeCopy.controlsLabel}
        </button>

        <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-[#E4DDD0]" />

        <button
          ref={codeTriggerRef}
          type="button"
          onClick={() => togglePanel('code')}
          aria-expanded={panel === 'code'}
          aria-haspopup="dialog"
          className={`${TRIGGER_BASE} ${
            panel === 'code' ? 'bg-[#F7F3EA] text-[#B84A27]' : 'text-[#1E1B18] hover:bg-[#F7F3EA]'
          }`}
        >
          <Code2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
          {chromeCopy.codeLabel}
        </button>
      </div>
    </div>
  );
}
