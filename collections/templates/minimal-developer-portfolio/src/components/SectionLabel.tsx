/** Uppercase mono label with the accent rule that follows it. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-5">
      <h2 className="font-mono text-[12px] font-semibold tracking-[0.18em] text-ink uppercase">
        {children}
      </h2>
      <span className="h-px flex-1 bg-accent/70" aria-hidden="true" />
    </div>
  )
}
