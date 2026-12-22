import { useId } from 'react';
import { INK, CORAL, FOREST, SAGE, SUN, CREAM } from './shared';

type Props = {
  seed: number;
  size?: number;
  className?: string;
};

/** Tiny deterministic PRNG so each fictional account always renders the same face. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIELDS = [CREAM, SAGE, SUN];
const SHAPES = [CORAL, FOREST, INK];

/**
 * Geometric avatars assembled from circles, arcs and offset color blocks — one stable
 * composition per seed, never initials-only circles or portraits.
 */
export function AbstractAvatar({ seed, size = 44, className }: Props) {
  const clipId = useId();
  const rng = mulberry32(seed * 7349 + 17);
  const field = FIELDS[Math.floor(rng() * FIELDS.length)];
  const shapeA = SHAPES[Math.floor(rng() * SHAPES.length)];
  const shapeB = SHAPES[Math.floor(rng() * SHAPES.length)];
  const accent = SHAPES[Math.floor(rng() * SHAPES.length)];

  // Keep every shape inside the round field with breathing room.
  const bigX = 14 + rng() * 20;
  const bigY = 14 + rng() * 18;
  const bigR = 8 + rng() * 5;
  const blockX = 6 + rng() * 22;
  const blockY = 6 + rng() * 22;
  const arcX = 14 + rng() * 20;
  const arcY = 26 + rng() * 12;
  const arcR = 7 + rng() * 6;
  const dotX = 10 + rng() * 28;
  const dotY = 8 + rng() * 14;
  const smallX = 8 + rng() * 30;
  const smallY = 30 + rng() * 10;

  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="24" cy="24" r="24" fill={field} />
      <clipPath id={clipId}>
        <circle cx="24" cy="24" r="23" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect x={blockX} y={blockY} width="18" height="18" rx="5" fill={shapeA} opacity="0.28" />
        <circle cx={bigX} cy={bigY} r={bigR} fill={shapeB} opacity="0.9" />
        <circle cx={smallX} cy={smallY} r="4" fill={accent} opacity="0.55" />
        <path
          d={`M ${arcX - arcR} ${arcY} A ${arcR} ${arcR} 0 0 1 ${arcX + arcR} ${arcY}`}
          fill="none"
          stroke={shapeA}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={dotX} cy={dotY} r="2.4" fill={INK} opacity="0.8" />
      </g>
      <circle cx="24" cy="24" r="23" fill="none" stroke={INK} strokeWidth="1.5" opacity="0.5" />
    </svg>
  );
}
