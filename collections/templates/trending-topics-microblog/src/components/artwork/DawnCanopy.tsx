import { useId } from 'react';
import type { ArtworkCrop } from '../../content';
import { AMBER, CREAM, CROP_VIEWBOX, INK, SAGE, SPRUCE, TEAL } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

function Songbird({
  x,
  y,
  scale = 1,
  flip = false,
  color = SPRUCE,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-5 2L-16 11L-11 12L0 5Z" fill={color} />
      <ellipse cx="0" cy="0" rx="10" ry="8.2" fill={color} />
      <circle cx="8" cy="-6" r="6" fill={color} />
      <path d="M13.5 -7.5L19 -5.8L13.5 -4.5Z" fill={color} />
      <path d="M-2 7v6M3 7v5.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M-3 -1C1 -3 5 0 5 4C1 5 -3 3 -3 -1Z" fill={TEAL} opacity="0.35" />
    </g>
  );
}

/** Dawn chorus woodland canopy with layered oak silhouettes, mist bands and three songbirds. */
export function DawnCanopy({ crop = 'full', alt, className }: Props) {
  const skyId = useId();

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
          <stop offset="0%" stopColor="#F6C88C" />
          <stop offset="52%" stopColor="#FBE7BF" />
          <stop offset="100%" stopColor="#DCEAE3" />
        </linearGradient>
      </defs>

      <rect width="320" height="180" fill={`url(#${skyId})`} />

      {/* Warm rising sun and halo. */}
      <circle cx="166" cy="112" r="66" fill="#F8CF82" opacity="0.32" />
      <circle cx="166" cy="112" r="47" fill="#F5B95F" />
      <circle cx="166" cy="112" r="35" fill="#FFD98E" opacity="0.85" />

      {/* Horizontal morning mist bands. */}
      <g fill={CREAM}>
        <rect x="12" y="96" width="296" height="9" rx="4.5" opacity="0.42" />
        <rect x="36" y="113" width="250" height="8" rx="4" opacity="0.56" />
        <rect x="4" y="129" width="306" height="11" rx="5.5" opacity="0.48" />
        <rect x="48" y="146" width="232" height="8" rx="4" opacity="0.36" />
      </g>

      {/* Far canopy masses in soft sage. */}
      <g fill="#9ABBA8" opacity="0.48">
        <circle cx="28" cy="44" r="36" />
        <circle cx="78" cy="26" r="30" />
        <circle cx="258" cy="28" r="34" />
        <circle cx="306" cy="48" r="36" />
        <circle cx="286" cy="112" r="30" />
        <circle cx="28" cy="126" r="30" />
      </g>

      {/* Mid-ground oak branches and lobed leaf clusters in teal-sage. */}
      <g stroke="#2B5E50" strokeLinecap="round" fill="none">
        <path d="M-6 128C38 114 76 102 120 96" strokeWidth="6" />
        <path d="M326 74C286 74 254 66 214 62" strokeWidth="6" />
        <path d="M84 122C124 118 160 118 196 122" strokeWidth="4" opacity="0.85" />
      </g>
      <g fill="#4F7E6C" opacity="0.88">
        <ellipse cx="26" cy="106" rx="22" ry="11" transform="rotate(-18 26 106)" />
        <ellipse cx="52" cy="88" rx="20" ry="10" transform="rotate(-24 52 88)" />
        <ellipse cx="114" cy="82" rx="22" ry="10" transform="rotate(-8 114 82)" />
        <ellipse cx="284" cy="56" rx="24" ry="11" transform="rotate(14 284 56)" />
        <ellipse cx="252" cy="44" rx="20" ry="10" transform="rotate(22 252 44)" />
        <ellipse cx="218" cy="46" rx="18" ry="9" transform="rotate(8 218 46)" />
      </g>

      {/* Three perched songbird silhouettes. */}
      <Songbird x={92} y={93} scale={1.05} />
      <Songbird x={228} y={60} scale={1.08} flip color="#1C4A3F" />
      <Songbird x={158} y={115} scale={0.95} flip color="#174037" />

      {/* Small song-phrase arcs above the singing birds. */}
      <g fill="none" stroke={AMBER} strokeWidth="1.8" strokeLinecap="round">
        <path d="M113 80q5-6 1-11" />
        <path d="M120 78q7-9 2-17" />
        <path d="M204 45q-5-6-1-11" />
        <path d="M197 43q-7-9-2-17" />
        <path d="M137 104q-4-5-1-9" opacity="0.8" />
      </g>

      {/* Foreground deep spruce oak boughs framing the corners. */}
      <g fill={SPRUCE}>
        <path d="M0 0H74C66 14 46 24 30 34C18 42 8 54 0 66Z" />
        <path d="M320 0H252C260 15 282 25 296 38C308 48 315 60 320 72Z" />
        <path d="M0 180V152C24 146 48 150 72 162L92 180Z" />
        <path d="M320 180V150C294 146 270 152 250 164L234 180Z" />
        <ellipse cx="42" cy="26" rx="26" ry="11" transform="rotate(-32 42 26)" />
        <ellipse cx="284" cy="28" rx="26" ry="11" transform="rotate(30 284 28)" />
      </g>
      <path d="M-4 162C18 150 44 148 68 154" stroke={SPRUCE} strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* Naturalist plate label. */}
      <rect x="194" y="156" width="112" height="17" rx="8.5" fill={CREAM} opacity="0.9" />
      <text
        x="250"
        y="168"
        textAnchor="middle"
        fontSize="10.5"
        fontStyle="italic"
        fill={INK}
        fontFamily="'Newsreader Variable', Georgia, serif"
      >
        Parus major
      </text>
      <g fill={SAGE} opacity="0.6">
        <circle cx="70" cy="42" r="2" />
        <circle cx="238" cy="24" r="1.8" />
      </g>
    </svg>
  );
}
