import { ArrowLeftRight, Check, Copy, ShieldCheck, X } from 'lucide-react';
import { cvdModes, inspectorCopy } from '../content';
import { contrastRatio, grade, WCAG, type Grade } from '../lib/color/contrast';
import type { Cvd } from '../lib/color/cvd';
import { cn, formatRatio } from '../lib/format';
import { labelOf, type Palette, type Pair } from '../lib/palette';
import type { ViewModel } from '../lib/view';
import { useCopy } from '../hooks/useCopy';
import { card, SectionTitle, StatusPill } from './ui';

interface PairInspectorProps {
  pair: Pair;
  palette: Palette;
  view: ViewModel;
  cvd: Cvd;
  onSwap: () => void;
}

const GRADE_TEXT: Record<Grade, string> = { aaa: 'AAA', aa: 'AA', fail: 'Fail' };

function Badge({ pass, children, title }: { pass: boolean; children: string; title: string }) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex min-w-13 items-center justify-center gap-1 rounded-sm px-1.5 py-1 font-mono text-[10px] font-semibold leading-none',
        pass ? 'bg-(--sim-pass-soft) text-(--sim-pass)' : 'bg-(--sim-fail-soft) text-(--sim-fail)',
      )}
    >
      {pass ? (
        <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />
      ) : (
        <X aria-hidden="true" className="size-3" strokeWidth={2.5} />
      )}
      {children}
    </span>
  );
}

/** FG / BG card: colour chip, role label, hex with copy, OKLCH coordinates. */
function SideCard({ role, name, hex, lch, luminance }: {
  role: string;
  name: string;
  hex: string;
  lch: { L: number; C: number; H: number };
  luminance: number;
}) {
  const { copied, copy } = useCopy();
  return (
    <div className="min-w-0 flex-1 rounded-md border border-hairline bg-wash p-2.5">
      <p className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">{role}</p>
      <div className="mt-1.5 flex items-center gap-2">
        <span
          className="size-6 shrink-0 rounded-sm ring-1 ring-black/10"
          style={{ background: hex }}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-ink">{name}</span>
          <span className="block font-mono text-[10px] text-muted">
            {lch.L.toFixed(2)} {lch.C.toFixed(2)} {Math.round(lch.H)}
          </span>
        </span>
      </div>
      <button
        type="button"
        onClick={() => copy(hex)}
        aria-label={`${role} ${hex}: copy hex`}
        className="mt-2 inline-flex w-full cursor-pointer items-center justify-between rounded-sm px-1 py-0.5 font-mono text-xs font-medium text-ink transition-colors duration-150 hover:bg-panel"
      >
        {hex}
        {copied ? (
          <Check aria-hidden="true" className="size-3.5 text-(--sim-pass)" strokeWidth={2.5} />
        ) : (
          <Copy aria-hidden="true" className="size-3.5 text-muted" strokeWidth={1.75} />
        )}
      </button>
      <span className="sr-only" role="status">
        {copied ? `Copied ${hex}` : ''} Y = {luminance.toFixed(3)}
      </span>
    </div>
  );
}

