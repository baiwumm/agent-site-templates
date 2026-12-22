import { CORAL, SAGE, SUN } from './shared';

/**
 * Abstract contour drawing for the topic masthead: a wheat-spike motif rising through
 * coral-to-sun contour rings. Decorative only.
 */
export function TopicContour({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" strokeLinecap="round">
        <circle cx="120" cy="96" r="88" fill={SUN} opacity="0.28" />
        <circle cx="120" cy="96" r="66" fill={CORAL} opacity="0.22" />
        <circle cx="120" cy="96" r="46" fill={SUN} opacity="0.3" />
        <path d="M10 190c30-14 52-12 78 2" stroke={CORAL} strokeWidth="2.5" />
        <path d="M6 206c36-16 62-14 92 4" stroke={SUN} strokeWidth="2.5" />
        <path d="M22 172c24-10 44-9 64 2" stroke={SAGE} strokeWidth="2.5" />
      </g>
      {/* Wheat spike. */}
      <g>
        <path d="M120 148c0-36 0-62 0-92" stroke="#285846" strokeWidth="3" strokeLinecap="round" fill="none" />
        <g fill={CORAL} stroke="#20231F" strokeWidth="1.4">
          <ellipse cx="112" cy="58" rx="7" ry="12" transform="rotate(-24 112 58)" />
          <ellipse cx="128" cy="58" rx="7" ry="12" transform="rotate(24 128 58)" />
          <ellipse cx="110" cy="82" rx="7" ry="12" transform="rotate(-24 110 82)" />
          <ellipse cx="130" cy="82" rx="7" ry="12" transform="rotate(24 130 82)" />
          <ellipse cx="110" cy="106" rx="7" ry="12" transform="rotate(-24 110 106)" />
          <ellipse cx="130" cy="106" rx="7" ry="12" transform="rotate(24 130 106)" />
        </g>
        <path d="M120 148l-14 18M120 148l14 18" stroke="#285846" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g fill="#20231F" opacity="0.5">
        <circle cx="52" cy="60" r="1.8" />
        <circle cx="180" cy="150" r="1.8" />
        <circle cx="160" cy="30" r="1.8" />
      </g>
    </svg>
  );
}
