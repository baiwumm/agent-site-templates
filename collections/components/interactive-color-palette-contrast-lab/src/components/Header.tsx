import { Bookmark, Check, Download, Eye } from 'lucide-react';
import { brand, cvdModes, header } from '../content';
import type { Cvd } from '../lib/color/cvd';
import { cn } from '../lib/format';
import { Segmented, BrandMark } from './ui';

interface HeaderProps {
  cvd: Cvd;
  onCvd: (cvd: Cvd) => void;
  onSave: () => void;
  /** The current ramp is already in the saved list. */
  saved: boolean;
  onExport: () => void;
}

/** Compact dark-console toolbar: brand, CVD simulation, save and jump-to-export. */
export function Header({ cvd, onCvd, onSave, saved, onExport }: HeaderProps) {
  return (
    <header className="border-b border-hairline bg-paper/95 backdrop-blur-md lg:sticky lg:top-0 lg:z-40">
      <div className="mx-auto flex max-w-360 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 xl:px-6 lg:min-h-14 lg:flex-nowrap lg:py-2">
        <a href="#ramp" aria-label={brand.homeLabel} className="order-1 flex shrink-0 items-center gap-2.5 rounded-md">
          <BrandMark className="size-5.5" />
          <span className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink">
            {brand.name}
          </span>
          <span className="hidden rounded-md border border-hairline bg-panel px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted sm:inline">
            {brand.tag}
          </span>
        </a>

        <div className="scroll order-3 w-full overflow-x-auto lg:order-2 lg:ml-auto lg:w-auto">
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

        <div className="order-2 ml-auto flex items-center gap-2 lg:order-3 lg:ml-0">
          <button
            type="button"
            onClick={onSave}
            disabled={saved}
            aria-pressed={saved}
            className={cn(
              'inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-panel px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150',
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
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-semibold text-paper transition-opacity duration-150 hover:opacity-90"
          >
            <Download aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {header.export}
          </button>
        </div>
      </div>
    </header>
  );
}
