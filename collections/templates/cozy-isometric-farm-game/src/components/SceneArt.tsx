// Decorative scenery for the isometric valley: sky, sun, drifting clouds, rounded
// hills, a slow river ribbon, two round-canopy trees, a short wooden fence, meadow
// tufts, stones and the three night stars. Entirely original inline SVG; the whole
// group is pointer-events: none so tile hit areas stay reliable on touch.

import { palette } from '../content'

function Cloud({ x, y, scale = 1, variant }: { x: number; y: number; scale?: number; variant: 'a' | 'b' }) {
  return (
    <g className={`cloud cloud--${variant}`} opacity={variant === 'a' ? 0.92 : 0.8}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <ellipse cx="0" cy="4" rx="26" ry="10" fill={palette.cream} />
        <ellipse cx="-14" cy="0" rx="13" ry="9" fill={palette.cream} />
        <ellipse cx="5" cy="-5" rx="16" ry="12" fill={palette.cream} />
        <ellipse cx="20" cy="2" rx="11" ry="8" fill={palette.cream} />
        <path
          d="M-22 9 C-8 13 12 13 26 9"
          stroke="#DCE6D2"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </g>
    </g>
  )
}

function Tree({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <ellipse cx="2" cy="63" rx="21" ry="6.5" fill={palette.ink} opacity="0.14" />
      <path d="M-6 62 C-5 48 -6 36 -4 22 L4 22 C6 36 5 48 6 62 Z" fill={palette.earth} />
      <path d="M1 22 C3 36 3 48 2 62 L6 62 C5 48 6 36 4 22 Z" fill={palette.furrow} opacity="0.7" />
      <circle cx="-14" cy="4" r="22" fill="#5E8A54" />
      <circle cx="15" cy="6" r="21" fill="#5E8A54" />
      <circle cx="0" cy="-8" r="27" fill={palette.moss} />
      <circle cx="-8" cy="-14" r="18" fill="#7FAB70" />
      <circle cx="-13" cy="-19" r="9" fill={palette.newLeaf} opacity="0.85" />
      <g stroke={palette.newLeaf} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M8 -4 C11 -7 14 -8 18 -8" />
        <path d="M-2 6 C2 4 5 5 8 7" />
        <path d="M14 -16 C17 -18 20 -18 23 -17" />
      </g>
      <g stroke="#4E7847" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.5">
        <path d="M-16 12 C-12 15 -8 15 -4 14" />
        <path d="M2 14 C7 16 12 15 16 12" />
      </g>
    </g>
  )
}

function FencePost({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1" rx="7" ry="2.4" fill={palette.ink} opacity="0.16" />
      <rect x="-3.4" y="-25" width="6.8" height="26" rx="3" fill={palette.earth} />
      <rect x="0.6" y="-25" width="2.8" height="26" rx="1.4" fill={palette.furrow} opacity="0.55" />
      <ellipse cx="0" cy="-24" rx="3.4" ry="1.7" fill="#B57B5E" />
    </g>
  )
}

function Tuft({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke="#7FA46F"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.62"
    >
      <path d="M0 0 C-1 -4 -3 -6 -5 -7" />
      <path d="M0 0 C0 -5 1 -8 1 -10" />
      <path d="M0 0 C2 -4 4 -5 6 -6" />
    </g>
  )
}

function Stone({ x, y, rx = 8, ry = 5 }: { x: number; y: number; rx?: number; ry?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1.5" rx={rx + 2} ry={ry} fill={palette.ink} opacity="0.1" />
      <ellipse cx="0" cy="0" rx={rx} ry={ry} fill="#B8C2AB" />
      <ellipse cx={-rx * 0.28} cy={-ry * 0.32} rx={rx * 0.45} ry={ry * 0.36} fill="#D8DFCB" opacity="0.85" />
    </g>
  )
}

function Star({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      d="M0 -1 C0.14 -0.34 0.34 -0.14 1 0 C0.34 0.14 0.14 0.34 0 1 C-0.14 0.34 -0.34 0.14 -1 0 C-0.34 -0.14 -0.14 -0.34 0 -1 Z"
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="#FFF3CC"
    />
  )
}

const TUFTS: ReadonlyArray<[number, number, number]> = [
  [44, 252, 1],
  [96, 368, 1.1],
  [158, 382, 0.9],
  [238, 398, 1.1],
  [332, 404, 0.95],
  [432, 386, 1.05],
  [500, 352, 0.9],
  [530, 300, 0.85],
  [530, 342, 0.8],
  [42, 200, 0.9],
  [26, 300, 1],
  [606, 148, 0.85],
  [620, 382, 1],
  [372, 372, 0.8],
  [190, 352, 0.85],
]

const MEADOW_STONES: ReadonlyArray<[number, number, number, number]> = [
  [118, 360, 9, 5.4],
  [458, 398, 8, 5],
  [552, 318, 6, 4],
  [60, 248, 6, 3.8],
  [638, 302, 7, 4.4],
  [294, 414, 6, 3.6],
]

