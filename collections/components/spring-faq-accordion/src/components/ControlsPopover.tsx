import { X, RotateCcw } from 'lucide-react';
import type { ControlsCopy } from '../content';
import type { ExpansionMode, SpringPreset } from '../types/faq';

interface ControlsPopoverProps {
  copy: ControlsCopy;
  expansionMode: ExpansionMode;
  preset: SpringPreset;
  onExpansionModeChange: (mode: ExpansionMode) => void;
  onPresetChange: (preset: SpringPreset) => void;
  onReset: () => void;
  onClose: () => void;
}

const PRESET_ORDER: SpringPreset[] = ['silk', 'snappy', 'editorial'];

const MODES: Array<{ value: ExpansionMode; labelKey: 'modeMultiLabel' | 'modeSingleLabel'; descriptionKey: 'modeMultiDescription' | 'modeSingleDescription' }> = [
  { value: 'multi', labelKey: 'modeMultiLabel', descriptionKey: 'modeMultiDescription' },
  { value: 'single', labelKey: 'modeSingleLabel', descriptionKey: 'modeSingleDescription' },
];

export function ControlsPopover({
  copy,
  expansionMode,
  preset,
  onExpansionModeChange,
  onPresetChange,
  onReset,
  onClose,
}: ControlsPopoverProps) {
  const activeMode = MODES.find((mode) => mode.value === expansionMode) ?? MODES[0];

  return (
    <div
      role="dialog"
      aria-label={copy.title}
      className="stage-popover fixed bottom-15.5 right-4 z-40 w-74 max-w-[calc(100vw-24px)] rounded-2xl border border-[#E4DDD0] bg-[#FCFBF8] p-4 shadow-[0_24px_60px_-28px_rgba(74,54,33,0.36),0_2px_6px_rgba(74,54,33,0.06)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-[1.05rem] font-semibold leading-tight tracking-[-0.015em] text-[#1E1B18]">
            {copy.title}
          </h2>
          <p className="mt-1 text-[11.5px] leading-[1.5] text-[#5E574E]">{copy.description}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeLabel}
          title={copy.closeLabel}
          className="-mr-1 -mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-[#8B8276] transition-colors duration-150 hover:bg-[#F7F3EA] hover:text-[#1E1B18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/35"
        >
          <X aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        </button>
      </div>

      <div className="mt-4">
        <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#8B8276]">
          {copy.modeLabel}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl border border-[#E4DDD0] bg-[#F7F3EA] p-1">
          {MODES.map((mode) => {
            const active = mode.value === expansionMode;
            return (
              <button
                key={mode.value}
                type="button"
                onClick={() => onExpansionModeChange(mode.value)}
                aria-pressed={active}
                className={`h-8.5 rounded-lg text-[11.5px] font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/35 ${
                  active
                    ? 'bg-[#FCFBF8] text-[#1E1B18] shadow-[0_1px_2px_rgba(74,54,33,0.10)]'
                    : 'text-[#5E574E] hover:text-[#1E1B18]'
                }`}
              >
                {copy[mode.labelKey]}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[10.5px] leading-[1.45] text-[#8B8276]">
          {copy[activeMode.descriptionKey]}
        </p>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#8B8276]">
            {copy.presetLabel}
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#A79D8F]">
            {copy.presetPhysicsLabel}
          </p>
        </div>
        <div className="mt-2 space-y-1">
          {PRESET_ORDER.map((value) => {
            const item = copy.presets[value];
            const active = value === preset;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onPresetChange(value)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/35 ${
                  active
                    ? 'border-[#B84A27]/40 bg-[#F3E4DC]/55'
                    : 'border-transparent hover:border-[#E4DDD0] hover:bg-[#F7F3EA]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-3 items-center justify-center rounded-full border ${
                    active ? 'border-[#B84A27]' : 'border-[#C4BAA9]'
                  }`}
                >
                  {active && <span className="size-1.5 rounded-full bg-[#B84A27]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-[12px] font-medium ${
                        active ? 'text-[#1E1B18]' : 'text-[#3A342D]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-[9.5px] text-[#8B8276]">{item.physics}</span>
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-[1.4] text-[#8B8276]">
                    {item.note}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[#E4DDD0] bg-[#FCFBF8] text-[11.5px] font-medium text-[#1E1B18] transition duration-200 hover:bg-[#F7F3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/30 active:scale-98"
      >
        <RotateCcw aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        {copy.resetLabel}
      </button>
    </div>
  );
}
