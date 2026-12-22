// The original brand glyph: three simple status bars drawn in code.
// Mirrors public/favicon.svg (which adds a dark chip for tab icons).
export function BrandMark({ className = 'size-4.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect x="6" y="15" width="4.5" height="11" rx="2.25" fill="var(--color-operational)" />
      <rect x="13.75" y="9" width="4.5" height="17" rx="2.25" fill="var(--color-degraded)" />
      <rect x="21.5" y="12" width="4.5" height="14" rx="2.25" fill="var(--color-outage)" />
    </svg>
  );
}
