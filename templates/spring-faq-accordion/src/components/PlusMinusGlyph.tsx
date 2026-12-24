interface PlusMinusGlyphProps {
  open: boolean;
  /** Skip the morph for reduced-motion visitors. */
  instant?: boolean;
  className?: string;
}

/**
 * A 20px geometric plus/minus indicator. The horizontal hairline is anchored.
 * The vertical hairline rotates 90 degrees while contracting along its own
 * length, folding into the horizontal bar. When closed, the motion reverses.
 */
export function PlusMinusGlyph({ open, instant = false, className = '' }: PlusMinusGlyphProps) {
  const motion = instant
    ? ''
    : 'transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-5 shrink-0 items-center justify-center ${className}`}
    >
      <svg viewBox="0 0 20 20" fill="none" className="size-5" focusable="false" aria-hidden="true">
        <line
          x1="3.25"
          y1="10"
          x2="16.75"
          y2="10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g className={`origin-center ${motion} ${open ? 'rotate-90' : 'rotate-0'}`}>
          <line
            x1="10"
            y1="3.25"
            x2="10"
            y2="16.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className={`origin-center ${motion} ${open ? 'scale-y-0' : 'scale-y-100'}`}
          />
        </g>
      </svg>
    </span>
  );
}
