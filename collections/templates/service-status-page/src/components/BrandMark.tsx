// Original brand glyph: a moored telemetry buoy with radio wave arcs above
// a waterline wave. Drawn entirely in SVG; shared artwork with favicon.svg.
export function BrandMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <path
        d="M10.5 9.5a10.6 10.6 0 0 1 15 0M13.5 12.5a6.4 6.4 0 0 1 9 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="18" cy="15.2" r="1.9" fill="currentColor" />
      <path d="M18 17.2v3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12.2 20.5h11.6l-2.3 6.6h-7z" fill="#0F8B7E" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M4 29.4c2.4-1.8 4.8-1.8 7.2 0s4.8 1.8 7.2 0 4.8-1.8 7.2 0 4 1.3 5.4.2"
        fill="none"
        stroke="#1695B5"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