export function SceneArt() {
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8F2DF" />
          <stop offset="46%" stopColor="#EFF1DC" />
          <stop offset="100%" stopColor="#DCE9CB" />
        </linearGradient>
        <radialGradient id="sceneSunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.sunbeam} stopOpacity="0.5" />
          <stop offset="100%" stopColor={palette.sunbeam} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sceneFieldShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.ink} stopOpacity="0.26" />
          <stop offset="58%" stopColor={palette.ink} stopOpacity="0.13" />
          <stop offset="100%" stopColor={palette.ink} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect x="-260" y="-240" width="1160" height="920" fill="url(#sceneSky)" />

      {/* Rising sun behind the right hill */}
      <g>
        <circle cx="600" cy="44" r="58" fill="url(#sceneSunGlow)" />
        <circle cx="600" cy="44" r="22" fill={palette.sunbeam} />
        <circle cx="600" cy="44" r="14" fill="#F8DC94" opacity="0.75" />
        <g stroke={palette.sunbeam} strokeWidth="3" strokeLinecap="round" opacity="0.85">
          <path d="M600 8 L600 2" />
          <path d="M626 18 L631 13" />
          <path d="M636 44 L642 44" />
          <path d="M574 18 L569 13" />
        </g>
      </g>

      <Cloud x={148} y={48} variant="a" />
      <Cloud x={424} y={28} scale={0.78} variant="b" />

      {/* Rounded hills framing the valley */}
      <path
        d="M120 142 C180 84 290 70 370 102 C430 126 490 136 560 130 L560 230 L120 230 Z"
        fill="#D2E1BE"
      />
      <path
        d="M-240 200 C-170 110 -60 64 46 78 C120 88 170 118 230 132 C280 143 330 140 380 132 L380 270 L-240 270 Z"
        fill="#C3D8AC"
      />
      <path
        d="M280 152 C340 96 420 56 520 52 C620 48 720 76 880 96 L880 280 L280 280 Z"
        fill="#B9D2A2"
      />
      <g stroke={palette.ink} strokeOpacity="0.11" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="1 8" fill="none">
        <path d="M-150 142 C-80 98 -10 88 44 94 C96 100 140 120 186 132" />
        <path d="M352 134 C412 94 472 74 542 70 C602 67 662 78 732 92" />
        <path d="M176 124 C220 104 276 96 330 110" />
      </g>

      {/* Valley floor */}
      <path
        d="M-240 190 C-120 160 60 150 320 152 C540 154 720 152 880 178 L880 660 L-240 660 Z"
        fill="#D5E4C1"
      />
      <ellipse cx="320" cy="292" rx="312" ry="150" fill="#DDEBCB" opacity="0.75" />

      {/* Slow river ribbon on the right */}
      <g fill="none" strokeLinecap="round">
        <path
          d="M668 34 C646 116 622 196 606 268 C592 334 558 386 506 432 C474 460 448 496 430 544"
          stroke={palette.brook}
          strokeWidth="60"
        />
        <path
          d="M668 34 C646 116 622 196 606 268 C592 334 558 386 506 432 C474 460 448 496 430 544"
          stroke="#8CC5CE"
          strokeWidth="36"
          opacity="0.72"
        />
        <path
          d="M662 62 C642 130 620 202 604 272 C590 336 558 386 508 430"
          stroke="#D9EFF2"
          strokeWidth="3.4"
          strokeDasharray="14 24"
          opacity="0.85"
        />
        <path
          d="M676 94 C660 152 642 214 628 270 C616 326 590 372 552 410"
          stroke="#D9EFF2"
          strokeWidth="3"
          strokeDasharray="10 26"
          opacity="0.7"
        />
      </g>

      {/* Trees */}
      <Tree x={88} y={80} />
      <Tree x={552} y={74} scale={0.86} flip />

      {/* Short fence behind the right-rear edge of the field */}
      <g>
        <g stroke={palette.earth} strokeWidth="4.6" strokeLinecap="round" fill="none">
          <path d="M404 106 L536 172" />
          <path d="M404 97 L536 163" />
        </g>
        <g stroke="#B77C5F" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.7">
          <path d="M404 104.2 L536 170.2" />
          <path d="M404 95.2 L536 161.2" />
        </g>
        <FencePost x={404} y={115} />
        <FencePost x={448} y={137} />
        <FencePost x={492} y={159} />
        <FencePost x={536} y={181} />
      </g>

      {/* Soft ground shadow under the field */}
      <ellipse cx="320" cy="324" rx="292" ry="76" fill="url(#sceneFieldShadow)" />

      {/* Meadow tufts and tiny stones */}
      {TUFTS.map(([x, y, scale], index) => (
        <Tuft key={`tuft-${index}`} x={x} y={y} scale={scale} />
      ))}
      {MEADOW_STONES.map(([x, y, rx, ry], index) => (
        <Stone key={`stone-${index}`} x={x} y={y} rx={rx} ry={ry} />
      ))}
    </g>
  )
}

/** Three small stars plus two specks, overlaid above the night wash during the day transition. */
export function NightStars() {
  return (
    <g className="night-stars">
      <Star x={150} y={38} size={6.5} />
      <Star x={366} y={24} size={5.5} />
      <Star x={470} y={56} size={5} />
      <circle cx="252" cy="22" r="1.8" fill="#FFF3CC" opacity="0.85" />
      <circle cx="512" cy="20" r="1.6" fill="#FFF3CC" opacity="0.75" />
    </g>
  )
}
