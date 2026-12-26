// Original isometric city rooftop diorama: atmospheric three-band skyline, sun/moon,
// the building's own concrete-and-brick rooftop slab and facade, brick parapets with
// limestone coping, skylight dome, rainwater barrel, tea-drying rack, terracotta pots,
// bamboo cluster, coiled hoses and festoon string lights. All layers are pointer-events:
// none so roof tile hit targets stay reliable.

import type { ReactNode } from 'react'
import { palette, type PhaseId } from '../content'

export const SCENE_CENTER_X = 500
export const SCENE_CENTER_Y = 208
export const DECK_CENTER_Y = 328

interface SkyTheme {
  skyTop: string
  skyMid: string
  skyLow: string
  far: string
  mid: string
  low: string
  facadeLeft: string
  facadeRight: string
  windowDay: string
  windowOpacity: number
  warmChance: number
  litWindow: string
  disc: string
  glow: string
  haze: string
  night: boolean
}

const SKY_THEMES: Record<PhaseId, SkyTheme> = {
  morning: {
    skyTop: '#DCE8EC',
    skyMid: '#EAEFF0',
    skyLow: '#F4E8D4',
    far: '#B6CAD3',
    mid: '#94AFBC',
    low: '#728D9B',
    facadeLeft: '#8E5240',
    facadeRight: '#744032',
    windowDay: '#DDE8EC',
    windowOpacity: 0.68,
    warmChance: 0,
    litWindow: '#F6D992',
    disc: '#F2CF7E',
    glow: '#F7E5B7',
    haze: '#F5F1E7',
    night: false,
  },
  dusk: {
    skyTop: '#EEC38F',
    skyMid: '#F0D2AE',
    skyLow: '#B8AEB8',
    far: '#B59CA4',
    mid: '#917C8C',
    low: '#6D6174',
    facadeLeft: '#8A4D3C',
    facadeRight: '#6D3B2F',
    windowDay: '#CBBBC0',
    windowOpacity: 0.55,
    warmChance: 0.28,
    litWindow: '#F5C86E',
    disc: '#F2B26E',
    glow: '#F7CE94',
    haze: '#EED3BD',
    night: false,
  },
  night: {
    skyTop: '#1E2B45',
    skyMid: '#2B3D5C',
    skyLow: '#354B6B',
    far: '#283A56',
    mid: '#202E47',
    low: '#162237',
    facadeLeft: '#4B2C2B',
    facadeRight: '#3A2224',
    windowDay: '#3E5370',
    windowOpacity: 0.8,
    warmChance: 0.68,
    litWindow: '#E8B85C',
    disc: '#F2EFE4',
    glow: '#8EA4CF',
    haze: '#465B7B',
    night: true,
  },
}

interface Building {
  x: number
  w: number
  h: number
  roof: number
  tone: number
  windows: ReadonlyArray<readonly [number, number, number]>
}

// Deterministic skyline generator with exact heights and local window coordinates.
function buildBand(seed: number, startX: number, endX: number, minW: number, maxW: number, minH: number, maxH: number): Building[] {
  let state = seed >>> 0
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const list: Building[] = []
  let x = startX
  while (x < endX) {
    const w = Math.round(minW + rand() * (maxW - minW))
    const h = Math.round(minH + rand() * (maxH - minH))
    const roof = Math.floor(rand() * 4)
    const windows: Array<[number, number, number]> = []
    for (let wy = 12; wy < h + 260; wy += 13) {
      for (let wx = 6; wx < w - 9; wx += 10) {
        if (rand() > 0.16) windows.push([wx, wy, rand()])
      }
    }
    list.push({ x, w, h, roof, tone: rand(), windows })
    x += w + Math.round(rand() * 7)
  }
  return list
}

const FAR_BAND = buildBand(1407, -140, 1160, 34, 66, 120, 215)
const MID_BAND = buildBand(2821, -160, 1180, 44, 82, 85, 175)
const LOW_LEFT = buildBand(7719, -150, 122, 46, 74, 90, 175)
const LOW_RIGHT = buildBand(9901, 886, 1160, 46, 78, 95, 180)

