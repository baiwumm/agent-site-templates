// Original code-drawn tea cultivar artwork: four growth stages (cutting, young shoot,
// established bush, ripe flush) for Silver Needle, Iron Goddess and Golden Tips.
// Tile-local coordinates: origin at the planter centre, soil surface around y = 2.

import type { CSSProperties } from 'react'
import { crops, palette } from '../content'
import type { CropStage } from '../game/describe'

interface CropArtProps {
  crop: number
  stage: CropStage
  watered?: boolean
  animated?: boolean
  bobDelay?: number
  justPlanted?: boolean
  showBasket?: boolean
}

const SPARKLE_PATH =
  'M0 -4.6 C0.55 -1.4 1.4 -0.55 4.6 0 C1.4 0.55 0.55 1.4 0 4.6 C-0.55 1.4 -1.4 0.55 -4.6 0 C-1.4 -0.55 -0.55 -1.4 0 -4.6 Z'

/** Pointed lanceolate tea leaf path with optional serrated margin, base at (0,0), tip at (0,-length). */
function teaLeafPath(length: number, width: number, serrate = false): string {
  if (!serrate) {
    return `M0 0 C${width} ${(-length * 0.24).toFixed(2)} ${(width * 1.12).toFixed(2)} ${(-length * 0.72).toFixed(2)} 0 ${-length} C${(-width * 1.12).toFixed(2)} ${(-length * 0.72).toFixed(2)} ${-width} ${(-length * 0.24).toFixed(2)} 0 0 Z`
  }
  const steps = 6
  const parts = ['M0 0']
  for (let i = 1; i <= steps; i += 1) {
    const t = i / (steps + 1)
    const w = Math.sin(Math.PI * t) * width
    const y = -length * t
    parts.push(`L${(w * 1.14).toFixed(2)} ${y.toFixed(2)}`)
    parts.push(`L${(w * 0.9).toFixed(2)} ${(y - length * 0.035).toFixed(2)}`)
  }
  parts.push(`L0 ${-length}`)
  for (let i = steps; i >= 1; i -= 1) {
    const t = i / (steps + 1)
    const w = Math.sin(Math.PI * t) * width
    const y = -length * t
    parts.push(`L${(-w * 0.9).toFixed(2)} ${(y - length * 0.035).toFixed(2)}`)
    parts.push(`L${(-w * 1.14).toFixed(2)} ${y.toFixed(2)}`)
  }
  return `${parts.join(' ')} Z`
}

interface LeafProps {
  x: number
  y: number
  angle: number
  length: number
  width: number
  fill: string
  vein?: string
  serrate?: boolean
  gloss?: boolean
  scale?: number
}

function TeaLeaf({ x, y, angle, length, width, fill, vein, serrate, gloss, scale = 1 }: LeafProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d={teaLeafPath(length, width, serrate)} fill={fill} />
      {gloss && (
        <path
          d={`M${(-width * 0.28).toFixed(2)} ${(-length * 0.24).toFixed(2)} Q${(-width * 0.5).toFixed(2)} ${(-length * 0.55).toFixed(2)} ${(-width * 0.1).toFixed(2)} ${(-length * 0.82).toFixed(2)}`}
          stroke="#EAF7EE"
          strokeWidth={Math.max(0.8, width * 0.22)}
          strokeLinecap="round"
          fill="none"
          opacity="0.45"
        />
      )}
      <path
        d={`M0 -0.8 L0 ${(-length + 1.6).toFixed(2)}`}
        stroke={vein ?? '#DCEBE0'}
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.42"
      />
    </g>
  )
}

function SilverBud({ x, y, angle = 0, scale = 1 }: { x: number; y: number; angle?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M0 1.5 C3.2 -0.5 3.5 -7.2 0 -11.5 C-3.5 -7.2 -3.2 -0.5 0 1.5 Z" fill="#F1EFE6" />
      <path d="M0 1.5 C-3.2 -0.5 -3.5 -7.2 0 -11.5 C-1.1 -7 -0.9 -2 0 1.5 Z" fill="#C9CBBD" opacity="0.72" />
      <g stroke="#FFFFFF" strokeWidth="0.55" strokeLinecap="round" opacity="0.95">
        <path d="M-1.5 -3.2 L-2.9 -4.1" />
        <path d="M1.6 -4.5 L3 -5.4" />
        <path d="M-1.4 -6.6 L-2.7 -7.5" />
        <path d="M1.3 -7.8 L2.6 -8.8" />
        <path d="M-0.4 -9.6 L-1.2 -10.7" />
      </g>
    </g>
  )
}