/** The pinned pair: FG/BG cards, its ratio, the three WCAG checks, a live preview and the simulated view. */
export function PairInspector({ pair, palette, view, cvd, onSwap }: PairInspectorProps) {
  const ratio = contrastRatio(palette.swatches[pair.fg].luminance, palette.swatches[pair.bg].luminance);
  const level = grade(ratio);
  const simulated = cvd !== 'normal';
  const cvdLabel = cvdModes.find((mode) => mode.id === cvd)?.label ?? cvd;
  const simulatedRatio = contrastRatio(view.swatches[pair.fg].luminance, view.swatches[pair.bg].luminance);
  const [normal, large, ui] = inspectorCopy.checks;
  const ramp = palette.ramp;

  return (
    <aside className={cn(card, 'flex min-w-0 flex-col')} aria-labelledby="inspector-title">
      <header className="flex h-10 items-center justify-between gap-3 border-b border-hairline px-4">
        <SectionTitle
          index="05"
          id="inspector-title"
          icon={<ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={1.75} />}
        >
          {inspectorCopy.title}
        </SectionTitle>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSwap}
            title={`Swap the pair to ${labelOf(pair.bg)} on ${labelOf(pair.fg)}`}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium text-ink transition-colors duration-150 hover:bg-wash"
          >
            <ArrowLeftRight aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {inspectorCopy.swap}
          </button>
          <StatusPill tone={level === 'fail' ? 'fail' : 'pass'} className="px-2 py-1 text-[11px]">
            {GRADE_TEXT[level]}
          </StatusPill>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex gap-2.5">
          <SideCard
            role={inspectorCopy.foreground}
            name={labelOf(pair.fg)}
            hex={view.swatches[pair.fg].hex}
            lch={ramp[pair.fg]}
            luminance={palette.swatches[pair.fg].luminance}
          />
          <SideCard
            role={inspectorCopy.background}
            name={labelOf(pair.bg)}
            hex={view.swatches[pair.bg].hex}
            lch={ramp[pair.bg]}
            luminance={palette.swatches[pair.bg].luminance}
          />
        </div>

        <p className="flex items-baseline gap-1.5" aria-hidden="true">
          <span className="font-display text-[44px] leading-none font-semibold tracking-[-0.04em] tabular-nums">
            {ratio.toFixed(2)}
          </span>
          <span className="font-mono text-sm text-muted">: 1</span>
        </p>

        <ul className="divide-y divide-hairline border-y border-hairline">
          <li className="flex items-center justify-between gap-3 py-2 text-xs">
            <span className="font-medium text-ink">{normal.label}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted">{normal.detail}</span>
              {ratio >= WCAG.aaa ? (
                <Badge pass title="Normal text passes AAA">{GRADE_TEXT.aaa}</Badge>
              ) : (
                <Badge pass={ratio >= WCAG.aa} title="Normal text, AA threshold 4.5:1">
                  {ratio >= WCAG.aa ? GRADE_TEXT.aa : inspectorCopy.fail}
                </Badge>
              )}
            </span>
          </li>
          <li className="flex items-center justify-between gap-3 py-2 text-xs">
            <span className="font-medium text-ink">{large.label}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted">{large.detail}</span>
              <Badge pass={ratio >= WCAG.large} title="Large text, threshold 3:1">
                {ratio >= WCAG.large ? inspectorCopy.pass : inspectorCopy.fail}
              </Badge>
            </span>
          </li>
          <li className="flex items-center justify-between gap-3 py-2 text-xs">
            <span className="font-medium text-ink">{ui.label}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted">{ui.detail}</span>
              <Badge pass={ratio >= WCAG.large} title="UI components and graphical objects, threshold 3:1">
                {ratio >= WCAG.large ? inspectorCopy.pass : inspectorCopy.fail}
              </Badge>
            </span>
          </li>
        </ul>

        <div>
          <p className="mb-1.5 font-mono text-[10px] tracking-[0.08em] text-muted uppercase">
            {inspectorCopy.previewLabel}
          </p>
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: view.swatches[pair.bg].hex, color: view.swatches[pair.fg].hex }}
          >
            <p className="font-display text-lg leading-snug font-bold">{inspectorCopy.preview.heading}</p>
            <p className="mt-1.5 text-sm leading-relaxed">{inspectorCopy.preview.body}</p>
            <span
              className="mt-3 inline-flex rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{ borderColor: view.swatches[pair.fg].hex }}
            >
              {inspectorCopy.preview.control}
            </span>
          </div>
        </div>

        {simulated && (
          <p
            role="status"
            className="flex items-center justify-between gap-3 rounded-sm border border-hairline bg-wash px-2.5 py-2 text-xs text-muted"
          >
            <span>
              {inspectorCopy.simulated}{' '}
              <span className="font-medium text-ink">{cvdLabel}</span>
            </span>
            <span className="flex items-center gap-1.5 font-mono font-medium tabular-nums">
              {formatRatio(simulatedRatio)}:1
              <StatusPill tone={simulatedRatio >= WCAG.aa ? 'pass' : 'fail'}>
                {GRADE_TEXT[grade(simulatedRatio)]}
              </StatusPill>
            </span>
          </p>
        )}

        <p className="mt-auto text-xs text-muted">{inspectorCopy.hint}</p>
      </div>
    </aside>
  );
}
