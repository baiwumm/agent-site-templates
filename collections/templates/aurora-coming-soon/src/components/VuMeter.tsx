import type { CSSProperties } from 'react'

interface VuMeterProps {
  x: number
  y: number
  idPrefix: string
  channel: string
  /** Resting needle angle in degrees relative to straight up (0 = centre scale, positive = clockwise). */
  angle: number
  period: string
}

const SCALE_MARKS = [
  { db: '-20', deg: -46 },
  { db: '-10', deg: -31 },
  { db: '-7', deg: -20 },
  { db: '-5', deg: -10 },
  { db: '-3', deg: 2 },
  { db: '0', deg: 22 },
  { db: '+3', deg: 46 },
] as const

const PIVOT_X = 118
const PIVOT_Y = 134

function polar(radius: number, deg: number) {
  const rad = (deg * Math.PI) / 180
  return {
    x: PIVOT_X + radius * Math.sin(rad),
    y: PIVOT_Y - radius * Math.cos(rad),
  }
}

function arcPath(radius: number, fromDeg: number, toDeg: number) {
  const start = polar(radius, fromDeg)
  const end = polar(radius, toDeg)
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

const MINOR_TICKS = Array.from({ length: 25 }, (_, index) => -46 + (92 * index) / 24)

/** Analog VU meter rendered as an SVG group in a 236×100 local box: cream dial, dB arc, red peak zone and brass-capped needle. */
export default function VuMeter({ x, y, idPrefix, channel, angle, period }: VuMeterProps) {
  const faceId = `vu-face-${idPrefix}`
  const glowId = `vu-glow-${idPrefix}`
  const brassId = `vu-brass-${idPrefix}`
  const shadeId = `vu-shade-${idPrefix}`
  const clipId = `vu-clip-${idPrefix}`

  const needleStyle = {
    '--rest-angle': `${angle}deg`,
    '--vu-period': period,
  } as CSSProperties

  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={faceId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6ECD6" />
          <stop offset="55%" stopColor="#EFE3C8" />
          <stop offset="100%" stopColor="#E2D0AE" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="72%" r="70%">
          <stop offset="0%" stopColor="#F5B14C" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#F5B14C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A1614" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1A1614" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={brassId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F2D69B" />
          <stop offset="60%" stopColor="#B88D45" />
          <stop offset="100%" stopColor="#6E4F22" />
        </radialGradient>
        <clipPath id={clipId}>
          <rect x="5" y="5" width="226" height="88" rx="4" />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="236" height="100" rx="7" fill="#14100D" stroke="#090706" strokeWidth="2" />
      <rect
        x="2.2"
        y="2.2"
        width="231.6"
        height="95.6"
        rx="5.5"
        fill="none"
        stroke="#D97742"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
      <rect x="5" y="5" width="226" height="88" rx="4" fill={`url(#${faceId})`} />
      <rect x="5" y="5" width="226" height="88" rx="4" fill={`url(#${glowId})`} />

      <g clipPath={`url(#${clipId})`}>
        <path d={arcPath(106, -46, 22)} fill="none" stroke="#1A1614" strokeWidth="1.2" />
        <path d={arcPath(106, 22, 46)} fill="none" stroke="#D94836" strokeWidth="3.4" />
        <path
          d={arcPath(92, -46, 46)}
          fill="none"
          stroke="#1A1614"
          strokeOpacity="0.18"
          strokeWidth="0.7"
        />

        {MINOR_TICKS.map((deg) => {
          const outer = polar(106, deg)
          const inner = polar(100, deg)
          return (
            <line
              key={deg}
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              stroke="#1A1614"
              strokeOpacity="0.55"
              strokeWidth="0.8"
            />
          )
        })}

        {SCALE_MARKS.map(({ db, deg }) => {
          const outer = polar(106, deg)
          const inner = polar(95, deg)
          const label = polar(84, deg)
          const hot = deg >= 22
          return (
            <g key={db}>
              <line
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke={hot ? '#C73725' : '#1A1614'}
                strokeWidth="1.6"
              />
              <text
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="8"
                fontWeight="600"
                fill={hot ? '#C73725' : '#1A1614'}
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {db}
              </text>
            </g>
          )
        })}

        <text
          x={PIVOT_X}
          y="72"
          textAnchor="middle"
          fontSize="15"
          fontWeight="600"
          letterSpacing="1"
          fill="#1A1614"
          style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
        >
          VU
        </text>
        <text
          x={PIVOT_X}
          y="82"
          textAnchor="middle"
          fontSize="7"
          letterSpacing="1.2"
          fill="#5C4A38"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          dB
        </text>

        <rect x="11" y="12" width="14" height="13" rx="2" fill="none" stroke="#A94E24" strokeOpacity="0.5" strokeWidth="0.8" />
        <text
          x="18"
          y="18.5"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="8"
          fontWeight="600"
          fill="#7A4322"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {channel}
        </text>

        <circle cx="220" cy="18.5" r="5" fill="#D94836" opacity="0.16" />
        <circle cx="220" cy="18.5" r="2.4" fill="#D94836" />

        <g className="vu-needle" style={needleStyle}>
          <path d={`M ${PIVOT_X - 1.2} 138 L ${PIVOT_X - 0.35} 31 L ${PIVOT_X + 0.35} 31 L ${PIVOT_X + 1.2} 138 Z`} fill="#1A1614" />
        </g>
        <circle cx={PIVOT_X} cy="94" r="5.5" fill={`url(#${brassId})`} stroke="#4A3518" strokeWidth="0.6" />

        <polygon points="14,5 72,5 40,93 5,93" fill="#FFFDF5" opacity="0.16" />
        <rect x="5" y="5" width="226" height="8" fill={`url(#${shadeId})`} />
      </g>
    </g>
  )
}
