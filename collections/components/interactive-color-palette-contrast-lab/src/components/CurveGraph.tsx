import { useMemo } from 'react';
import { curveCopy } from '../content';
import { fitGamut } from '../lib/color/oklch';
import type { RampStep } from '../lib/color/ramp';
import { cn, formatDegrees } from '../lib/format';
import type { ViewModel } from '../lib/view';
import { card, SectionTitle } from './ui';

interface CurveGraphProps {
  ramp: RampStep[];
  view: ViewModel;
  hue: number;
}

const WIDTH = 560;
const HEIGHT = 190;
const MARGIN = { left: 36, right: 14, top: 14, bottom: 26 };
const CHROMA_MAX = 0.34;
const EDGE_SAMPLES = 48;

const CHROMA_TICKS = [
  { value: 0, label: '0' },
  { value: 0.1, label: '.1' },
  { value: 0.2, label: '.2' },
  { value: 0.3, label: '.3' },
] as const;

const LIGHTNESS_TICKS = [
  { value: 1, label: '1' },
  { value: 0.5, label: '.5' },
  { value: 0, label: '0' },
] as const;

const LABELLED_STEPS = new Set([50, 500, 950]);

const x = (chroma: number) =>
  MARGIN.left + (chroma / CHROMA_MAX) * (WIDTH - MARGIN.left - MARGIN.right);
const y = (lightness: number) =>
  MARGIN.top + (1 - lightness) * (HEIGHT - MARGIN.top - MARGIN.bottom);

/**
 * Lightness × chroma graph: the sRGB gamut slice at the base hue as an outline,
 * with the 11 ramp steps plotted inside it. Steps that hit the gamut edge
 * carry a dashed ring.
 */
export function CurveGraph({ ramp, view, hue }: CurveGraphProps) {
  const edge = useMemo(() => {
    const points: string[] = [`M ${x(0)},${y(0.03)}`, `L ${x(0)},${y(0.99)}`];
    for (let index = 0; index <= EDGE_SAMPLES; index += 1) {
      const L = 0.03 + (0.96 * index) / EDGE_SAMPLES;
      const { C } = fitGamut({ L, C: 0.4, H: hue });
      points.push(`L ${x(C).toFixed(1)},${y(L).toFixed(1)}`);
    }
    return `${points.join(' ')} Z`;
  }, [hue]);

  const line = ramp
    .map((step) => `${x(step.lch.C).toFixed(1)},${y(step.lch.L).toFixed(1)}`)
    .join(' ');

  const clampedCount = ramp.filter((step) => step.clamped).length;

  const lightnessLabelY = (HEIGHT + MARGIN.top - MARGIN.bottom) / 2;

  return (
    <section
      aria-labelledby="curve-title"
      className={cn(card, 'flex min-w-0 flex-col')}
    >
      <header className="flex h-10 items-center justify-between gap-3 border-b border-hairline px-4">
        <SectionTitle id="curve-title">
          {curveCopy.title}
        </SectionTitle>
        <p className="font-mono text-xs text-muted">
          {curveCopy.slice} {formatDegrees(hue)}
        </p>
      </header>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Lightness and chroma of the 11 ramp steps inside the sRGB gamut at hue ${Math.round(hue)} degrees`}
        className="block w-full flex-1"
      >
        {/* sRGB gamut slice at the base hue */}
        <path d={edge} fill="var(--color-wash)" stroke="var(--color-faint)" strokeWidth="1" />

        {/* grid */}
        {CHROMA_TICKS.filter((tick) => tick.value > 0).map((tick) => (
          <line
            key={tick.value}
            x1={x(tick.value)}
            x2={x(tick.value)}
            y1={y(1)}
            y2={y(0)}
            stroke="var(--color-hairline)"
          />
        ))}
        {[0.25, 0.5, 0.75].map((level) => (
          <line
            key={level}
            x1={x(0)}
            x2={x(CHROMA_MAX)}
            y1={y(level)}
            y2={y(level)}
            stroke="var(--color-hairline)"
            strokeDasharray="2 3"
          />
        ))}
        <line x1={x(0)} x2={x(0)} y1={y(1)} y2={y(0)} stroke="var(--color-faint)" />
        <line x1={x(0)} x2={x(CHROMA_MAX)} y1={y(0)} y2={y(0)} stroke="var(--color-faint)" />

        {/* axes */}
        {CHROMA_TICKS.map((tick) => (
          <text
            key={tick.value}
            x={x(tick.value)}
            y={HEIGHT - 8}
            textAnchor={tick.value === 0 ? 'start' : 'middle'}
            className="fill-muted font-mono text-[9px]"
          >
            {tick.label}
          </text>
        ))}
        {LIGHTNESS_TICKS.map((tick) => (
          <text
            key={tick.value}
            x={MARGIN.left - 8}
            y={y(tick.value) + 3}
            textAnchor="end"
            className="fill-muted font-mono text-[9px]"
          >
            {tick.label}
          </text>
        ))}
        <text
          x={WIDTH - MARGIN.right}
          y={HEIGHT - 8}
          textAnchor="end"
          className="fill-faint font-mono text-[9px]"
        >
          {curveCopy.chroma}
        </text>
        <text
          x="10"
          y={lightnessLabelY}
          textAnchor="middle"
          transform={`rotate(-90 10 ${lightnessLabelY})`}
          className="fill-faint font-mono text-[9px]"
        >
          {curveCopy.lightness}
        </text>

        {/* the ramp */}
        <polyline
          points={line}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="1.25"
          strokeLinejoin="round"
          opacity="0.75"
        />
        {ramp.map((step) => {
          const cx = x(step.lch.C);
          const cy = y(step.lch.L);
          const name = `Step ${step.step}: L ${step.lch.L.toFixed(3)}, C ${step.lch.C.toFixed(3)}, H ${Math.round(step.lch.H)}°${
            step.clamped ? ' (gamut-clamped)' : ''
          }`;
          return (
            <g key={step.step}>
              <title>{name}</title>
              {step.clamped && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="8.5"
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.55"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r="5"
                fill={view.steps[step.step].hex}
                stroke="var(--color-panel)"
                strokeWidth="1.5"
              />
              {LABELLED_STEPS.has(step.step) && (
                <text
                  x={cx + 11}
                  y={cy + 3.5}
                  className="fill-ink-soft font-mono text-[9px] font-medium"
                >
                  {step.step}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="flex items-center justify-between gap-3 border-t border-hairline px-4 py-2 font-mono text-[11px] text-muted">
        <span>
          L range: {ramp[0]?.lch.L.toFixed(2)} → {ramp.at(-1)?.lch.L.toFixed(2)}
        </span>
        <span className={clampedCount > 0 ? 'text-ink-soft' : undefined}>
          {clampedCount > 0
            ? `${clampedCount} sRGB gamut-clamped step${clampedCount === 1 ? '' : 's'}`
            : 'All steps inside the sRGB gamut'}
        </span>
      </p>
    </section>
  );
}
