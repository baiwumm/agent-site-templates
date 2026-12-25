import type { ArtworkCrop } from '../../content';
import { CORAL, CREAM, INK, SAGE, SUN, CROP_VIEWBOX } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

/** A wooden shelf of three starter jars after the morning feed, bubbles rising toward the window. */
export function StarterShelf({ crop = 'full', alt, className }: Props) {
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

      {/* Morning window with a low sun. */}
      <circle cx="268" cy="40" r="27" fill={SUN} opacity="0.55" />
      <circle cx="268" cy="40" r="12" fill={SUN} />
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round">
        <path d="M268 6v-6" />
        <path d="M299 20l5-5" />
        <path d="M304 40h8" />
        <path d="M236 16l-6-6" />
      </g>

      {/* Shelf board and brackets. */}
      <rect x="18" y="128" width="284" height="10" rx="3" fill={SUN} opacity="0.45" stroke={INK} strokeWidth="2" />
      <path d="M46 138l-8 14h16l-8-14Z" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M274 138l-8 14h16l-8-14Z" fill={CREAM} stroke={INK} strokeWidth="2" />

      {/* Jar 1 — deep rye feed. */}
      <rect x="46" y="64" width="62" height="64" rx="9" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M46 96c8-5 16-5 24 0s20 5 30 0c4-2 6-2 8-1v30a9 9 0 0 1-9 9H55a9 9 0 0 1-9-9V96Z" fill={SAGE} opacity="0.85" />
      <rect x="52" y="50" width="50" height="14" rx="7" fill={CORAL} stroke={INK} strokeWidth="2" />
      <path d="M56 72h8" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      {/* Volume ticks on the glass. */}
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
        <path d="M50 104h6" />
        <path d="M50 114h4" />
        <path d="M50 124h6" />
      </g>

      {/* Jar 2 — half-fed, most active. */}
      <rect x="128" y="64" width="62" height="64" rx="9" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M128 106c8-5 16-5 24 0s20 5 30 0c4-2 6-2 8-1v20a9 9 0 0 1-9 9h-44a9 9 0 0 1-9-9v-19Z" fill={CORAL} opacity="0.75" />
      <rect x="134" y="50" width="50" height="14" rx="7" fill={SUN} stroke={INK} strokeWidth="2" />
      <path d="M138 72h8" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />

      {/* Jar 3 — under a cloth cover tied with string. */}
      <rect x="208" y="70" width="62" height="58" rx="9" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M208 100c8-4 16-4 24 0s20 4 30 0c4-1.5 6-1.5 8-.5v19a9 9 0 0 1-9 9h-44a9 9 0 0 1-9-9v-18Z" fill={SUN} opacity="0.7" />
      <path d="M206 62c2-10 14-16 33-16s31 6 33 16l-2 8h-62l-2-8Z" fill={SAGE} stroke={INK} strokeWidth="2" />
      <path d="M239 46v18" stroke={INK} strokeWidth="2" />

      {/* Bubbles rising off the feeds. */}
      <g fill={CREAM} stroke={INK} strokeWidth="1.5">
        <circle cx="112" cy="42" r="4" />
        <circle cx="122" cy="28" r="2.5" />
        <circle cx="196" cy="50" r="3.5" />
        <circle cx="206" cy="34" r="2.5" />
        <circle cx="90" cy="52" r="2.5" />
      </g>

      {/* Tiny hand-placed texture marks. */}
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
        <path d="M30 118v-6" />
        <path d="M36 118v-4" />
        <path d="M296 118v-6" />
        <path d="M290 118v-4" />
      </g>
      <circle cx="180" cy="150" r="1.6" fill={INK} opacity="0.45" />
      <circle cx="106" cy="156" r="1.6" fill={INK} opacity="0.45" />
    </svg>
  );
}
