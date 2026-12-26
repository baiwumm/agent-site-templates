interface CountCellProps {
  value: number
  label: string
}

/** One countdown unit inside a recessed meter window: tabular mono digits over a tiny mono unit label. */
export default function CountCell({ value, label }: CountCellProps) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center rounded-md border border-hairline bg-recess px-1 py-2.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.55)]">
      <span className="font-mono text-[28px] font-medium leading-none tracking-[-0.02em] text-cream tabular-nums sm:text-[32px] xl:text-[34px]">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-2 font-mono text-[9px] uppercase leading-none tracking-[0.16em] text-muted sm:text-[10px]">
        {label}
      </span>
    </div>
  )
}
