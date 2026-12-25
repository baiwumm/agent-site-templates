import type { ArtworkCrop } from '../../content';
import { CORAL, CREAM, INK, SAGE, SUN, CROP_VIEWBOX } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

/** A dusk kitchen: deep ink sky outside, the oven glowing, loaves resting on the peel. */
export function NightBake({ crop = 'full', alt, className }: Props) {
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
      {/* Sky above the counter line. */}
      <rect width="320" height="96" fill={INK} />
      <rect y="96" width="320" height="84" fill={CREAM} />

      {/* Moon and stars. */}
      <path d="M272 24a16 16 0 1 0 12 26 18 18 0 0 1-12-26Z" fill={SUN} />
      <g fill={SUN}>
        <circle cx="36" cy="26" r="1.8" />
        <circle cx="84" cy="16" r="1.5" />
        <circle cx="128" cy="34" r="1.8" />
        <circle cx="196" cy="18" r="1.5" />
        <circle cx="236" cy="40" r="1.8" />
        <circle cx="300" cy="66" r="1.5" />
      </g>
      {/* Window mullion hint over the sky. */}
      <g stroke={CREAM} strokeWidth="2" opacity="0.5">
        <path d="M156 0v96" />
        <path d="M0 52h320" />
      </g>

      {/* Counter and cabinet. */}
      <rect x="0" y="96" width="320" height="8" fill={SAGE} stroke={INK} strokeWidth="2" />
      <g stroke={INK} strokeWidth="2">
        <path d="M110 104v76" />
        <path d="M212 104v76" />
        <circle cx="100" cy="140" r="2.6" fill={INK} />
        <circle cx="222" cy="140" r="2.6" fill={INK} />
      </g>
      <rect x="14" y="112" width="82" height="52" rx="4" fill={SUN} opacity="0.28" stroke={INK} strokeWidth="2" />

      {/* The oven, glowing. */}
      <rect x="128" y="60" width="118" height="36" rx="8" fill={CREAM} stroke={INK} strokeWidth="2" />
      <rect x="140" y="68" width="66" height="20" rx="5" fill={SUN} stroke={INK} strokeWidth="2" />
      <path d="M216 68v20" stroke={INK} strokeWidth="2" opacity="0.35" />
      <circle cx="232" cy="72" r="3" fill={CORAL} stroke={INK} strokeWidth="1.5" />
      <circle cx="232" cy="82" r="3" fill={SAGE} stroke={INK} strokeWidth="1.5" />
      {/* Warm light spilling from the oven door. */}
      <path d="M140 96h66l14 14h-94l14-14Z" fill={SUN} opacity="0.4" />

      {/* Peel with two scored loaves. */}
      <g>
        <rect x="18" y="120" width="180" height="10" rx="5" fill={SUN} opacity="0.55" stroke={INK} strokeWidth="2" />
        <path d="M8 125h10" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="66" cy="114" rx="26" ry="11" fill={CORAL} opacity="0.85" stroke={INK} strokeWidth="2" />
        <ellipse cx="122" cy="114" rx="26" ry="11" fill={CORAL} opacity="0.7" stroke={INK} strokeWidth="2" />
        <g stroke={INK} strokeWidth="1.8" strokeLinecap="round">
          <path d="M54 112l10-6" />
          <path d="M66 114l10-6" />
          <path d="M110 112l10-6" />
          <path d="M122 114l10-6" />
        </g>
      </g>

      {/* Steam curls. */}
      <g fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.7">
        <path d="M58 100c-4-6 4-8 0-14" />
        <path d="M118 100c-4-6 4-8 0-14" />
        <path d="M150 50c-3-5 3-7 0-12" />
      </g>

      {/* Hanging utensils. */}
      <g stroke={INK} strokeWidth="2" strokeLinecap="round">
        <path d="M262 96v-18" />
        <circle cx="262" cy="76" r="2.4" fill={INK} />
        <ellipse cx="262" cy="106" rx="6" ry="10" fill={SAGE} />
        <path d="M284 96v-14" />
        <circle cx="284" cy="80" r="2.4" fill={INK} />
        <path d="M280 96h8l-2 16h-4l-2-16Z" fill={SUN} opacity="0.6" />
      </g>

      {/* Texture ticks. */}
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.45">
        <path d="M36 176v-6" />
        <path d="M44 176v-4" />
        <path d="M298 168v-6" />
      </g>
    </svg>
  );
}