function SkylineBand({ buildings, baseY, color, theme, depth }: { buildings: Building[]; baseY: number; color: string; theme: SkyTheme; depth: number }) {
  return (
    <g>
      {buildings.map((b, index) => {
        const top = baseY - b.h
        const winFill = theme.warmChance > 0 ? theme.litWindow : theme.windowDay
        return (
          <g key={`${depth}-${index}`}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 540} fill={color} />
            {b.roof === 1 && <rect x={b.x + 7} y={top - 12} width={b.w - 14} height={12} fill={color} />}
            {b.roof === 2 && (
              <>
                <rect x={b.x + b.w * 0.5 - 1} y={top - 22} width="2" height="22" fill={color} />
                <circle cx={b.x + b.w * 0.5} cy={top - 22} r="1.6" fill={theme.night ? '#E87B5A' : color} />
              </>
            )}
            {b.roof === 3 && (
              <path d={`M${b.x} ${top} L${b.x + b.w * 0.5} ${top - 16} L${b.x + b.w} ${top} Z`} fill={color} />
            )}
            {b.windows.map(([wx, wy, r], wi) => {
              const warm = theme.warmChance > 0 && r < theme.warmChance
              const fill = warm ? winFill : theme.windowDay
              const opacity = theme.night ? (warm ? 0.88 : 0.22) : theme.warmChance > 0 ? (warm ? 0.85 : theme.windowOpacity) : theme.windowOpacity
              return (
                <rect
                  key={wi}
                  x={b.x + wx}
                  y={top + wy}
                  width={depth === 0 ? 4 : 4.6}
                  height={depth === 0 ? 6 : 6.6}
                  rx="0.6"
                  fill={fill}
                  opacity={opacity}
                />
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** Brick inner wall face along a parapet segment, with mortar courses and staggered joints. */
function ParapetSegment({
  x1,
  y1,
  x2,
  y2,
  ix,
  iy,
  height,
  brick = palette.brick,
  low = false,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  ix: number
  iy: number
  height: number
  brick?: string
  low?: boolean
}) {
  const courses = low ? 1 : 3
  const ticks: ReactNode[] = []
  const count = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 18))

  for (let c = 0; c < courses; c += 1) {
    const t0 = c / courses
    const t1 = (c + 1) / courses
    for (let i = 0; i < count; i += 1) {
      const t = (i + (c % 2 === 0 ? 0.5 : 0)) / count
      if (t <= 0.02 || t >= 0.98) continue
      const bx1 = x1 + (x2 - x1) * t + ix
      const by1 = y1 + (y2 - y1) * t + iy
      const topY = by1 - height + height * t0
      const botY = by1 - height + height * t1
      ticks.push(<line key={`${c}-${i}`} x1={bx1} y1={topY} x2={bx1} y2={botY} stroke={palette.brickDark} strokeWidth="0.9" opacity="0.75" />)
    }
  }

  return (
    <g>
      {/* Outer brick face for low front curbs */}
      {low && (
        <g>
          <polygon points={`${x1},${y1 - height} ${x2},${y2 - height} ${x2},${y2} ${x1},${y1}`} fill={palette.brickDark} />
          <line x1={x1} y1={y1 - height * 0.5} x2={x2} y2={y2 - height * 0.5} stroke="#5E3127" strokeWidth="0.8" opacity="0.7" />
        </g>
      )}
      {/* Inner brick face */}
      <polygon
        points={`${x1 + ix},${y1 + iy - height} ${x2 + ix},${y2 + iy - height} ${x2 + ix},${y2 + iy} ${x1 + ix},${y1 + iy}`}
        fill={brick}
      />
      {Array.from({ length: courses - 1 }, (_, c) => {
        const t = (c + 1) / courses
        const dy = -height + height * t
        return (
          <line
            key={c}
            x1={x1 + ix}
            y1={y1 + iy + dy}
            x2={x2 + ix}
            y2={y2 + iy + dy}
            stroke="#5E3127"
            strokeWidth="0.85"
            opacity="0.72"
          />
        )
      })}
      {ticks}
      {/* Limestone coping cap with slight overhang */}
      <polygon
        points={`${x1 - 1},${y1 - height} ${x2 + 1},${y2 - height} ${x2 + ix + 1},${y2 + iy - height} ${x1 + ix - 1},${y1 + iy - height}`}
        fill={palette.coping}
        stroke="#B4B0A5"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <line
        x1={x1 + 1}
        y1={y1 - height - 0.8}
        x2={x2 - 1}
        y2={y2 - height - 0.8}
        stroke="#F4F1EA"
        strokeWidth="1"
        opacity="0.85"
      />
    </g>
  )
}

function SkylightDome({ x, y }: { x: number; y: number }) {
  // Ribbed glass barrel vault on a dark metal curb.
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="3" rx="31" ry="12" fill={palette.ink} opacity="0.2" />
      {/* Curb faces */}
      <polygon points="-28,-4 0,10 0,16 -28,2" fill="#33454E" />
      <polygon points="0,10 28,-4 28,2 0,16" fill="#26353D" />
      <polygon points="0,-18 28,-4 0,10 -28,-4" fill="#40545E" stroke="#24323A" strokeWidth="1" />
      {/* Barrel vault glass along the r axis */}
      <path
        d="M-23 -7 C-23 -26 23 -26 23 -7 L23 -3 C14 4 -14 4 -23 -3 Z"
        fill="#BFE0E5"
        opacity="0.88"
        transform="rotate(24)"
      />
      <g transform="rotate(24)">
        <path
          d="M-23 -6 C-23 -26 23 -26 23 -6 L23 -2 C12 4 -12 4 -23 -2 Z"
          fill="#C9E7EC"
          stroke="#547780"
          strokeWidth="1.2"
        />
        <path d="M-15 -17 C-6 -23 6 -23 14 -17" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />
        {[-15, -7.5, 0, 7.5, 15].map((rx) => (
          <path
            key={rx}
            d={`M${rx} ${-6 - Math.sqrt(Math.max(0, 529 - rx * rx)) * 0.85} L${rx} -1`}
            stroke="#5B7F88"
            strokeWidth="1.2"
            opacity="0.85"
          />
        ))}
        <path d="M-22 -11 Q0 -17 22 -11" stroke="#6E939B" strokeWidth="1" fill="none" opacity="0.7" />
      </g>
    </g>
  )
}

function RainBarrel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="2" rx="15" ry="6" fill={palette.ink} opacity="0.22" />
      {/* Downspout pipe from wall */}
      <path d="M-11 -44 L-11 -52" stroke="#7E8C91" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-11 -44 L-3 -44 L-3 -35" stroke="#7E8C91" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Cylindrical slate-teal body */}
      <path d="M-12 -34 L12 -34 L12 -2 C12 4 -12 4 -12 -2 Z" fill="#3C7B78" />
      <path d="M2 -34 L12 -34 L12 -2 C12 2 7 3.5 2 3.8 Z" fill="#2C625F" />
      <ellipse cx="0" cy="-34" rx="12" ry="4.8" fill="#65A19C" stroke="#285652" strokeWidth="1" />
      <ellipse cx="0" cy="-34" rx="8.5" ry="3" fill="#2B5452" />
      {/* Metal hoops */}
      <path d="M-12 -25 C-5 -21 5 -21 12 -25" stroke="#B7C4C6" strokeWidth="1.6" fill="none" />
      <path d="M-12 -11 C-5 -7 5 -7 12 -11" stroke="#B7C4C6" strokeWidth="1.6" fill="none" />
      {/* Brass tap */}
      <path d="M8 -9 L16 -9 L16 -5" stroke="#C99A45" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <rect x="11" y="-12" width="5" height="2" rx="1" fill="#E0B45E" />
    </g>
  )
}

function DryingRack({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx="28" ry="10" fill={palette.ink} opacity="0.2" />
      {/* Legs */}
      <g stroke="#6E492E" strokeWidth="2.6" strokeLinecap="round">
        <path d="M-20 -4 L-20 -30 M20 -4 L20 -30 M0 10 L0 -16" />
      </g>
      {/* Lower bamboo tray with withering olive leaves */}
      <g transform="translate(0 -15)">
        <polygon points="0,-12 24,0 0,12 -24,0" fill="#C9A86A" stroke="#8C6A38" strokeWidth="1.2" />
        <polygon points="0,-8.5 19,0 0,8.5 -19,0" fill="#B38E50" />
        {[
          [-7, -1],
          [-2, 2],
          [4, -2],
          [8, 1],
          [-4, -4],
          [3, 4],
        ].map(([lx, ly], i) => (
          <ellipse key={i} cx={lx} cy={ly} rx="3.2" ry="1.5" fill={i % 2 ? '#7E8C4D' : '#626F3D'} transform={`rotate(${i * 27} ${lx} ${ly})`} />
        ))}
      </g>
      {/* Upper bamboo tray */}
      <g transform="translate(0 -31)">
        <polygon points="0,-13 26,0 0,13 -26,0" fill="#D6B679" stroke="#8C6A38" strokeWidth="1.2" />
        <polygon points="0,-9.5 20,0 0,9.5 -20,0" fill="#C39B5B" />
        {[
          [-9, 0],
          [-3, -3],
          [2, 2],
          [7, -2],
          [10, 3],
          [-5, 4],
          [0, -5],
        ].map(([lx, ly], i) => (
          <ellipse key={i} cx={lx} cy={ly} rx="3.5" ry="1.6" fill={i % 3 === 0 ? '#9AA467' : i % 2 ? '#556A3F' : '#76894F'} transform={`rotate(${i * 33} ${lx} ${ly})`} />
        ))}
        <path d="M-14 -2 L14 2 M-10 5 L10 -5" stroke="#8C6A38" strokeWidth="0.6" opacity="0.55" />
      </g>
    </g>
  )
}

function TerracottaPots({ x, y, withBamboo = false }: { x: number; y: number; withBamboo?: boolean }) {
  const pot = (px: number, py: number, scale: number) => (
    <g transform={`translate(${px} ${py}) scale(${scale})`}>
      <path d="M-7 -9 L7 -9 L5 0 C2.5 1.8 -2.5 1.8 -5 0 Z" fill="#B95F3E" />
      <path d="M1 -9 L7 -9 L5 0 C3 1.2 1.5 1.4 1 1.4 Z" fill="#98472E" />
      <rect x="-8" y="-12" width="16" height="3.6" rx="1.2" fill="#CF7350" />
      <ellipse cx="0" cy="-12" rx="7.4" ry="1.8" fill="#4B372C" />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1" rx="21" ry="8" fill={palette.ink} opacity="0.2" />
      {withBamboo && (
        <g>
          {[
            [-4, -12, -6, -76],
            [0, -12, 2, -88],
            [4, -12, 9, -70],
            [-2, -11, -13, -62],
          ].map(([x1, y1, x2, y2], i) => (
            <g key={i}>
              <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={i % 2 ? '#6E9357' : '#84A868'} strokeWidth="2.4" strokeLinecap="round" />
              <path d={`M${x1 + (x2 - x1) * 0.35} ${y1 + (y2 - y1) * 0.35} l3 -0.6 M${x1 + (x2 - x1) * 0.68} ${y1 + (y2 - y1) * 0.68} l3 -0.6`} stroke="#4E6E3C" strokeWidth="1.2" />
            </g>
          ))}
          {[
            [-10, -58, -150],
            [-2, -70, -120],
            [8, -64, -40],
            [12, -50, -20],
            [-14, -46, -165],
            [4, -80, -75],
            [14, -76, -35],
            [-6, -42, -135],
          ].map(([lx, ly, angle], i) => (
            <path
              key={i}
              d="M0 0 C5 -2 12 -1 16 2 C11 4 4 3 0 0 Z"
              fill={i % 2 ? '#6F9B59' : '#8DB86E'}
              transform={`translate(${lx} ${ly}) rotate(${angle})`}
            />
          ))}
        </g>
      )}
      {pot(-10, 0, 0.86)}
      {pot(10, 1, 0.9)}
      {pot(0, -3, 1.12)}
      {!withBamboo && (
        <g>
          <path d="M0 -14 C-2 -22 -7 -26 -11 -29 M0 -14 C2 -23 6 -27 11 -30 M0 -14 L0 -27" stroke="#5D8B63" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <ellipse cx="-11" cy="-29" rx="4" ry="2.2" fill="#7FA896" transform="rotate(-25 -11 -29)" />
          <ellipse cx="11" cy="-30" rx="4.2" ry="2.3" fill="#5E9A79" transform="rotate(20 11 -30)" />
        </g>
      )}
    </g>
  )
}

function CoiledHose({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx="19" ry="7.5" fill={palette.ink} opacity="0.14" />
      <g fill="none" strokeLinecap="round">
        <ellipse cx="0" cy="0" rx="16" ry="6.4" stroke="#C4603E" strokeWidth="3.2" />
        <ellipse cx="-0.5" cy="-1" rx="11" ry="4.2" stroke="#A84E32" strokeWidth="2.8" />
        <ellipse cx="-1" cy="-1.6" rx="6" ry="2.2" stroke="#D47654" strokeWidth="2.4" />
        <path d="M15 0 C22 1 24 5 29 4" stroke="#C4603E" strokeWidth="3" />
      </g>
      <rect x="27" y="1.5" width="6" height="4" rx="1.2" fill="#C7CFD1" transform="rotate(12 27 2)" />
    </g>
  )
}

function StorageCrate({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx="19" ry="8" fill={palette.ink} opacity="0.2" />
      <polygon points="-18,-12 0,-4 0,6 -18,-2" fill="#9C6B47" />
      <polygon points="0,-4 18,-12 18,-2 0,6" fill="#7E5336" />
      <polygon points="0,-20 18,-12 0,-4 -18,-12" fill="#B5825A" stroke="#7E5336" strokeWidth="1" />
      <polygon points="0,-17 13,-11.5 0,-6 -13,-11.5" fill="#6E7F4E" />
      <path d="M-12 -1 L-4 3 M4 1 L13 -3" stroke="#5E3E28" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  )
}

function FestoonPole({ x, y, height }: { x: number; y: number; height: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="1" rx="5" ry="2.2" fill={palette.ink} opacity="0.28" />
      <line x1="0" y1="0" x2="0" y2={-height} stroke="#2D3C44" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="-0.8" y1="0" x2="-0.8" y2={-height} stroke="#6C7F88" strokeWidth="0.8" opacity="0.7" />
      <rect x="-4" y="-3" width="8" height="3" rx="1" fill="#465963" />
      <circle cx="0" cy={-height} r="2.4" fill="#465963" />
    </g>
  )
}

function FestoonString({ x1, y1, x2, y2, sag, phase }: { x1: number; y1: number; x2: number; y2: number; sag: number; phase: PhaseId }) {
  const theme = SKY_THEMES[phase]
  const bulbs: Array<{ x: number; y: number }> = []
  const count = 11
  for (let i = 1; i < count; i += 1) {
    const t = i / count
    const bx = x1 + (x2 - x1) * t
    const by = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t)
    bulbs.push({ x: bx, y: by })
  }
  return (
    <g>
      <path
        d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}`}
        fill="none"
        stroke={theme.night ? '#141D2E' : '#3A4A52'}
        strokeWidth="1.2"
      />
      {bulbs.map((b, i) => (
        <g key={i} className="festoon-bulb" style={{ animationDelay: `${(i % 5) * 0.4}s` }}>
          <circle
            cx={b.x}
            cy={b.y + 5}
            r={theme.night ? 11 : 7}
            fill="#FFD57A"
            opacity={theme.night ? 0.24 : phase === 'dusk' ? 0.16 : 0.07}
          />
          {theme.night && <circle cx={b.x} cy={b.y + 5} r="6.5" fill="#FFD57A" opacity="0.24" />}
          <rect x={b.x - 1} y={b.y} width="2" height="2.4" fill="#2D3C44" />
          <circle
            cx={b.x}
            cy={b.y + 4.6}
            r="2.5"
            fill={theme.night ? '#FFD77E' : phase === 'dusk' ? '#F6CE85' : '#F4E2B8'}
            stroke={theme.night ? '#E8B85C' : '#C9A25C'}
            strokeWidth="0.6"
          />
        </g>
      ))}
    </g>
  )
}

function BuildingFacade({ theme }: { theme: SkyTheme }) {
  // Deck front-left edge (96,328)->(500,530), front-right (500,530)->(904,328).
  // Concrete fascia band (14px) sits directly under the deck top; brick courses below.
  const drop = 96
  const fascia = 14
  const windows: ReactNode[] = []

  for (let i = 1; i <= 9; i += 1) {
    const t = i / 10
    // Left face point along (96,328)->(500,530)
    const lx = 96 + 404 * t
    const ly = 328 + 202 * t
    // Right face point along (500,530)->(904,328)
    const rx = 500 + 404 * t
    const ry = 530 - 202 * t
    const litL = theme.warmChance > 0 && ((i * 7) % 10) / 10 < theme.warmChance
    const litR = theme.warmChance > 0 && ((i * 11 + 3) % 10) / 10 < theme.warmChance

    for (const [side, x, y, lit] of [
      ['L', lx, ly, litL],
      ['R', rx, ry, litR],
    ] as const) {
      const slope = side === 'L' ? 0.5 : -0.5
      const topY = y + fascia + 16
      const glass = lit ? theme.litWindow : theme.night ? '#162131' : '#2F424B'
      const stone = theme.night ? '#7D8387' : palette.coping
      windows.push(
        <g key={`${side}-${i}`} transform={`matrix(1 ${slope} 0 1 ${x} ${topY})`}>
          <rect x="-10.5" y="-4" width="21" height="3" fill={stone} opacity={theme.night ? 0.5 : 0.9} />
          <rect x="-8.5" y="-1" width="17" height="26" fill={stone} opacity={theme.night ? 0.45 : 0.85} />
          <rect x="-6.5" y="1" width="13" height="22" fill={glass} />
          <line x1="0" y1="1" x2="0" y2="23" stroke={lit ? '#B78435' : stone} strokeWidth="1" opacity={lit ? 0.65 : 0.6} />
          <line x1="-6.5" y1="9" x2="6.5" y2="9" stroke={lit ? '#B78435' : stone} strokeWidth="0.9" opacity={lit ? 0.65 : 0.55} />
          <rect x="-11" y="25" width="22" height="2.6" fill={stone} opacity={theme.night ? 0.45 : 0.9} />
        </g>,
      )
    }
  }

  // Brick mortar courses and staggered vertical joints along both faces.
  const courses: ReactNode[] = []
  for (let row = fascia + 6; row < drop; row += 9) {
    const opacity = theme.night ? 0.3 : 0.48
    courses.push(
      <line key={`cl-${row}`} x1="96" y1={328 + row} x2="500" y2={530 + row} stroke="#542B22" strokeWidth="0.8" opacity={opacity} />,
      <line key={`cr-${row}`} x1="500" y1={530 + row} x2="904" y2={328 + row} stroke="#45211A" strokeWidth="0.8" opacity={opacity} />,
    )
    const stagger = Math.round(row / 9) % 2 === 0 ? 0 : 12
    for (let t = stagger + 14; t < 390; t += 24) {
      const lx = 96 + t
      const ly = 328 + t * 0.5 + row
      const rx = 904 - t
      const ry = 328 + t * 0.5 + row
      courses.push(
        <line key={`vl-${row}-${t}`} x1={lx} y1={ly - 8} x2={lx} y2={ly} stroke="#542B22" strokeWidth="0.7" opacity={opacity} />,
        <line key={`vr-${row}-${t}`} x1={rx} y1={ry - 8} x2={rx} y2={ry} stroke="#45211A" strokeWidth="0.7" opacity={opacity} />,
      )
    }
  }

  return (
    <g>
      {/* Left and right building walls below the roof slab */}
      <polygon points={`96,328 500,530 500,${530 + drop} 96,${328 + drop}`} fill={theme.facadeLeft} />
      <polygon points={`500,530 904,328 904,${328 + drop} 500,${530 + drop}`} fill={theme.facadeRight} />
      {courses}
      {windows}
      {/* Concrete fascia cap band */}
      <polygon
        points={`96,328 500,530 500,${530 + fascia} 96,${328 + fascia}`}
        fill={theme.night ? '#6D7B82' : '#B7C0C3'}
      />
      <polygon
        points={`500,530 904,328 904,${328 + fascia} 500,${530 + fascia}`}
        fill={theme.night ? '#5C6A72' : '#9EA9AE'}
      />
      <line x1="96" y1={328 + fascia} x2="500" y2={530 + fascia} stroke="#6E7B82" strokeWidth="1.2" />
      <line x1="500" y1={530 + fascia} x2="904" y2={328 + fascia} stroke="#5F6D74" strokeWidth="1.2" />
      {/* Deep shadow under the slab lip */}
      <polygon
        points={`96,${328 + fascia} 500,${530 + fascia} 500,${530 + fascia + 4} 96,${328 + fascia + 4}`}
        fill={palette.ink}
        opacity="0.24"
      />
      <polygon
        points={`500,${530 + fascia} 904,${328 + fascia} 904,${328 + fascia + 4} 500,${530 + fascia + 4}`}
        fill={palette.ink}
        opacity="0.28"
      />
    </g>
  )
}

export function SceneArt({ phase }: { phase: PhaseId }) {
  const theme = SKY_THEMES[phase]
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <linearGradient id="rooftopSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: theme.skyTop, transition: 'stop-color 450ms ease' }} />
          <stop offset="55%" style={{ stopColor: theme.skyMid, transition: 'stop-color 450ms ease' }} />
          <stop offset="100%" style={{ stopColor: theme.skyLow, transition: 'stop-color 450ms ease' }} />
        </linearGradient>
        <radialGradient id="rooftopDiscGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.glow} stopOpacity={theme.night ? 0.34 : 0.55} />
          <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="deckMortar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.night ? '#5E6B73' : '#88959B'} />
          <stop offset="100%" stopColor={theme.night ? '#505D66' : '#79868D'} />
        </linearGradient>
      </defs>

      {/* Sky backdrop extends far outside viewBox for seamless letterboxing */}
      <rect x="-420" y="-320" width="1840" height="1320" fill="url(#rooftopSky)" />

      {/* Sun / moon disc */}
      <g style={{ transition: 'opacity 400ms ease' }}>
        <circle cx={theme.night ? 824 : phase === 'dusk' ? 804 : 824} cy={theme.night ? 72 : phase === 'dusk' ? 118 : 76} r="54" fill="url(#rooftopDiscGlow)" />
        {theme.night ? (
          <g transform="translate(824 72)">
            <circle r="17" fill={theme.disc} />
            <circle cx="7" cy="-5" r="15" fill={theme.skyTop} />
            {[
              [92, 38, 1.5],
              [140, 74, 1.2],
              [230, 30, 1.4],
              [318, 56, 1.1],
              [418, 26, 1.5],
              [596, 34, 1.3],
              [672, 70, 1.2],
              [906, 44, 1.4],
              [948, 96, 1.2],
              [54, 112, 1.1],
            ].map(([sx, sy, sr], i) => (
              <circle key={i} cx={sx - 824} cy={sy - 72} r={sr} fill="#EEF3FF" opacity="0.85" />
            ))}
          </g>
        ) : (
          <g transform={`translate(${phase === 'dusk' ? 804 : 824} ${phase === 'dusk' ? 118 : 76})`}>
            <circle r="20" fill={theme.disc} />
            <circle r="14" fill="#FFF3D4" opacity={phase === 'dusk' ? 0.32 : 0.6} />
          </g>
        )}
      </g>

      {/* Soft high clouds */}
      <g fill={theme.night ? '#3C5070' : '#FFFFFF'} opacity={theme.night ? 0.22 : 0.5}>
        <ellipse cx="196" cy="54" rx="62" ry="9" />
        <ellipse cx="238" cy="48" rx="36" ry="10" />
        <ellipse cx="598" cy="38" rx="70" ry="8" />
        <ellipse cx="636" cy="32" rx="34" ry="9" />
      </g>

      {/* Three parallax city skyline bands */}
      <SkylineBand buildings={FAR_BAND} baseY={292} color={theme.far} theme={theme} depth={0} />
      <rect x="-420" y="238" width="1840" height="38" fill={theme.haze} opacity={theme.night ? 0.12 : 0.28} />
      <rect x="-420" y="348" width="1840" height="360" fill={theme.mid} />
      <SkylineBand buildings={MID_BAND} baseY={356} color={theme.mid} theme={theme} depth={1} />

      {/* Lower neighbouring rooftops flanking the building */}
      <g>
        <SkylineBand buildings={LOW_LEFT} baseY={610} color={theme.low} theme={theme} depth={2} />
        <SkylineBand buildings={LOW_RIGHT} baseY={610} color={theme.low} theme={theme} depth={2} />
      </g>

      {/* Building body below rooftop slab */}
      <BuildingFacade theme={theme} />

      {/* Rooftop concrete deck + expansion joint bed */}
      <polygon points="500,126 904,328 500,530 96,328" fill="url(#deckMortar)" stroke="#66747B" strokeWidth="1.2" />

      {/* Back brick parapets with limestone coping */}
      <ParapetSegment x1={96} y1={328} x2={500} y2={126} ix={14} iy={6} height={20} />
      <ParapetSegment x1={500} y1={126} x2={904} y2={328} ix={-14} iy={6} height={20} />

      {/* Festoon poles and strings along back parapet */}
      <FestoonPole x={110} y={322} height={64} />
      <FestoonPole x={500} y={130} height={66} />
      <FestoonPole x={890} y={322} height={64} />
      <FestoonString x1={110} y1={258} x2={500} y2={64} sag={26} phase={phase} />
      <FestoonString x1={500} y1={64} x2={890} y2={258} sag={26} phase={phase} />

      {/* Back-walkway rooftop props (placed outside 6×6 grid, painted before tiles) */}
      <SkylightDome x={320} y={244} />
      <RainBarrel x={410} y={193} />
      <DryingRack x={642} y={225} />
      <TerracottaPots x={762} y={281} />
      <TerracottaPots x={148} y={328} withBamboo />
      <RainBarrel x={854} y={328} />
    </g>
  )
}

/** Front parapet curbs and low props painted after tiles for correct isometric depth. */
export function ForegroundArt({ phase }: { phase: PhaseId }) {
  const theme = SKY_THEMES[phase]
  return (
    <g pointerEvents="none" aria-hidden="true">
      <ParapetSegment x1={96} y1={328} x2={500} y2={530} ix={14} iy={-6} height={8} low brick={theme.facadeLeft} />
      <ParapetSegment x1={500} y1={530} x2={904} y2={328} ix={-14} iy={-6} height={8} low brick={theme.facadeRight} />
      <CoiledHose x={288} y={400} />
      <TerracottaPots x={176} y={345} />
      <CoiledHose x={712} y={400} />
      <StorageCrate x={500} y={496} />
    </g>
  )
}

/** Stars overlaid during the night portion of the day-close transition. */
export function NightStars() {
  return (
    <g className="night-stars" pointerEvents="none" aria-hidden="true">
      {[
        [120, 46, 6],
        [252, 82, 4.5],
        [368, 34, 5],
        [612, 52, 5.5],
        [706, 98, 4],
        [908, 30, 6.5],
        [72, 138, 4],
        [482, 38, 4.5],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          d="M0 -1 C0.14 -0.34 0.34 -0.14 1 0 C0.34 0.14 0.14 0.34 0 1 C-0.14 0.34 -0.34 0.14 -1 0 C-0.14 -0.34 -0.34 -0.14 0 -1 Z"
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="#FFF3CC"
        />
      ))}
    </g>
  )
}
