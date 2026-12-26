import { useId } from 'react';
import type { ArtworkCrop } from '../../content';
import { CROP_VIEWBOX } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

const STARS = [
  [22, 20, 1.1, 0.8],
  [38, 64, 0.9, 0.55],
  [64, 14, 1.3, 0.85],
  [82, 34, 0.8, 0.5],
  [104, 18, 1, 0.65],
  [126, 12, 0.8, 0.45],
  [148, 26, 1.2, 0.7],
  [174, 14, 0.9, 0.6],
  [196, 30, 1.1, 0.75],
  [218, 16, 1.3, 0.85],
  [286, 22, 1, 0.7],
  [302, 56, 1.2, 0.65],
  [34, 104, 0.9, 0.5],
  [58, 118, 1.1, 0.45],
  [276, 108, 1, 0.5],
  [298, 126, 1.2, 0.55],
  [12, 78, 0.8, 0.5],
  [162, 8, 0.9, 0.55],
  [188, 52, 0.8, 0.45],
  [242, 74, 1, 0.4],
  [70, 90, 0.8, 0.4],
] as const;

const FLOCK: Array<[number, number, number, number]> = [
  [158, 52, 1.15, 0],
  [140, 61, 1.02, -4],
  [122, 70, 0.96, -6],
  [104, 80, 0.88, -8],
  [86, 90, 0.8, -10],
  [176, 60, 1.04, 4],
  [194, 69, 0.98, 6],
  [212, 79, 0.9, 8],
  [230, 89, 0.82, 10],
];

function Goose({ x, y, scale, angle }: { x: number; y: number; scale: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path
        d="M-14 -6C-8 -10 -3 -7 0 -1C3 -7 8 -10 14 -6C9 -2 5 2 2 3L5 5L1 4L-3 5L0 3C-5 2 -9 -2 -14 -6Z"
        fill="#0D1B2E"
      />
    </g>
  );
}

/** Blue-hour migration sky chart with crescent moon, wind contours and a nine-bird V flock. */
export function MigrationSky({ crop = 'full', alt, className }: Props) {
  const skyId = useId();
  const moonMaskId = useId();
  const arrowId = useId();

  return (
    <svg
      viewBox={CROP_VIEWBOX[crop]}
      preserveAspectRatio="xMidYMid slice"
      className={className ?? 'aspect-video w-full'}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#101E36" />
          <stop offset="48%" stopColor="#2D5273" />
          <stop offset="100%" stopColor="#5E8D98" />
        </linearGradient>
        <mask id={moonMaskId}>
          <rect width="320" height="180" fill="black" />
          <circle cx="48" cy="36" r="15" fill="white" />
          <circle cx="55" cy="31" r="12.5" fill="black" />
        </mask>
        <marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto">
          <path d="M0 1L8 4L0 7Z" fill="#9ADBD1" />
        </marker>
      </defs>

      <rect width="320" height="180" fill={`url(#${skyId})`} />

      {/* Altitude arc lines. */}
      <g fill="none" stroke="#B8DDE4" strokeWidth="0.9" strokeDasharray="4 5" opacity="0.22">
        <path d="M-10 176A170 170 0 0 1 330 176" />
        <path d="M-30 184A192 192 0 0 1 350 184" />
        <path d="M-50 194A214 214 0 0 1 370 194" />
      </g>

      {/* Crescent moon and star field. */}
      <rect width="320" height="180" fill="#F7E8BE" mask={`url(#${moonMaskId})`} />
      {STARS.map(([x, y, r, opacity], index) => (
        <circle key={index} cx={x} cy={y} r={r} fill="#E4F2F5" opacity={opacity} />
      ))}

      {/* Compass tick ring. */}
      <g>
        <circle cx="274" cy="36" r="22" fill="none" stroke="#C5E3E8" strokeWidth="0.9" opacity="0.4" />
        <circle cx="274" cy="36" r="15" fill="none" stroke="#C5E3E8" strokeWidth="0.6" opacity="0.22" />
        {Array.from({ length: 12 }, (_, index) => (
          <line
            key={index}
            x1="274"
            y1="14"
            x2="274"
            y2={index % 3 === 0 ? '19' : '16.5'}
            stroke="#D6EDF0"
            strokeWidth={index % 3 === 0 ? '1.3' : '0.8'}
            opacity="0.65"
            transform={`rotate(${index * 30} 274 36)`}
          />
        ))}
        <circle cx="274" cy="36" r="1.8" fill="#F7E8BE" opacity="0.85" />
        <text x="274" y="10" textAnchor="middle" fontSize="7" fill="#D6EDF0" fontFamily="'JetBrains Mono', monospace" opacity="0.8">
          N
        </text>
      </g>

      {/* Sweeping wind / current contour arrows. */}
      <g fill="none" stroke="#9ADBD1" strokeWidth="1.3" opacity="0.45" markerEnd={`url(#${arrowId})`}>
        <path d="M14 116C62 92 104 118 152 98C198 79 232 92 266 74" />
        <path d="M26 134C80 114 126 132 176 116C218 103 254 108 294 96" strokeDasharray="3 4" />
        <path d="M66 38C96 28 126 34 148 26" opacity="0.55" />
      </g>

      {/* Loose V-formation of nine migrating geese. */}
      {FLOCK.map(([x, y, scale, angle], index) => (
        <Goose key={index} x={x} y={y} scale={scale} angle={angle} />
      ))}

      {/* Naturalist plate label. */}
      <rect x="14" y="156" width="108" height="17" rx="8.5" fill="#0E1B2C" opacity="0.72" />
      <text
        x="68"
        y="168"
        textAnchor="middle"
        fontSize="10.5"
        fontStyle="italic"
        fill="#E4F2F5"
        fontFamily="'Newsreader Variable', Georgia, serif"
      >
        Anser albifrons
      </text>
    </svg>
  );
}