function GoldenTipBud({ x, y, angle = 0, scale = 1 }: { x: number; y: number; angle?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M0 1 C-4 -2 -5.5 -6 -4 -9 C-1.8 -7.5 -0.6 -4 0 1 Z" fill="#D9943B" />
      <path d="M0 1 C4 -2 5.5 -6 4 -9 C1.8 -7.5 0.6 -4 0 1 Z" fill="#C27A2E" />
      <path d="M0 1 C2.5 -2.2 2.6 -8.4 0 -12 C-2.6 -8.4 -2.5 -2.2 0 1 Z" fill="#E8A44C" />
      <path d="M-0.4 -1 C-1 -4.5 -0.7 -8 0 -10.6" stroke="#F0D089" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.85" />
    </g>
  )
}

/** "One bud, two leaves" plucked flush — used for Iron Goddess tips and harvest accents. */
function TeaFlush({ x, y, scale = 1, leaf = '#3E8A63', light = '#5E9A79' }: { x: number; y: number; scale?: number; leaf?: string; light?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 3 L0 -5" stroke="#6FAE86" strokeWidth="1.2" strokeLinecap="round" />
      <TeaLeaf x={0} y={1} angle={-48} length={9} width={3.4} fill={leaf} vein={light} serrate gloss />
      <TeaLeaf x={0} y={0} angle={46} length={9.5} width={3.5} fill={light} vein="#D8F0DF" serrate gloss />
      <path d="M0 0 C1.4 -2 1.5 -5.4 0 -7.8 C-1.5 -5.4 -1.4 -2 0 0 Z" fill="#A8D7B6" />
    </g>
  )
}

function GroundShadow({ rx = 13 }: { rx?: number }) {
  return <ellipse cx="0" cy="3.2" rx={rx} ry={4.2} fill={palette.ink} opacity="0.2" />
}

