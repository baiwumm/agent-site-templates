import type { ArtworkCrop } from '../../content';
import { CORAL, CREAM, FOREST, INK, SAGE, SUN, CROP_VIEWBOX } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

function OvenMarker({ x, y, r = 8 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={CORAL} stroke={INK} strokeWidth="2" />
      <circle cx={x} cy={y} r={Math.max(2.4, r * 0.36)} fill={SUN} />
    </g>
  );
}

/** An abstract neighborhood diagram: streets, blocks, a park, and the community ovens worth walking to. */
export function OvenMap({ crop = 'full', alt, className }: Props) {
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
      <rect width="320" height="180" fill={CREAM} />

      {/* City blocks between the streets. */}
      <rect x="24" y="22" width="52" height="42" rx="6" fill={SAGE} opacity="0.55" />
      <rect x="104" y="18" width="60" height="46" rx="6" fill={SUN} opacity="0.4" />
      <rect x="196" y="24" width="48" height="40" rx="6" fill={CORAL} opacity="0.25" />
      <rect x="270" y="20" width="34" height="44" rx="6" fill={SAGE} opacity="0.4" />
      <rect x="28" y="92" width="46" height="38" rx="6" fill={SUN} opacity="0.35" />
      <rect x="110" y="96" width="54" height="34" rx="6" fill={SAGE} opacity="0.5" />
      <rect x="200" y="92" width="44" height="38" rx="6" fill={CORAL} opacity="0.2" />
      <rect x="256" y="96" width="48" height="34" rx="6" fill={SAGE} opacity="0.35" />

      {/* Streets. */}
      <g stroke={INK} strokeWidth="2" strokeLinecap="round">
        <path d="M90 4v172" />
        <path d="M186 4v172" />
        <path d="M244 4v132" />
        <path d="M4 78h312" />
        <path d="M4 140h312" />
      </g>

      {/* The shaded walking route, dashed. */}
      <path
        d="M18 168C48 150 66 120 92 106c22-12 52-16 96-24 30-6 62-18 88-38"
        fill="none"
        stroke={CORAL}
        strokeWidth="2.5"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />

      {/* Park with tree canopies. */}
      <g>
        <circle cx="150" cy="162" r="16" fill={FOREST} opacity="0.28" />
        <circle cx="172" cy="156" r="10" fill={FOREST} opacity="0.35" />
        <circle cx="136" cy="170" r="8" fill={FOREST} opacity="0.3" />
      </g>

      {/* Community ovens along the route. */}
      <OvenMarker x={62} y={110} />
      <OvenMarker x={140} y={56} r={9} />
      <OvenMarker x={214} y={82} />
      <OvenMarker x={252} y={46} />
      <OvenMarker x={296} y={122} r={7} />

      {/* A tiny north mark, drawn without words. */}
      <g stroke={INK} strokeWidth="2" strokeLinecap="round">
        <path d="M18 40v-18" />
        <path d="M18 22l-5 8M18 22l5 8" fill={INK} />
      </g>

      {/* Texture ticks. */}
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.45">
        <path d="M104 70l5 5" />
        <path d="M300 66l5 5" />
        <path d="M228 158l5 5" />
      </g>
    </svg>
  );
}
