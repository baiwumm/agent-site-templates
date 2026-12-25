import { useId } from 'react';
import { content } from '../content';

/**
 * Original inline SVG portrait of fictional field recordist Milo Sato:
 * olive field cap, over-ear monitoring headphones and canvas field jacket
 * in front of layered sage ridge contours and a warm ochre sun.
 */
export default function Portrait() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <svg
      className="block h-full w-full"
      viewBox="0 0 210 240"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id={titleId}>{content.profile.portraitTitle}</title>
      <desc id={descId}>{content.profile.portraitDescription}</desc>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8ECDD" />
          <stop offset="100%" stopColor="#D4DEC7" />
        </linearGradient>
      </defs>

      <rect width="210" height="240" fill={`url(#${uid}-sky)`} />

      {/* Warm low sun and distant birds */}
      <circle cx="160" cy="50" r="24" fill="#E4B265" opacity="0.88" />
      <path d="M38 42q4-4 8 0q4-4 8 0M58 33q3-3 6 0q3-3 6 0" fill="none" stroke="#5A6B53" strokeWidth="1.4" strokeLinecap="round" />

      {/* Layered sage ridge contours */}
      <path d="M0 112C34 84 68 96 98 80C130 63 164 78 210 58V240H0Z" fill="#C2D0B5" />
      <path d="M0 132C42 108 78 120 118 102C152 88 182 98 210 88V240H0Z" fill="#9BB493" />
      <g fill="none" stroke="#F4F1E6" strokeWidth="0.9" opacity="0.45">
        <path d="M0 118C36 94 70 104 102 88C136 72 166 86 210 68" />
        <path d="M0 125C38 101 74 112 108 96C140 80 170 94 210 78" />
        <path d="M0 143C44 121 80 132 120 115C154 101 184 110 210 102" />
      </g>
      <path d="M0 160C46 142 86 152 126 138C162 126 188 134 210 128V240H0Z" fill="#789470" />

      {/* Pine silhouettes */}
      {[
        [24, 150, 0.8],
        [38, 146, 1],
        [186, 132, 0.85],
        [197, 128, 1.05],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          d={`M${x} ${y - 26 * s}L${x + 9 * s} ${y}L${x - 9 * s} ${y}Z`}
          fill="#5D7D5A"
          opacity="0.85"
        />
      ))}

      {/* Neck */}
      <path d="M92 150H118V178C112 184 98 184 92 178Z" fill="#D9A67E" />

      {/* Canvas field jacket shoulders & collar */}
      <path d="M40 240C42 196 64 178 92 172L105 186L118 172C146 178 168 196 170 240Z" fill="#4A6344" stroke="#2C3F2A" strokeWidth="2" />
      <path d="M92 172L105 186L94 208L82 178Z" fill="#5B7753" stroke="#2C3F2A" strokeWidth="1.6" />
      <path d="M118 172L105 186L116 208L128 178Z" fill="#5B7753" stroke="#2C3F2A" strokeWidth="1.6" />
      <path d="M99 176L105 186L111 176" fill="#F2ECDC" />
      {/* Pocket and brass button */}
      <rect x="124" y="206" width="22" height="20" rx="2" fill="#425939" stroke="#2C3F2A" strokeWidth="1.4" />
      <circle cx="105" cy="214" r="2.4" fill="#D6A75B" />

      {/* Field recorder strap box at chest */}
      <g transform="translate(66 204) rotate(-4)">
        <rect width="24" height="32" rx="4" fill="#2A332C" stroke="#1B221D" strokeWidth="1.8" />
        <rect x="4" y="5" width="16" height="9" rx="1.5" fill="#9BBD8D" />
        <path d="M6 10h8M6 12h5" stroke="#1F3324" strokeWidth="1.2" />
        <circle cx="8" cy="22" r="2" fill="#E4B265" />
        <circle cx="16" cy="22" r="2" fill="#6D7F68" />
      </g>

      {/* Ears (behind earcups) */}
      <ellipse cx="75" cy="118" rx="7" ry="10" fill="#E2B38B" />
      <ellipse cx="135" cy="118" rx="7" ry="10" fill="#E2B38B" />

      {/* Face */}
      <path d="M76 90C76 70 90 62 105 62C120 62 134 70 134 90V120C134 140 120 156 105 156C90 156 76 140 76 120Z" fill="#ECC39C" stroke="#4B3628" strokeWidth="1.6" />
      {/* Cheeks */}
      <ellipse cx="88" cy="128" rx="6" ry="3.5" fill="#E59C7B" opacity="0.45" />
      <ellipse cx="122" cy="128" rx="6" ry="3.5" fill="#E59C7B" opacity="0.45" />

      {/* Brows and eyes */}
      <path d="M86 106q6-3 12 0M113 106q6-3 12 0" fill="none" stroke="#2E261E" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="93" cy="115" r="2.6" fill="#241F1A" />
      <circle cx="117" cy="115" r="2.6" fill="#241F1A" />
      <path d="M105 115l-2 9h4" fill="none" stroke="#B9835E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M97 135q8 6 16 0" fill="none" stroke="#7C4B33" strokeWidth="2" strokeLinecap="round" />

      {/* Hair under cap */}
      <path d="M77 92c6-4 18-6 28-6s22 2 28 6l-1-14c-14-9-40-9-54 0Z" fill="#2D2822" />

      {/* Olive field cap with ochre patch */}
      <path d="M70 86C70 60 88 52 105 52C122 52 140 60 140 86C120 80 90 80 70 86Z" fill="#3E573A" stroke="#263825" strokeWidth="2" />
      <path d="M67 87C86 80 126 80 147 88C145 94 134 94 120 91C105 88 82 89 70 92Z" fill="#2D402B" stroke="#263825" strokeWidth="1.8" />
      <rect x="99" y="64" width="13" height="9" rx="1.5" fill="#D99B4E" />

      {/* Monitoring headphones arch and earcups */}
      <path d="M64 116C60 78 72 50 105 50C138 50 150 78 146 116" fill="none" stroke="#222A24" strokeWidth="6" strokeLinecap="round" />
      <path d="M64 114C62 80 74 54 105 54C136 54 148 80 146 114" fill="none" stroke="#4E5C51" strokeWidth="2" strokeLinecap="round" />
      {[62, 133].map((x, i) => (
        <g key={i}>
          <rect x={x} y="102" width="15" height="32" rx="7" fill="#26312A" stroke="#18201B" strokeWidth="2" />
          <rect x={x + 4} y="107" width="7" height="22" rx="3.5" fill="#D0A15A" />
        </g>
      ))}
    </svg>
  );
}
