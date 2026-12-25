import { Palette } from 'lucide-react';
import { railCopy, type Preset } from '../content';
import { cn } from '../lib/format';
import { card, SectionTitle } from './ui';

interface PresetRailProps {
  presets: readonly Preset[];
  /** Per preset, three displayed colours (light / mid / dark) for the swatch dots. */
  presetDots: readonly (readonly string[])[];
  /** Index of the preset matching the current curve, or -1 when custom. */
  activeIndex: number;
  currentName: string;
  onSelectPreset: (index: number) => void;
}

/** Left-rail starter palette cards with colour-dot strips and active state. */
export function PresetRail({ presets, presetDots, activeIndex, currentName, onSelectPreset }: PresetRailProps) {
  return (
    <section aria-labelledby="preset-rail-title" className={cn(card, 'min-w-0 p-3.5')}>
      <div className="flex items-center justify-between gap-2 px-1">
        <SectionTitle id="preset-rail-title" icon={<Palette aria-hidden="true" className="size-3.5" strokeWidth={1.75} />}>
          {railCopy.presetsTitle}
        </SectionTitle>
      </div>

      <div className="mt-2.5 rounded-lg border border-hairline bg-paper px-3 py-2">
        <p className="m-0 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">{railCopy.activeScale}</p>
        <p className="m-0 mt-0.5 truncate font-display text-sm font-semibold text-ink" title={currentName}>
          {currentName}
        </p>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
        {presets.map((preset, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={preset.name}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectPreset(index)}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors duration-150',
                active
                  ? 'border-ink bg-wash text-ink'
                  : 'border-hairline bg-panel text-ink-soft hover:bg-wash hover:text-ink',
              )}
            >
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">{preset.name}</span>
                <span className="mt-0.5 block font-mono text-[10px] text-muted">
                  {preset.hue}° · C {preset.chroma.toFixed(2)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
                {presetDots[index]?.map((dot, dotIndex) => (
                  <i
                    key={dotIndex}
                    className="size-2.5 rounded-full ring-1 ring-white/15"
                    style={{ background: dot }}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
