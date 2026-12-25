import type { ArtworkCrop } from '../../content';
import { CORAL, CREAM, INK, SAGE, SUN, CROP_VIEWBOX } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

/** A cutaway fermentation crock on the bench: brine layers, a stone weight, and patient bubbles. */
export function FermentBench({ crop = 'full', alt, className }: Props) {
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

      {/* Bench. */}
      <rect x="12" y="140" width="296" height="9" rx="3" fill={SUN} opacity="0.45" stroke={INK} strokeWidth="2" />
      <path d="M52 149l-7 12h14l-7-12Z" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M268 149l-7 12h14l-7-12Z" fill={CREAM} stroke={INK} strokeWidth="2" />

      {/* Big crock, cut open to show the layers. */}
      <path d="M70 74c0-10 10-18 30-18h24c20 0 30 8 30 18v46c0 12-9 20-24 20H94c-15 0-24-8-24-20V74Z" fill={CREAM} stroke={INK} strokeWidth="2" />
      {/* Brine. */}
      <path d="M76 92c8-4 16-4 24 0s20 4 28 0c4-1.5 8-1.5 12-.5V120c0 10-8 16-20 16H96c-12 0-20-6-20-16V92Z" fill={SAGE} opacity="0.8" />
      {/* Floating vegetables. */}
      <g stroke={INK} strokeWidth="1.8">
        <circle cx="98" cy="104" r="6" fill={CORAL} />
        <circle cx="118" cy="112" r="6" fill={CORAL} opacity="0.8" />
        <circle cx="136" cy="102" r="5" fill={CORAL} opacity="0.9" />
      </g>
      {/* Spice flecks. */}
      <g fill={SUN} stroke={INK} strokeWidth="1.2">
        <circle cx="106" cy="122" r="1.8" />
        <circle cx="124" cy="118" r="1.6" />
        <circle cx="112" cy="130" r="1.6" />
      </g>
      {/* Stone weight. */}
      <ellipse cx="112" cy="88" rx="20" ry="7" fill={INK} />
      <ellipse cx="112" cy="85" rx="20" ry="7" fill={SAGE} stroke={INK} strokeWidth="1.8" />
      {/* Oak lid with a knob. */}
      <ellipse cx="112" cy="54" rx="44" ry="9" fill={SUN} opacity="0.6" stroke={INK} strokeWidth="2" />
      <path d="M104 42h16v6a8 4 0 0 1-16 0v-6Z" fill={CORAL} stroke={INK} strokeWidth="2" />
      {/* Measured ticks on the crock wall — no numbers. */}
      <g stroke={INK} strokeWidth="1.8" strokeLinecap="round">
        <path d="M160 78h8" />
        <path d="M160 92h6" />
        <path d="M160 106h8" />
        <path d="M160 120h6" />
      </g>

      {/* Fizz escaping the lid rim. */}
      <g fill={CREAM} stroke={INK} strokeWidth="1.5">
        <circle cx="88" cy="36" r="3" />
        <circle cx="104" cy="26" r="2.2" />
        <circle cx="122" cy="34" r="2.6" />
        <circle cx="138" cy="24" r="2" />
      </g>

      {/* Small jar with a hot brine. */}
      <rect x="196" y="96" width="46" height="44" rx="8" fill={CREAM} stroke={INK} strokeWidth="2" />
      <path d="M196 118c7-3 14-3 21 0s17 3 25 0v14a8 8 0 0 1-8 8h-30a8 8 0 0 1-8-8v-14Z" fill={CORAL} opacity="0.7" />
      <rect x="200" y="86" width="38" height="10" rx="5" fill={SUN} stroke={INK} strokeWidth="2" />

      {/* Bowl of chilies and a folded towel. */}
      <path d="M258 118a24 12 0 0 0 48 0h-48Z" fill={SAGE} stroke={INK} strokeWidth="2" />
      <g stroke={INK} strokeWidth="1.6">
        <path d="M268 112c2-6 8-8 12-4" fill="none" />
        <path d="M284 112c0-6 6-8 10-5" fill="none" />
      </g>
      <circle cx="272" cy="114" r="3.4" fill={CORAL} stroke={INK} strokeWidth="1.4" />
      <circle cx="288" cy="112" r="3.4" fill={CORAL} opacity="0.8" stroke={INK} strokeWidth="1.4" />
      <rect x="252" y="130" width="52" height="10" rx="4" fill={CORAL} opacity="0.3" stroke={INK} strokeWidth="2" />

      {/* Texture marks. */}
      <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
        <path d="M28 132v-6" />
        <path d="M34 132v-4" />
        <path d="M188 60l5 5" />
      </g>
      <circle cx="180" cy="160" r="1.6" fill={INK} opacity="0.45" />
      <circle cx="220" cy="164" r="1.6" fill={INK} opacity="0.45" />
    </svg>
  );
}
