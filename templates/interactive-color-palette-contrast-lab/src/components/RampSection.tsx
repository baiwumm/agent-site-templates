import { Check, Copy } from 'lucide-react';
import { useCopy } from '../hooks/useCopy';
import { brand, ramp as rampCopy } from '../content';
import { contrastRatio, WCAG } from '../lib/color/contrast';
import type { RampStep } from '../lib/color/ramp';
import { cn, formatRatio } from '../lib/format';
import { inkFor } from '../lib/palette';
import type { ViewSwatch, ViewModel } from '../lib/view';
import { card } from './ui';

interface RampSectionProps {
  ramp: RampStep[];
  view: ViewModel;
}

function RatioPill({ label, ratio, title }: { label: string; ratio: number; title: string }) {
  const pass = ratio >= WCAG.aa;
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1 rounded-sm px-1 py-0.5 font-mono text-[10px] leading-none tabular-nums',
        pass ? 'bg-(--sim-pass-soft) text-(--sim-pass)' : 'bg-(--sim-fail-soft) text-(--sim-fail)',
      )}
    >
      <b className="font-semibold">{label}</b>
      {formatRatio(ratio)}
    </span>
  );
}

/** One step of the strip: colour block (click to copy) above the hex and OKLCH readout. */
function Swatch({ step, shown }: { step: RampStep; shown: ViewSwatch }) {
  const { copied, copy } = useCopy();
  const onWhite = contrastRatio(step.luminance, 1);
  const onBlack = contrastRatio(step.luminance, 0);
  const oklch = `${step.lch.L.toFixed(2)} ${step.lch.C.toFixed(2)} ${Math.round(step.lch.H)}`;

  return (
    // `relative` keeps the absolutely positioned live-region span inside this cell:
    // without a positioned ancestor it attaches to the viewport and escapes the
    // strip's scroll clipping, widening the document.
    <div className="relative bg-panel">
      <button
        type="button"
        onClick={() => copy(step.hex)}
        title={`oklch(${step.lch.L.toFixed(3)} ${step.lch.C.toFixed(3)} ${step.lch.H.toFixed(1)})`}
        aria-label={`Step ${step.step} ${step.hex}: copy hex`}
        className="group relative -outline-offset-3 block h-29 w-full cursor-pointer text-left after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity hover:after:opacity-8"
        style={{ backgroundColor: shown.hex, color: inkFor(shown.luminance) }}
      >
        <span className="absolute top-2 left-2.5 font-mono text-xs font-medium">{step.step}</span>
        <span aria-hidden="true" className="absolute top-2 right-2.5 grid size-5 place-items-center">
          {copied ? (
            <Check className="size-4 animate-pop" strokeWidth={2.25} />
          ) : (
            <Copy
              className="size-3.5 opacity-0 transition-opacity duration-150 group-hover:opacity-60 group-focus-visible:opacity-100"
              strokeWidth={1.75}
            />
          )}
        </span>
        <span className="absolute inset-x-2.5 bottom-2 flex items-center gap-1">
          <RatioPill
            label={rampCopy.onWhite}
            ratio={onWhite}
            title={`${formatRatio(onWhite)}:1 with white text on step ${step.step}`}
          />
          <RatioPill
            label={rampCopy.onBlack}
            ratio={onBlack}
            title={`${formatRatio(onBlack)}:1 with black text on step ${step.step}`}
          />
        </span>
      </button>
      <div className="flex flex-col gap-1 px-2 py-2">
        <p className="font-mono text-xs leading-none font-medium text-ink">{step.hex}</p>
        <p className="font-mono text-[10px] leading-none whitespace-nowrap text-muted">
          {oklch}
          {step.clamped && <span className="text-faint" title="Gamut-clamped"> *</span>}
        </p>
      </div>
      <span role="status" className="sr-only">
        {copied ? `Copied ${step.hex}` : ''} {step.clamped ? 'Gamut-clamped.' : ''}
      </span>
    </div>
  );
}

/** The live 11-step ramp: step, ratio badges on the colour, hex and OKLCH underneath. */
export function RampSection({ ramp, view }: RampSectionProps) {
  return (
    <section id="ramp" aria-labelledby="ramp-title" className={cn(card, 'scroll-mt-20')}>
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-2">
        <h1 id="ramp-title" className="flex items-baseline gap-2 font-mono text-xs font-medium tracking-[0.08em] text-ink-soft uppercase">
          <span className="text-faint" aria-hidden="true">
            01
          </span>
          <span className="sr-only">{brand.name} — </span>
          OKLCH 11-step perceptual scale
        </h1>
        <p className="hidden items-center gap-1.5 font-mono text-xs text-muted sm:flex">
          <Copy aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
          {rampCopy.copyHint}
        </p>
      </div>
      {/* The strip scrolls inside its card on narrow screens; the scroller and the grid are
          separate boxes so the grid can keep its natural width. */}
      <div className="scroll overflow-x-auto">
        <div className="grid w-max min-w-full grid-cols-[repeat(11,minmax(7.5rem,1fr))] gap-px bg-hairline">
          {ramp.map((step) => (
            <Swatch key={step.step} step={step} shown={view.steps[step.step]} />
          ))}
        </div>
      </div>
    </section>
  );
}
