import { Check, Copy, Download, X } from 'lucide-react';
import { useMemo } from 'react';
import { useCopy } from '../hooks/useCopy';
import { exportCopy, type TokenTab } from '../content';
import type { RampStep } from '../lib/color/ramp';
import { downloadFile } from '../lib/clipboard';
import { simulateHex, type Cvd } from '../lib/color/cvd';
import { cn } from '../lib/format';
import { MAX_SAVED, type SavedPalette } from '../lib/storage';
import { buildTokens, exportFilename } from '../lib/tokens';
import { card, Segmented, SectionTitle } from './ui';

interface ExportPanelProps {
  ramp: RampStep[];
  name: string;
  cvd: Cvd;
  tab: TokenTab;
  onTab: (tab: TokenTab) => void;
  saved: SavedPalette[];
  /** Index of the saved entry matching the current curve, or -1. */
  activeSavedIndex: number;
  onLoad: (palette: SavedPalette) => void;
  onRemove: (id: string) => void;
}

const MIME: Record<TokenTab, string> = {
  css: 'text/css',
  tailwind: 'text/css',
  json: 'application/json',
};

/** Token code tabs with copy + download, and the list of palettes saved in localStorage. */
export function ExportPanel({
  ramp,
  name,
  cvd,
  tab,
  onTab,
  saved,
  activeSavedIndex,
  onLoad,
  onRemove,
}: ExportPanelProps) {
  const { copied, copy } = useCopy();
  const code = useMemo(() => buildTokens(tab, ramp, name), [tab, ramp, name]);
  const savedCopy = exportCopy.saved;

  function download() {
    downloadFile(exportFilename(tab, name), code, MIME[tab]);
  }

  return (
    <section id="export" aria-labelledby="export-title" className={cn(card, 'min-w-0 scroll-mt-20')}>
      <header className="flex h-10 items-center justify-between gap-3 border-b border-hairline px-4">
        <SectionTitle index="07" id="export-title">
          {exportCopy.title}
        </SectionTitle>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => copy(code)}
            className={cn(
              'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150',
              copied ? 'bg-(--sim-pass-soft) text-(--sim-pass)' : 'text-ink hover:bg-wash',
            )}
          >
            {copied ? (
              <Check aria-hidden="true" className="size-3.5" strokeWidth={2} />
            ) : (
              <Copy aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            )}
            {copied ? exportCopy.copied : exportCopy.copy}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-ink px-2.5 text-xs font-medium text-paper no-underline transition-colors duration-150 hover:bg-ink/85"
          >
            <Download aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {exportCopy.download}
          </button>
        </div>
      </header>

      <div className="border-b border-hairline px-4">
        <Segmented
          variant="tabs"
          label="Token format"
          panelId="token-panel"
          options={exportCopy.tabs}
          value={tab}
          onChange={onTab}
        />
      </div>

      <pre
        id="token-panel"
        role="tabpanel"
        tabIndex={0}
        aria-label={`${exportCopy.tabs.find((item) => item.id === tab)?.label ?? ''} for ${name}`}
        className="scroll m-3 h-52 overflow-auto rounded-sm border border-hairline bg-wash p-3 font-mono text-[11.5px] leading-[1.65] text-ink-soft"
      >
        <code>{code}</code>
      </pre>
      <p className="px-4 pb-3 text-xs text-muted">{exportCopy.note}</p>

      <div className="border-t border-hairline">
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <h3 className="font-mono text-xs font-medium tracking-[0.08em] text-ink-soft uppercase">
            {savedCopy.title}
          </h3>
          <span className="font-mono text-[11px] text-muted">
            {saved.length}/{MAX_SAVED}
          </span>
        </div>

        {saved.length === 0 ? (
          <p className="px-4 pt-2 pb-4 text-xs leading-relaxed text-muted">{savedCopy.empty}</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {saved.map((palette, index) => {
              const active = index === activeSavedIndex;
              return (
                <li key={palette.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className="flex shrink-0 overflow-hidden rounded-sm border border-hairline"
                    aria-hidden="true"
                  >
                    {palette.hexes.map((hex, hexIndex) => (
                      <i key={hexIndex} className="w-2.5 h-5" style={{ background: simulateHex(hex, cvd) }} />
                    ))}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">{palette.name}</p>
                    <p className="truncate font-mono text-[10px] text-muted">
                      500 {savedCopy.on} {palette.hexes[5]}
                    </p>
                  </div>
                  {active && (
                    <span className="rounded-sm bg-(--sim-pass-soft) px-1.5 py-0.5 font-mono text-[10px] font-semibold text-(--sim-pass)">
                      {savedCopy.active}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onLoad(palette)}
                    className="h-7 cursor-pointer rounded-md px-2 text-xs font-medium text-ink transition-colors duration-150 hover:bg-wash"
                  >
                    {savedCopy.load}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(palette.id)}
                    aria-label={`${savedCopy.remove} ${palette.name}`}
                    className="grid size-7 cursor-pointer place-items-center rounded-md text-muted transition-colors duration-150 hover:bg-(--sim-fail-soft) hover:text-(--sim-fail)"
                  >
                    <X aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="px-4 pt-1 pb-4 text-[11px] text-muted">{savedCopy.limit}</p>
      </div>
    </section>
  );
}
