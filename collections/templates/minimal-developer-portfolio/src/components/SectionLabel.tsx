/** Mono section index marker (e.g. "01 / SELECTED WORK") with optional meta and hairline. */
export function SectionLabel({
  index,
  label,
  meta,
}: {
  index: string
  label: string
  meta?: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <p className="font-mono text-xs font-semibold tracking-[0.16em] text-muted uppercase">
        <span className="text-accent">{index}</span> / {label}
      </p>
      {meta ? <span className="font-mono text-[11px] text-muted">{meta}</span> : null}
      <span className="h-px min-w-8 flex-1 bg-line" aria-hidden="true" />
    </div>
  )
}
