// The original brand glyph: a dark rounded chip carrying three bright
// status bars. Same artwork as public/favicon.svg, drawn in code.
export function BrandMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="var(--color-panel)" />
      <rect x="6" y="15" width="4.5" height="11" rx="2.25" fill="var(--color-panel-bar)" />
      <rect x="13.75" y="9" width="4.5" height="17" rx="2.25" fill="var(--color-degraded-bright)" />
      <rect x="21.5" y="12" width="4.5" height="14" rx="2.25" fill="var(--color-outage)" />
    </svg>
  );
}