function CuttingBase({ justPlanted, stemColor }: { justPlanted?: boolean; stemColor: string }) {
  return (
    <g className={justPlanted ? 'crop-planted' : undefined}>
      <ellipse cx="0" cy="1.4" rx="11.5" ry="4.6" fill="#3E2C22" />
      <ellipse cx="-0.5" cy="0.2" rx="9" ry="3.2" fill="#5C4335" />
      <circle cx="-4.5" cy="-0.2" r="0.9" fill="#7B5E4B" />
      <circle cx="4.2" cy="0.8" r="0.8" fill="#2D2019" />
      <path d="M-3 1 L3 -16" stroke={stemColor} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M-1.2 -4 L1.4 -3.4 M0.6 -9 L3 -8.4" stroke="#D9C3A5" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

function YoungCutting({ crop }: { crop: number }) {
  const { colors } = crops[crop]
  if (crop === 0) {
    return (
      <g>
        <path d="M0 2 C0 -3 0.4 -8 0 -13" stroke="#6E9684" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <TeaLeaf x={0} y={-3} angle={-44} length={13} width={3.1} fill={colors.leaf} vein={colors.leafLight} />
        <TeaLeaf x={0} y={-6} angle={42} length={13.5} width={3.1} fill={colors.leafLight} vein="#F1EFE6" />
        <TeaLeaf x={0} y={-11} angle={-20} length={10} width={2.5} fill={colors.leafLight} />
        <SilverBud x={0} y={-12} scale={0.58} />
      </g>
    )
  }
  if (crop === 1) {
    return (
      <g>
        <path d="M0 2 C-0.5 -2 0 -6 0 -9" stroke={colors.produceDark} strokeWidth="2.1" strokeLinecap="round" fill="none" />
        <TeaLeaf x={0} y={-1} angle={-52} length={14} width={5.4} fill={colors.leaf} serrate gloss />
        <TeaLeaf x={0} y={-3} angle={50} length={14.5} width={5.5} fill={colors.leafLight} serrate gloss />
        <TeaLeaf x={0} y={-7} angle={-18} length={11} width={4.3} fill={colors.produce} serrate gloss />
        <TeaLeaf x={0} y={-7.5} angle={24} length={10} width={4} fill={colors.leafLight} serrate />
      </g>
    )
  }
  return (
    <g>
      <path d="M0 2 L0 -15 M0 -6 L-5 -12" stroke="#7B583A" strokeWidth="2" strokeLinecap="round" fill="none" />
      <TeaLeaf x={0} y={-2} angle={-46} length={13} width={4.1} fill={colors.leaf} />
      <TeaLeaf x={0} y={-5} angle={48} length={13} width={4.1} fill={colors.leafLight} />
      <TeaLeaf x={-4} y={-10} angle={-30} length={10} width={3} fill={colors.leafLight} />
      <GoldenTipBud x={0} y={-14} scale={0.72} />
    </g>
  )
}

function SilverMid({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  return (
    <g>
      <g fill="none" stroke="#688F7D" strokeWidth="1.6" strokeLinecap="round">
        <path d="M-2 2 C-4 -6 -8 -12 -11 -19" />
        <path d="M0 2 C0 -7 1 -16 0 -24" />
        <path d="M2 2 C5 -5 9 -11 12 -17" />
      </g>
      <TeaLeaf x={-3} y={-4} angle={-56} length={15} width={3} fill={colors.leaf} />
      <TeaLeaf x={-6} y={-9} angle={-28} length={14} width={2.8} fill={colors.leafLight} />
      <TeaLeaf x={-9} y={-14} angle={-52} length={12} width={2.6} fill={colors.leaf} />
      <TeaLeaf x={1} y={-5} angle={52} length={15} width={3} fill={colors.leafLight} />
      <TeaLeaf x={1} y={-11} angle={-32} length={14} width={2.8} fill={colors.leaf} />
      <TeaLeaf x={0} y={-15} angle={26} length={13} width={2.7} fill={colors.leafLight} />
      <TeaLeaf x={6} y={-6} angle={56} length={14} width={2.9} fill={colors.leaf} />
      <TeaLeaf x={9} y={-11} angle={30} length={12} width={2.6} fill={colors.leafLight} />
      <SilverBud x={-11} y={-18} angle={-14} scale={0.78} />
      <SilverBud x={0} y={-23} scale={0.88} />
      <SilverBud x={12} y={-16} angle={14} scale={0.76} />
      <SilverBud x={4} y={-18} angle={20} scale={0.64} />
    </g>
  )
}

function OolongMid({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  const leaves = [
    { x: -11, y: -2, a: -68, l: 15, w: 6.2, f: colors.produceDark },
    { x: 11, y: -2, a: 68, l: 15, w: 6.2, f: colors.produceDark },
    { x: -5, y: -1, a: -28, l: 17, w: 6.6, f: colors.leaf },
    { x: 6, y: -1, a: 30, l: 17, w: 6.6, f: colors.leaf },
    { x: -13, y: -10, a: -62, l: 13, w: 5.6, f: colors.leaf },
    { x: 13, y: -10, a: 62, l: 13, w: 5.6, f: colors.produceDark },
    { x: -6, y: -13, a: -32, l: 14, w: 5.8, f: colors.leafLight },
    { x: 6, y: -14, a: 32, l: 14, w: 5.8, f: colors.leaf },
    { x: 0, y: -11, a: 4, l: 16, w: 6.2, f: colors.produce },
  ]
  return (
    <g>
      <ellipse cx="0" cy="-5" rx="15" ry="8" fill={colors.produceDark} opacity="0.9" />
      {leaves.map((leaf, index) => (
        <TeaLeaf key={index} x={leaf.x} y={leaf.y} angle={leaf.a} length={leaf.l} width={leaf.w} fill={leaf.f} serrate gloss />
      ))}
      <TeaFlush x={0} y={-21} scale={0.72} leaf={colors.produce} light={colors.leafLight} />
    </g>
  )
}

function GoldenMid({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  return (
    <g>
      <g fill="none" stroke="#7B583A" strokeWidth="2.1" strokeLinecap="round">
        <path d="M0 3 C0 -5 -1 -14 0 -25" />
        <path d="M-1 -7 C-6 -11 -10 -15 -13 -20" />
        <path d="M0 -11 C5 -14 10 -17 14 -22" />
      </g>
      <TeaLeaf x={-1} y={-2} angle={-54} length={14} width={4.2} fill={colors.leaf} />
      <TeaLeaf x={1} y={-4} angle={56} length={14} width={4.2} fill={colors.leaf} />
      <TeaLeaf x={-6} y={-9} angle={-48} length={12} width={3.7} fill={colors.leafLight} />
      <TeaLeaf x={7} y={-12} angle={48} length={12} width={3.7} fill={colors.leaf} />
      <TeaLeaf x={-12} y={-18} angle={-40} length={10} width={3.1} fill={colors.produce} />
      <TeaLeaf x={13} y={-20} angle={38} length={10} width={3.1} fill={colors.produce} />
      <GoldenTipBud x={0} y={-24} scale={0.88} />
      <GoldenTipBud x={-13} y={-19} angle={-20} scale={0.75} />
      <GoldenTipBud x={14} y={-21} angle={22} scale={0.78} />
    </g>
  )
}

function SilverRipe({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  return (
    <g>
      <g fill="none" stroke="#5F8B77" strokeWidth="1.7" strokeLinecap="round">
        <path d="M-3 3 C-6 -6 -12 -15 -16 -27" />
        <path d="M-1 3 C-3 -8 -5 -20 -7 -33" />
        <path d="M1 3 C1 -10 2 -23 2 -37" />
        <path d="M3 3 C7 -8 10 -20 12 -31" />
        <path d="M4 3 C11 -4 17 -11 20 -22" />
      </g>
      {[
        [-5, -3, -62, 18, 3.3, colors.leaf],
        [-9, -10, -30, 17, 3.1, colors.leafLight],
        [-12, -18, -58, 15, 2.9, colors.leaf],
        [1, -4, 58, 18, 3.3, colors.leafLight],
        [2, -12, -34, 17, 3.1, colors.leaf],
        [2, -21, 34, 15, 2.9, colors.leafLight],
        [8, -6, 60, 16, 3.1, colors.leaf],
        [11, -15, -26, 15, 2.8, colors.leafLight],
        [15, -11, 52, 14, 2.7, colors.leaf],
        [-3, -22, 28, 14, 2.7, colors.leafLight],
        [-14, -21, -24, 13, 2.5, colors.leafLight],
      ].map(([x, y, a, l, w, f], i) => (
        <TeaLeaf key={i} x={x as number} y={y as number} angle={a as number} length={l as number} width={w as number} fill={f as string} vein="#F4F6EE" />
      ))}
      <SilverBud x={-16} y={-26} angle={-14} scale={0.98} />
      <SilverBud x={-7} y={-32} angle={-6} scale={1.08} />
      <SilverBud x={2} y={-36} angle={4} scale={1.14} />
      <SilverBud x={12} y={-30} angle={12} scale={1.04} />
      <SilverBud x={20} y={-21} angle={22} scale={0.92} />
      <SilverBud x={-12} y={-22} angle={-24} scale={0.88} />
      <SilverBud x={7} y={-24} angle={18} scale={0.9} />
      <SilverBud x={-2} y={-26} angle={-10} scale={0.86} />
      <SilverBud x={16} y={-17} angle={28} scale={0.8} />
    </g>
  )
}

function OolongRipe({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  const leaves: Array<[number, number, number, number, number, string]> = [
    [-14, -1, -74, 17, 7, colors.produceDark],
    [14, -1, 74, 17, 7, colors.produceDark],
    [-8, 0, -44, 19, 7.4, colors.leaf],
    [9, 0, 44, 19, 7.4, colors.leaf],
    [0, 1, -4, 20, 7.4, colors.leaf],
    [-18, -10, -66, 15, 6.2, colors.produceDark],
    [18, -10, 66, 15, 6.2, colors.leaf],
    [-12, -14, -48, 17, 6.8, colors.leaf],
    [12, -15, 48, 17, 6.8, colors.leafLight],
    [-2, -15, -12, 19, 7, colors.leaf],
    [-15, -23, -56, 14, 5.8, colors.leafLight],
    [15, -24, 54, 14, 5.8, colors.leaf],
    [-7, -25, -28, 16, 6.2, colors.produce],
    [7, -26, 26, 16, 6.2, colors.produce],
    [0, -24, 2, 17, 6.4, colors.leafLight],
  ]
  return (
    <g>
      <ellipse cx="0" cy="-8" rx="20" ry="11" fill={colors.produceDark} />
      <ellipse cx="0" cy="-16" rx="15" ry="11" fill={colors.leaf} opacity="0.85" />
      {leaves.map(([x, y, a, l, w, f], index) => (
        <TeaLeaf key={index} x={x} y={y} angle={a} length={l} width={w} fill={f} serrate gloss />
      ))}
      <TeaFlush x={-12} y={-32} scale={0.92} leaf={colors.produce} light="#86C79C" />
      <TeaFlush x={11} y={-33} scale={0.95} leaf={colors.produce} light="#86C79C" />
      <TeaFlush x={0} y={-37} scale={1.05} leaf={colors.produce} light="#9BD5B1" />
      <TeaFlush x={-20} y={-22} scale={0.74} leaf={colors.produce} light={colors.leafLight} />
      <TeaFlush x={20} y={-22} scale={0.74} leaf={colors.produce} light={colors.leafLight} />
    </g>
  )
}

function GoldenRipe({ colors }: { colors: (typeof crops)[number]['colors'] }) {
  return (
    <g>
      <g fill="none" stroke="#7B583A" strokeWidth="2.4" strokeLinecap="round">
        <path d="M0 3 C-1 -8 -2 -22 -2 -38" />
        <path d="M-1 -9 C-8 -15 -14 -22 -18 -32" />
        <path d="M-1 -14 C6 -19 13 -25 18 -35" />
        <path d="M-2 -22 C-7 -28 -10 -33 -11 -40" />
      </g>
      {[
        [-2, -1, -58, 16, 4.8, colors.leaf],
        [2, -2, 58, 16, 4.8, colors.leaf],
        [-5, -8, -44, 16, 4.5, colors.leafLight],
        [4, -9, 46, 16, 4.5, colors.leaf],
        [-10, -15, -56, 14, 4, colors.leaf],
        [9, -16, 54, 14, 4, colors.leafLight],
        [-2, -15, 28, 14, 3.8, colors.leaf],
        [-16, -26, -42, 12, 3.4, colors.produce],
        [-11, -24, -18, 12, 3.3, colors.produce],
        [15, -29, 40, 12, 3.4, colors.produce],
        [10, -26, 18, 12, 3.3, colors.produce],
        [-2, -32, -24, 11, 3.2, colors.leafLight],
      ].map(([x, y, a, l, w, f], i) => (
        <TeaLeaf key={i} x={x as number} y={y as number} angle={a as number} length={l as number} width={w as number} fill={f as string} vein="#D5DBA8" />
      ))}
      <GoldenTipBud x={-18} y={-31} angle={-16} scale={1.06} />
      <GoldenTipBud x={-11} y={-39} angle={-8} scale={1} />
      <GoldenTipBud x={-2} y={-37} angle={2} scale={1.14} />
      <GoldenTipBud x={18} y={-34} angle={16} scale={1.08} />
      <GoldenTipBud x={10} y={-31} angle={10} scale={0.96} />
      <GoldenTipBud x={-12} y={-26} angle={-24} scale={0.86} />
      <GoldenTipBud x={13} y={-25} angle={24} scale={0.88} />
    </g>
  )
}

function WovenBasket({ produce, leaf }: { produce: string; leaf: string }) {
  return (
    <g transform="translate(21 3)">
      <ellipse cx="0" cy="3" rx="7.5" ry="2.4" fill={palette.ink} opacity="0.2" />
      <path d="M-6.5 -5 C-6 -10 -3 -12 0 -12 C3 -12 6 -10 6.5 -5" stroke="#A77B44" strokeWidth="1.2" fill="none" />
      <ellipse cx="-2" cy="-6" rx="4" ry="2" fill={leaf} />
      <ellipse cx="2" cy="-6.4" rx="3.6" ry="1.8" fill={produce} />
      <path d="M-7 -5 L7 -5 L5.2 2.5 C2.5 4 -2.5 4 -5.2 2.5 Z" fill="#C89D5E" />
      <path d="M0 -5 L5.2 -5 L3.8 3.2 C2 4 0.5 4 0 4 Z" fill="#A87E45" opacity="0.55" />
      <g stroke="#8A6232" strokeWidth="0.65" opacity="0.8">
        <path d="M-6.4 -2.4 L6.4 -2.4 M-5.8 0.2 L5.8 0.2" />
        <path d="M-3.5 -4.5 L-2.8 3 M0 -4.5 L0 3.6 M3.5 -4.5 L2.8 3" />
      </g>
      <ellipse cx="0" cy="-5" rx="7.2" ry="2.1" fill="#E2BD80" stroke="#8A6232" strokeWidth="0.7" />
      <ellipse cx="0" cy="-5" rx="5.2" ry="1.2" fill={leaf} />
    </g>
  )
}

function MistDrops({ positions }: { positions: ReadonlyArray<readonly [number, number]> }) {
  return (
    <g pointerEvents="none">
      {positions.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="0" rx="1.5" ry="1.1" fill="#BEE4EC" stroke="#6FB2C2" strokeWidth="0.4" opacity="0.92" />
          <circle cx="-0.45" cy="-0.35" r="0.4" fill="#FFFFFF" />
        </g>
      ))}
    </g>
  )
}

const MIST_POSITIONS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  0: [
    [-8, -11],
    [5, -13],
    [-3, -22],
    [11, -8],
    [2, -30],
  ],
  1: [
    [-10, -9],
    [9, -12],
    [-3, -17],
    [6, -24],
    [-15, -18],
  ],
  2: [
    [-7, -11],
    [8, -13],
    [-13, -21],
    [4, -22],
    [12, -29],
  ],
}

export function CropArt({
  crop,
  stage,
  watered = false,
  animated = false,
  bobDelay = 0,
  justPlanted = false,
  showBasket = true,
}: CropArtProps) {
  const definition = crops[crop]
  if (!definition) return null
  const { colors } = definition

  const body = (() => {
    if (stage === 'seed') {
      return (
        <g className={justPlanted ? 'crop-planted' : undefined}>
          <CuttingBase justPlanted={false} stemColor={crop === 2 ? '#7B583A' : '#6B947F'} />
          <TeaLeaf x={1} y={-9} angle={crop === 1 ? 48 : -42} length={9} width={crop === 1 ? 3.6 : 2.4} fill={colors.leafLight} serrate={crop === 1} />
          <TeaLeaf x={2} y={-13} angle={34} length={8} width={crop === 1 ? 3.2 : 2.1} fill={colors.leaf} serrate={crop === 1} />
        </g>
      )
    }
    if (stage === 'sprout') return <YoungCutting crop={crop} />
    if (stage === 'leafy') {
      if (crop === 0) return <SilverMid colors={colors} />
      if (crop === 1) return <OolongMid colors={colors} />
      return <GoldenMid colors={colors} />
    }
    if (crop === 0) return <SilverRipe colors={colors} />
    if (crop === 1) return <OolongRipe colors={colors} />
    return <GoldenRipe colors={colors} />
  })()

  const sparkleX = crop === 0 ? -18 : crop === 1 ? -20 : -20
  const sparkleY = crop === 0 ? -40 : crop === 1 ? -40 : -44

  return (
    <g>
      <GroundShadow rx={stage === 'ripe' ? 16 : stage === 'leafy' ? 13 : 10} />
      {stage === 'ripe' && (
        <ellipse
          cx="0"
          cy="2"
          rx="19"
          ry="6.8"
          fill="none"
          stroke={colors.accent}
          strokeWidth="1.4"
          opacity="0.7"
        />
      )}
      {stage === 'ripe' && animated ? (
        <g className="crop-bob" style={{ animationDelay: `${bobDelay}s` } as CSSProperties}>
          {body}
        </g>
      ) : (
        body
      )}
      {watered && stage !== 'seed' && <MistDrops positions={MIST_POSITIONS[crop]} />}
      {stage === 'ripe' && showBasket && <WovenBasket produce={colors.produce} leaf={colors.leaf} />}
      {stage === 'ripe' && (
        <g
          className={animated ? 'crop-sparkle' : undefined}
          transform={`translate(${sparkleX} ${sparkleY})`}
          style={animated ? ({ animationDelay: `${(bobDelay * 0.6) % 1.8}s` } as CSSProperties) : undefined}
        >
          <path d={SPARKLE_PATH} fill={colors.accent} />
          <circle cx="4.6" cy="-4.4" r="1.1" fill={colors.accent} opacity="0.85" />
        </g>
      )}
    </g>
  )
}

interface CropThumbProps {
  crop: number
  size: number
  className?: string
}

/** Compact ripe tea flush illustration for cutting tray chips and market cards. */
export function CropThumb({ crop, size, className }: CropThumbProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-25 -52 50 60"
      aria-hidden="true"
      focusable="false"
    >
      <CropArt crop={crop} stage="ripe" animated={false} showBasket={false} />
    </svg>
  )
}
