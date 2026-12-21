interface CountCellProps {
  value: number
  label: string
  pulse?: number
  pulseEnabled?: boolean
}

/** One countdown unit: instant-swapping tabular digits over an uppercase label. */
export default function CountCell({ value, label, pulse = 0, pulseEnabled = false }: CountCellProps) {
  const pulsing = pulseEnabled && pulse > 0

  return (
    <div className="flex w-17 shrink-0 flex-col items-center gap-2.5 min-[640px]:w-19.5">
      <span className="flex h-10 items-center font-display text-[40px] font-bold leading-none tracking-[-0.02em] text-bone tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
      <span
        key={pulse}
        className={`text-[11px] font-medium uppercase leading-none tracking-[0.14em] text-mist min-[640px]:tracking-[0.18em]${
          pulsing ? ' count-label-pulse' : ''
        }`}
      >
        {label}
      </span>
    </div>
  )
}
