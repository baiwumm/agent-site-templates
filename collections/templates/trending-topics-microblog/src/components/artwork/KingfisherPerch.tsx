import { useId } from 'react';
import type { ArtworkCrop } from '../../content';
import { AZURE, CHESTNUT, COBALT, CREAM, CROP_VIEWBOX, INK, SAGE_DEEP, SPRUCE, TEAL } from './shared';

type Props = {
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

/** Vivid kingfisher in profile on a diagonal willow branch above concentric river ripples. */
export function KingfisherPerch({ crop = 'full', alt, className }: Props) {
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
          <stop offset="0%" stopColor="#FBF5E6" />
          <stop offset="62%" stopColor="#F3F2E4" />
          <stop offset="100%" stopColor="#DCEEE7" />
        </linearGradient>
      </defs>

      <rect width="320" height="180" fill={`url(#${skyId})`} />

      {/* Distant riverbank willows and soft reed silhouettes. */}
      <g fill={SAGE_DEEP} opacity="0.28">
        <circle cx="34" cy="72" r="34" />
        <circle cx="72" cy="58" r="22" />
        <circle cx="284" cy="64" r="38" />
        <circle cx="244" cy="76" r="24" />
      </g>
      <g stroke={SAGE_DEEP} strokeWidth="1.6" strokeLinecap="round" opacity="0.5">
        <path d="M22 122V88M29 122V96M36 122V84M292 122V90M300 122V80M307 122V95" />
      </g>

      {/* Slow river with concentric ripples. */}
      <path d="M0 118C52 114 96 122 160 118C224 114 272 121 320 117V180H0Z" fill="#BFE3DA" />
      <path d="M0 126C64 122 118 130 180 125C238 121 284 128 320 124V180H0Z" fill="#A3D3C8" opacity="0.75" />
      <g fill="none" stroke={TEAL} strokeLinecap="round">
        <ellipse cx="146" cy="137" rx="20" ry="3.4" strokeWidth="1.5" opacity="0.75" />
        <ellipse cx="146" cy="137" rx="38" ry="6" strokeWidth="1.4" opacity="0.58" />
        <ellipse cx="146" cy="137" rx="60" ry="9.2" strokeWidth="1.3" opacity="0.44" />
        <ellipse cx="146" cy="137" rx="86" ry="12.8" strokeWidth="1.2" opacity="0.32" />
        <ellipse cx="146" cy="137" rx="116" ry="16.8" strokeWidth="1.1" opacity="0.22" />
        <ellipse cx="228" cy="152" rx="24" ry="3.4" strokeWidth="1.2" opacity="0.32" />
        <ellipse cx="228" cy="152" rx="44" ry="6" strokeWidth="1.1" opacity="0.22" />
      </g>

      {/* Diagonal willow branch with leaves and twigs. */}
      <path d="M8 146L310 104" stroke="#7A5538" strokeWidth="7" strokeLinecap="round" />
      <path d="M12 143.5L308 102" stroke="#9C7450" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M232 114L258 92" stroke="#7A5538" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M64 138L44 120" stroke="#7A5538" strokeWidth="3" strokeLinecap="round" />
      <g fill={TEAL} opacity="0.85">
        <ellipse cx="266" cy="86" rx="11" ry="4.5" transform="rotate(-32 266 86)" />
        <ellipse cx="251" cy="86" rx="10" ry="4.2" transform="rotate(24 251 86)" />
        <ellipse cx="271" cy="98" rx="10" ry="4" transform="rotate(12 271 98)" />
        <ellipse cx="38" cy="114" rx="10" ry="4.2" transform="rotate(36 38 114)" />
        <ellipse cx="51" cy="110" rx="9" ry="4" transform="rotate(-18 51 110)" />
      </g>

      {/* Kingfisher: tail, orange belly, spangled cobalt wing and azure back. */}
      <path d="M176 92L212 119L204 123L168 102Z" fill={AZURE} />
      <path d="M136 70C128 88 138 111 162 112C182 113 193 100 189 82C185 65 166 58 150 62Z" fill={CHESTNUT} />
      <path d="M141 104C152 112 176 111 186 98C180 111 163 115 150 111Z" fill="#B85824" opacity="0.65" />
      <path d="M131 68C126 80 129 95 138 103C132 92 132 80 136 70Z" fill="#F3D3B4" opacity="0.75" />

      <path d="M152 55C168 51 185 61 190 78C178 73 164 69 149 69Z" fill={AZURE} />
      <path d="M154 68C172 64 188 76 186 92C177 101 157 100 147 91C145 81 148 73 154 68Z" fill={COBALT} />
      <path d="M159 72C172 70 182 78 181 89C173 95 160 95 153 89C152 82 154 76 159 72Z" fill={AZURE} opacity="0.65" />
      <g stroke="#C9F0FA" strokeWidth="1.7" strokeLinecap="round" opacity="0.95">
        <path d="M158 76l3 1M166 76l3 1M173 79l3 1M155 83l3 1M163 83l3 1M171 86l3 1M158 90l3 1" />
      </g>

      {/* Head, white throat and neck patches, lore band and eye. */}
      <path d="M123 54C121 35 138 27 155 31C172 35 175 50 168 64C159 73 133 70 123 54Z" fill={COBALT} />
      <path d="M125 47C126 34 140 29 154 33C164 36 169 43 168 51C157 44 139 42 125 47Z" fill="#26A8D4" />
      <path d="M129 52C140 47 153 51 159 59L148 67L128 60Z" fill={AZURE} opacity="0.85" />
      <path d="M123 59C128 64 136 66 143 65L139 73C130 72 124 67 121 62Z" fill={CREAM} />
      <ellipse cx="164" cy="57" rx="4.8" ry="5.8" fill={CREAM} />
      <path d="M122 52L131 50L131 54L123 55Z" fill="#B95B28" />
      <circle cx="134" cy="47" r="3.5" fill="#102420" />
      <circle cx="133" cy="46" r="1.2" fill="#FFFFFF" />

      {/* Long dagger bill with warm lower mandible. */}
      <path d="M127 47L85 55L127 55.5Z" fill="#1E2D2B" />
      <path d="M127 55.5L90 55.2L127 59Z" fill={CHESTNUT} />

      {/* Feet gripping the branch. */}
      <path d="M150 110l-3 8m14-8l-2 8" stroke={CHESTNUT} strokeWidth="2.5" strokeLinecap="round" />

      {/* Naturalist plate label. */}
      <rect x="104" y="156" width="98" height="17" rx="8.5" fill={CREAM} opacity="0.93" stroke={SPRUCE} strokeOpacity="0.14" />
      <text
        x="153"
        y="168"
        textAnchor="middle"
        fontSize="10.5"
        fontStyle="italic"
        fill={INK}
        fontFamily="'Newsreader Variable', Georgia, serif"
      >
        Alcedo atthis
      </text>
    </svg>
  );
}
