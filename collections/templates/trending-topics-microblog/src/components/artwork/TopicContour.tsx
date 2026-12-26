import { AMBER, CREAM, OCHRE, SAGE_DEEP, SPRUCE, TEAL } from './shared';

/**
 * Habitat contour drawing for the topic masthead: topographic contour loops in river
 * teal and ochre with a perched songbird silhouette on a reed stem. Decorative only.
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
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M118 18C164 12 198 46 194 94C190 144 166 196 114 198C66 200 26 166 28 112C30 60 72 24 118 18Z"
          stroke={TEAL}
          strokeWidth="1.6"
          opacity="0.45"
        />
        <path
          d="M120 36C156 32 180 58 177 96C174 134 154 178 114 180C76 182 46 154 48 112C50 72 84 40 120 36Z"
          stroke={TEAL}
          strokeWidth="1.8"
          opacity="0.55"
        />
        <path
          d="M122 54C150 52 164 72 161 100C158 128 144 160 114 161C86 162 64 142 66 112C68 82 94 56 122 54Z"
          stroke={OCHRE}
          strokeWidth="1.8"
          opacity="0.7"
        />
        <path
          d="M122 72C142 70 148 86 145 104C142 122 132 142 114 143C96 144 82 130 84 112C86 92 104 74 122 72Z"
          stroke={AMBER}
          strokeWidth="1.6"
          opacity="0.55"
        />
        <path d="M0 176C34 162 58 166 88 178C118 190 156 186 200 168" stroke={TEAL} strokeWidth="2" opacity="0.5" />
        <path d="M0 192C38 178 66 182 96 194C126 206 162 200 200 184" stroke={OCHRE} strokeWidth="2" opacity="0.55" />
        <path d="M8 158C30 150 52 152 72 160" stroke={SAGE_DEEP} strokeWidth="2" opacity="0.7" />
      </g>

      {/* Reed stem and perched songbird silhouette. */}
      <path d="M98 162C98 132 98 112 98 92" stroke={SPRUCE} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M98 146C88 138 84 130 86 122C92 128 96 136 98 146Z" fill={SAGE_DEEP} />
      <path d="M98 136C108 128 112 120 110 112C104 118 100 126 98 136Z" fill={TEAL} opacity="0.65" />
      <g transform="translate(98 88)">
        <path d="M-4 4L-19 16L-14 18L2 7Z" fill={SPRUCE} />
        <ellipse cx="0" cy="0" rx="14" ry="10.5" fill={SPRUCE} />
        <circle cx="11" cy="-8" r="7.5" fill={SPRUCE} />
        <path d="M17.5 -10L24 -8L17.5 -6Z" fill={AMBER} />
        <path d="M-3 9v6M3 9v5" stroke={SPRUCE} strokeWidth="1.8" strokeLinecap="round" />
      </g>

      <circle cx="120" cy="56" r="18" fill={OCHRE} opacity="0.2" />
      <g fill={CREAM} opacity="0.85">
        <circle cx="46" cy="64" r="2" />
        <circle cx="172" cy="140" r="2" />
      </g>
    </svg>
  );
}
