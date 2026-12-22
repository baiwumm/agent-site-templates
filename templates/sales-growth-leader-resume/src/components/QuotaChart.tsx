import { useState } from 'react'
import { TrendingUp } from 'lucide-react'
import { content, quotaAverage } from '../content'
import { useElementWidth } from '../hooks/useElementWidth'
import { fill } from './ui'

// The viewBox is the measured card width, so type stays at its true pixel size at every
// breakpoint; below 560px the layout switches to a compact geometry.
const WIDE_VIEWBOX = 760
const COMPACT_BELOW = 560
const HEIGHT = 236
const COMPACT_HEIGHT = 240
// Attainment maps onto 170% so the value label above the tallest bar stays inside the box.
const SCALE_MAX = 170
const GRID_LINES = [0, 50, 100, 150]

function signedDelta(delta: number): string {
  return `${delta >= 0 ? '+' : '−'}${Math.abs(delta)} pts`
}

/** Interactive 8-quarter attainment bars against a dashed 100% target. Portfolio Mode only. */
export default function QuotaChart() {
  const quota = content.quota
  const [frameRef, width] = useElementWidth<HTMLDivElement>()
  // Hover wins while the pointer is on a column; otherwise the keyboard-focused bar stays lit.
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const active = hovered ?? focused

  const compact = width > 0 && width < COMPACT_BELOW
  const viewWidth = width > 0 ? Math.round(width) : WIDE_VIEWBOX
  const viewHeight = compact ? COMPACT_HEIGHT : HEIGHT
  const pad = { top: 26, right: compact ? 8 : 92, bottom: 30, left: compact ? 32 : 40 }
  const plotWidth = viewWidth - pad.left - pad.right
  const plotBottom = viewHeight - pad.bottom
  const slot = plotWidth / quota.quarters.length
  const barWidth = compact ? Math.max(16, Math.min(28, slot - 10)) : 50
  const fontSize = compact ? 10 : 11
  const yFor = (value: number) => pad.top + (plotBottom - pad.top) * (1 - value / SCALE_MAX)
  const targetY = yFor(quota.target)

  const readout =
    active === null
      ? quota.readoutIdle
      : fill(quota.readout, {
          quarter: quota.quarters[active].label,
          value: quota.quarters[active].value,
          delta: signedDelta(quota.quarters[active].value - quota.target),
        })

  return (
    <section aria-labelledby="quota-title" className="card paper:hidden mt-4 p-4 lg:p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="quota-title" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <TrendingUp className="size-4 text-revenue" aria-hidden="true" />
          {quota.title}
          <span className="font-normal text-body">{quota.versus}</span>
        </h2>
        <p className="font-mono text-xs text-body">
          {quota.averagePrefix} <strong className="font-semibold text-ink">{quotaAverage()}%</strong> ·{' '}
          {quota.aboveTarget}
        </p>
      </header>

      <div ref={frameRef}>
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="mt-3 block w-full"
          role="img"
          aria-label={quota.chartDescription}
        >
          {GRID_LINES.map((line) => (
            <g key={line}>
              <line x1={pad.left} x2={pad.left + plotWidth} y1={yFor(line)} y2={yFor(line)} stroke="var(--color-rule)" />
              <text
                x={pad.left - 6}
                y={yFor(line)}
                textAnchor="end"
                dominantBaseline="middle"
                fontFamily="var(--font-mono)"
                fontSize={fontSize}
                fill="var(--color-muted)"
              >
                {line}%
              </text>
            </g>
          ))}

          <line
            x1={pad.left}
            x2={pad.left + plotWidth}
            y1={targetY}
            y2={targetY}
            stroke="var(--color-navy)"
            strokeDasharray="4 4"
          />
          {!compact && (
            <text
              x={pad.left + plotWidth + 8}
              y={targetY}
              dominantBaseline="middle"
              fontFamily="var(--font-mono)"
              fontSize={fontSize}
              fill="var(--color-navy)"
            >
              {quota.targetLabel}
            </text>
          )}

          {quota.quarters.map((quarter, index) => {
            const columnX = pad.left + slot * index
            const barX = columnX + (slot - barWidth) / 2
            const barY = yFor(quarter.value)
            const isActive = active === index
            const dimmed = active !== null && !isActive
            const delta = quarter.value - quota.target

            return (
              <g key={quarter.label}>
                {/* The full-height column is the hover / focus target; the bar below is the visual. */}
                <rect
                  x={columnX}
                  y={pad.top}
                  width={slot}
                  height={plotBottom - pad.top}
                  fill="transparent"
                  tabIndex={0}
                  role="img"
                  aria-label={`${quarter.label}: ${quarter.value}% of quota, ${signedDelta(delta)} against target`}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setFocused(index)}
                  onBlur={() => setFocused(null)}
                  className="cursor-pointer outline-none"
                />
                <rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={plotBottom - barY}
                  rx="2"
                  fill={isActive ? 'var(--color-navy)' : 'var(--color-revenue)'}
                  opacity={dimmed ? 0.5 : 1}
                  // Let the hover / focus column behind the bar receive every pointer event.
                  pointerEvents="none"
                  className="transition-opacity duration-200"
                  aria-hidden="true"
                />
                <text
                  x={barX + barWidth / 2}
                  y={barY - 6}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize={compact ? fontSize : 12}
                  fontWeight="500"
                  fill="var(--color-ink)"
                  aria-hidden="true"
                >
                  {quarter.value}%
                </text>
                <text
                  x={barX + barWidth / 2}
                  y={plotBottom + 17}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize={fontSize}
                  fill="var(--color-body)"
                  aria-hidden="true"
                >
                  {quarter.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs text-body">
        <p className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-revenue" aria-hidden="true" />
            {quota.seriesLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-navy" aria-hidden="true" />
            {quota.targetLabel}
          </span>
        </p>
        <p aria-live="polite" className="font-mono text-xs text-ink">
          {readout}
        </p>
      </div>
    </section>
  )
}
