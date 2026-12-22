import { content, quotaAverage } from '../content'

export default function Scoreboard() {
  const scoreboard = content.scoreboard
  const { arr } = scoreboard
  const cells = [{ value: `${quotaAverage()}%`, ...scoreboard.quotaMetric }, ...scoreboard.metrics]

  return (
    <section
      aria-label={scoreboard.ariaLabel}
      className="mt-7 grid gap-px overflow-hidden rounded-md border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr] paper:block paper:divide-y paper:divide-rule paper:rounded-none paper:border-0 paper:bg-transparent"
    >
      <div className="bg-sheet p-4 lg:p-5 paper:flex paper:flex-wrap paper:items-baseline paper:gap-x-3 paper:p-0 paper:py-2.5">
        <p className="font-mono text-xl font-semibold tracking-tight text-ink paper:text-base">
          {arr.from} <span aria-hidden="true" className="font-normal text-body">→</span> {arr.to} {arr.suffix}
        </p>
        <p className="mt-1 text-xs text-body paper:mt-0">{arr.label}</p>
        <ArrSpark />
        <p className="mt-2 text-xs text-body paper:mt-0">{arr.caption}</p>
      </div>

      {cells.map((cell) => (
        <div
          key={cell.label}
          className="bg-sheet p-4 lg:p-5 paper:flex paper:flex-wrap paper:items-baseline paper:gap-x-3 paper:p-0 paper:py-2.5"
        >
          <p className="font-mono text-2xl font-medium tracking-tight text-ink paper:text-base">{cell.value}</p>
          <p className="mt-1.5 text-[13px] leading-snug font-medium text-ink paper:mt-0">{cell.label}</p>
          <p className="mt-2 text-xs leading-relaxed text-body paper:mt-0">{cell.note}</p>
        </div>
      ))}
    </section>
  )
}

/** Twelve-to-sixteen bar ARR trajectory, tinted from slate to navy as the tenure progresses. */
function ArrSpark() {
  const { arr } = content.scoreboard
  const { series } = arr
  const max = Math.max(...series)
  const step = 320 / series.length

  return (
    <figure className="mt-4 paper:hidden">
      <svg viewBox="0 0 320 44" className="block w-full" role="img" aria-label={`${arr.startLabel} to ${arr.endLabel}`}>
        {series.map((value, index) => {
          const height = 8 + (value / max) * 30
          return (
            <rect
              key={index}
              x={index * step}
              y={42 - height}
              width={step - 4}
              height={height}
              rx={1.5}
              fill={index === series.length - 1 ? 'var(--color-navy)' : mix('#c9d1db', '#1e3a5f', index / (series.length - 1))}
            />
          )
        })}
      </svg>
      <figcaption className="mt-1.5 flex justify-between font-mono text-[11px] text-muted">
        <span>{arr.startLabel}</span>
        <span>{arr.endLabel}</span>
      </figcaption>
    </figure>
  )
}

/** Linear blend of two hex colours; t = 0 gives `from`, t = 1 gives `to`. */
function mix(from: string, to: string, t: number): string {
  const channel = (hex: string, offset: number) => Number.parseInt(hex.slice(offset, offset + 2), 16)
  const blend = (offset: number) => Math.round(channel(from, offset) * (1 - t) + channel(to, offset) * t)
  return `#${[1, 3, 5].map((offset) => blend(offset).toString(16).padStart(2, '0')).join('')}`
}
