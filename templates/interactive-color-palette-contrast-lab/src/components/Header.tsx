import { Bookmark, Check, Download, Eye } from 'lucide-react';
import { brand, cvdModes, header, type Preset } from '../content';
import type { Cvd } from '../lib/color/cvd';
import { cn } from '../lib/format';
import { Segmented, BrandMark } from './ui';

interface HeaderProps {
  presets: readonly Preset[];
  /** Per preset, three displayed colours (light / mid / dark) for the chip dots. */
  presetDots: readonly (readonly string[])[];
  /** Index of the preset matching the current curve, or -1 when it is custom. */
  activeIndex: number;
  cvd: Cvd;
  onCvd: (cvd: Cvd) => void;
  onSelectPreset: (index: number) => void;
  onSave: () => void;
  /** The current ramp is already in the saved list. */
  saved: boolean;
}

/** Compact 60px studio toolbar: brand, starter presets, CVD simulation, save and export. */
export function Header({
  presets,
  presetDots,
  activeIndex,
  cvd,
  onCvd,
  onSelectPreset,
  onSave,
  saved,
}: HeaderProps) {
  return (
    <header className="border-b border-hairline bg-paper/90 backdrop-blur-md wide:sticky wide:top-0 wide:z-40">
      <div className="mx-auto flex max-w-352 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 wide:h-15 wide:flex-nowrap wide:px-6 wide:py-0">
        <a
          href="#ramp"
          aria-label={brand.homeLabel}
          className="order-1 flex shrink-0 items-center gap-2 rounded-sm"
        >
          <BrandMark className="size-5" />
          <span className="font-display text-[15px] font-semibold tracking-[-0.01em]">
            {brand.name}
          </span>
        </a>

        {/* The preset strip scrolls inside its own box on narrow screens. */}
        <div className="scroll order-4 -mx-1 w-full overflow-x-auto rounded-lg px-1 wide:order-2 wide:mx-0 wide:w-auto wide:flex-1 wide:overflow-visible">
          <nav
            aria-label={header.presetsLabel}
            className="flex w-max min-w-full items-center justify-center gap-0.5 rounded-lg border border-hairline bg-panel p-0.5"
          >
            {presets.map((preset, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={preset.name}
                  type="button"
                  aria-pressed={active}
                  title={`Load ${preset.name}`}
                  onClick={() => onSelectPreset(index)}
                  className={cn(
                    'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150',
                    active ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-wash hover:text-ink',
                  )}
                >
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {presetDots[index]?.map((dot, dotIndex) => (
                      <i
                        key={dotIndex}
                        className="size-1.5 rounded-full ring-1 ring-black/10"
                        style={{ background: dot }}
                      />
                    ))}
                  </span>
                  {preset.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="scroll order-3 w-full overflow-x-auto wide:order-3 wide:w-auto wide:overflow-visible">
          <Segmented
            label={header.cvdLabel}
            options={cvdModes}
            value={cvd}
            onChange={onCvd}
            dense
            className="max-w-full"
            icon={
              <Eye
                aria-hidden="true"
                className="mx-1.5 size-4 shrink-0 text-muted"
                strokeWidth={1.75}
              />
            }
          />
        </div>

        <div className="order-2 ml-auto flex items-center gap-1.5 wide:order-4 wide:ml-0">
          <button
            type="button"
            onClick={onSave}
            disabled={saved}
            aria-pressed={saved}
            className={cn(
              'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-panel px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150',
              saved ? 'text-pass' : 'text-ink hover:bg-wash',
            )}
          >
            {saved ? (
              <Check aria-hidden="true" className="size-3.5" strokeWidth={2} />
            ) : (
              <Bookmark aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            )}
            <span>{saved ? header.saved : header.save}</span>
          </button>
          <a
            href="#export"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-2.5 text-xs font-semibold text-paper no-underline whitespace-nowrap transition-colors duration-150 hover:bg-ink/85"
          >
            <Download aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {header.export}
          </a>
        </div>
      </div>
    </header>
  );
}
