import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { cvdModes, specimen } from '../content';
import type { Cvd } from '../lib/color/cvd';
import { cn } from '../lib/format';
import { inkFor, type Palette } from '../lib/palette';
import { card, SectionTitle } from './ui';

interface SpecimenProps {
  palette: Palette;
  cvd: Cvd;
}

/** Three shares of the stat bar, drawn with light / mid / dark ramp steps. */
const SHARES = [
  { step: 300, width: '48%' },
  { step: 500, width: '34%' },
  { step: 800, width: '18%' },
] as const;

/**
 * Live UI specimen: every colour comes from the active ramp through the
 * --s50 … --s950 custom properties, so the CVD simulation reaches it too.
 */
export function Specimen({ palette, cvd }: SpecimenProps) {
  const [value, setValue] = useState<string>(specimen.input.value);
  const cvdLabel = cvdModes.find((mode) => mode.id === cvd)?.label ?? cvd;
  const onPrimary = inkFor(palette.steps[600].luminance);

  return (
    <section aria-labelledby="specimen-title" className={cn(card, 'min-w-0')}>
      <header className="flex h-10 items-center justify-between gap-3 border-b border-hairline px-4">
        <SectionTitle index="06" id="specimen-title">
          {specimen.title} · {specimen.product}
        </SectionTitle>
        <span className="font-mono text-xs text-muted">{cvdLabel}</span>
      </header>

      <div className="specimen-grid flex flex-col gap-4 rounded-b-lg p-4 lg:p-5">
        {/* Buttons: primary, secondary, ghost — styled from steps 600 / 100 / 700 */}
        <div role="group" aria-label={specimen.buttons.group} className="flex flex-wrap gap-2.5">
          <span
            className="inline-flex h-9 items-center rounded-lg bg-(--s600) px-4 text-sm font-semibold"
            style={{ color: onPrimary }}
          >
            {specimen.buttons.primary}
          </span>
          <span className="inline-flex h-9 items-center rounded-lg border border-(--s200) bg-(--s100) px-4 text-sm font-semibold text-(--s700)">
            {specimen.buttons.secondary}
          </span>
          <span className="inline-flex h-9 items-center rounded-lg border border-(--s600)/40 px-4 text-sm font-semibold text-(--s700)">
            {specimen.buttons.ghost}
          </span>
        </div>

        {/* Status alert: tinted surface with a mid-step icon */}
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-(--s200) bg-(--s50) p-3.5"
        >
          <CircleCheck aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-(--s600)" strokeWidth={2} />
          <p className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-(--s900)">{specimen.alert.title}</span>
            <span className="mt-0.5 block text-[13px] text-(--s800)">{specimen.alert.body}</span>
          </p>
          <span className="text-[13px] font-semibold text-(--s700) underline underline-offset-2">
            {specimen.alert.action}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Mini stat card */}
          <div className="rounded-lg border border-hairline bg-panel p-4">
            <p className="text-xs text-muted">{specimen.stat.label}</p>
            <p className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                {specimen.stat.value}
              </span>
              <span className="rounded-sm bg-(--sim-pass-soft) px-1.5 py-0.5 font-mono text-[10px] font-semibold text-(--sim-pass)">
                {specimen.stat.delta}
              </span>
            </p>
            <div
              className="mt-3 flex h-2 gap-px overflow-hidden rounded-sm"
              role="img"
              aria-label={specimen.stat.legend
                .map((name, index) => `${name} ${SHARES[index].width}`)
                .join(', ')}
            >
              {SHARES.map((share) => (
                <i
                  key={share.step}
                  className="h-full"
                  style={{ width: share.width, background: `var(--s${share.step})` }}
                />
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
              {specimen.stat.legend.map((name, index) => (
                <li key={name} className="flex items-center gap-1.5">
                  <i className="size-2 rounded-full" style={{ background: `var(--s${SHARES[index].step})` }} aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
            <span
              className="mt-3.5 inline-flex h-8 items-center rounded-lg bg-(--s600) px-3 text-xs font-semibold"
              style={{ color: onPrimary }}
            >
              {specimen.stat.action}
            </span>
          </div>

          {/* Input field */}
          <div>
            <label htmlFor="specimen-input" className="text-xs font-medium text-ink-soft">
              {specimen.input.label}
            </label>
            <input
              id="specimen-input"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-(--s300) bg-panel px-3 text-sm text-ink transition-[box-shadow] duration-150 focus:border-(--s500) focus:ring-2 focus:ring-(--s500)/35 focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-muted">{specimen.input.hint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
