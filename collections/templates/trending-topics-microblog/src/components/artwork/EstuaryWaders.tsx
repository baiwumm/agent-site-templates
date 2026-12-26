import { useId } from 'react';
import type { ArtworkCrop } from '../../content';
import { CREAM, CROP_VIEWBOX, INK, OCHRE, SAND, SPRUCE, TEAL_DARK } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

function Curlew({
  x,
  y,
  scale = 1,
  flip = false,
  inWater = false,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  inWater?: boolean;
}) {
  const bird = (
    <g>
      <path d="M-3 -12L-4 0M4 -12L5 0" stroke={SPRUCE} strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="0" cy="-17" rx="11" ry="6.5" fill={SPRUCE} />
      <path d="M-8 -19C-4 -22 4 -22 8 -18" stroke="#5E7267" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d="M8 -19C11 -22 11 -28 13 -30" stroke={SPRUCE} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="13.5" cy="-30.5" r="2.8" fill={SPRUCE} />
      <path d="M16 -30.5Q22 -28.5 25 -22" stroke={SPRUCE} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y})`}>
      {inWater ? (
        <g transform="translate(0 1) scale(1 -1)" opacity="0.2">
          {bird}
        </g>
      ) : null}
      <g transform={`scale(${flip ? -scale : scale} ${scale})`}>{bird}</g>
    </g>
  );
}

/** Tidal estuary at golden hour with winding channels, sand flats and reflected waders. */
export function EstuaryWaders({ crop = 'full', alt, className }: Props) {
  const skyId = useId();
  const waterId = useId();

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
          <stop offset="0%" stopColor="#F8E3BC" />
          <stop offset="100%" stopColor="#F4CE92" />
        </linearGradient>
        <linearGradient id={waterId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#88BDB5" />
          <stop offset="100%" stopColor="#4E938E" />
        </linearGradient>
      </defs>

      <rect width="320" height="88" fill={`url(#${skyId})`} />
      <circle cx="228" cy="52" r="28" fill="#F7C873" opacity="0.35" />
      <circle cx="228" cy="52" r="19" fill="#F6B95B" />

      {/* Distant low mudbanks with contour lines. */}
      <path d="M0 76C42 70 86 74 128 71C176 68 226 72 268 69C290 68 308 70 320 71V88H0Z" fill="#D5BA85" />
      <g fill="none" stroke={OCHRE} strokeWidth="1.2" opacity="0.75">
        <path d="M0 79C48 74 92 79 140 75C190 72 246 77 320 74" />
        <path d="M12 83C64 79 112 84 164 80C218 77 268 82 314 80" />
      </g>

      {/* Teal-blue tidal water. */}
      <rect y="84" width="320" height="96" fill={`url(#${waterId})`} />

      {/* Winding sand flats in ochre and sand. */}
      <path
        d="M0 100C44 94 86 108 132 102C176 96 206 104 248 96C278 91 302 92 320 95V112C286 110 264 118 232 118C192 118 170 112 132 120C86 129 44 116 0 122Z"
        fill={SAND}
      />
      <path
        d="M0 100C44 94 86 108 132 102C176 96 206 104 248 96C278 91 302 92 320 95"
        stroke="#F3E5C8"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M0 152C36 144 74 150 108 144C148 137 182 146 214 141C254 135 288 140 320 134V180H0Z"
        fill={SAND}
      />
      <path
        d="M0 152C36 144 74 150 108 144C148 137 182 146 214 141C254 135 288 140 320 134"
        stroke="#F5E8CC"
        strokeWidth="2.2"
        fill="none"
      />
      <g stroke={OCHRE} strokeWidth="1.1" fill="none" opacity="0.55">
        <path d="M22 112C56 109 86 118 118 113" />
        <path d="M196 109C222 107 246 110 276 104" />
        <path d="M30 165C66 159 96 163 128 157" />
        <path d="M214 156C246 151 276 154 302 149" />
      </g>

      {/* Waders on sand and in channels with reflections in water. */}
      <Curlew x={92} y={115} scale={1.12} />
      <Curlew x={122} y={113} scale={0.96} flip />
      <Curlew x={68} y={117} scale={0.88} />
      <Curlew x={204} y={108} scale={0.92} flip />
      <Curlew x={232} y={106} scale={0.82} />

      <Curlew x={158} y={138} scale={1.15} inWater />
      <Curlew x={274} y={134} scale={1.05} flip inWater />
      <Curlew x={44} y={144} scale={0.95} inWater />

      {/* Small flock flying toward the low sun. */}
      <g stroke={SPRUCE} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.65">
        <path d="M64 48q4-4 8 0q4-4 8 0" />
        <path d="M84 40q3-3 6 0q3-3 6 0" />
        <path d="M98 53q3-3 6 0q3-3 6 0" />
        <path d="M54 60q3-2 5 0q3-2 5 0" />
      </g>

      {/* Water glints. */}
      <g stroke={CREAM} strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
        <path d="M140 132h18M186 130h12M250 126h16M84 136h14M210 166h24M64 174h20" />
      </g>

      {/* Naturalist plate label. */}
      <rect x="12" y="156" width="116" height="17" rx="8.5" fill={CREAM} opacity="0.93" />
      <text
        x="70"
        y="168"
        textAnchor="middle"
        fontSize="10.5"
        fontStyle="italic"
        fill={INK}
        fontFamily="'Newsreader Variable', Georgia, serif"
      >
        Numenius arquata
      </text>
      <circle cx="154" cy="162" r="1.5" fill={TEAL_DARK} opacity="0.5" />
    </svg>
  );
}
