// Original code-drawn crop artwork: four growth stages for each of the three crops.
// Everything is inline SVG in the tile's local coordinate space (origin at the tile
// centre, ground around y = +2). No sprites, images or icon-font glyphs are used.

import type { CSSProperties } from 'react'
import { crops, palette } from '../content'
import type { CropStage } from '../game/describe'

interface CropArtProps {
  crop: number
  stage: CropStage
  /** Ready crops bob gently and carry a twinkling sparkle. */
  animated?: boolean
  /** Stagger for the bobbing loop, in seconds. */
  bobDelay?: number
  /** Plays the 220ms seed-mound scale-in after planting. */
  justPlanted?: boolean
}

const SPARKLE_PATH =
  'M0 -4.8 C0.6 -1.5 1.5 -0.6 4.8 0 C1.5 0.6 0.6 1.5 0 4.8 C-0.6 1.5 -1.5 0.6 -4.8 0 C-1.5 -0.6 -0.6 -1.5 0 -4.8 Z'

function GroundShadow() {
  return <ellipse cx="0" cy="2.4" rx="10.5" ry="3.6" fill={palette.ink} opacity="0.17" />
}

function SeedMound({ accent, justPlanted }: { accent: string; justPlanted?: boolean }) {
  return (
    <g className={justPlanted ? 'crop-planted' : undefined}>
      <ellipse cx="0" cy="0.6" rx="11" ry="4.8" fill={palette.furrow} />
      <ellipse cx="0" cy="-1.6" rx="8.8" ry="3.6" fill={palette.earth} />
      <ellipse cx="-2.4" cy="-2.8" rx="3.2" ry="1.3" fill="#B77C5F" opacity="0.8" />
      <circle cx="3.4" cy="-1.2" r="1.5" fill={accent} />
      <circle cx="-3.6" cy="-0.4" r="1.2" fill={palette.cream} opacity="0.9" />
      <circle cx="0.2" cy="-3.2" r="1.1" fill={palette.cream} opacity="0.7" />
    </g>
  )
}

function Sprout({
  leaf,
  leafLight,
}: {
  leaf: string
  leafLight: string
}) {
  return (
    <g>
      <path
        d="M0 2 C0 -1.5 0 -4.5 0 -7"
        stroke={leaf}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M0 -5.4 C-4.4 -12 -11 -10.4 -10 -5.2 C-6 -3 -2 -4 0 -5.4 Z"
        fill={leafLight}
      />
      <path
        d="M0 -6.4 C4.4 -13 11 -11.4 10 -6.2 C6 -4 2 -5 0 -6.4 Z"
        fill={leaf}
      />
      <path
        d="M-6.8 -6.6 C-5 -8.2 -3.2 -7.4 -1.6 -6.2"
        stroke={palette.cream}
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />
      <circle cx="0" cy="-7.6" r="1.5" fill={leafLight} />
    </g>
  )
}

function Leafy({
  crop,
  leaf,
  leafLight,
  produce,
  produceDark,
}: {
  crop: number
  leaf: string
  leafLight: string
  produce: string
  produceDark: string
}) {
  return (
    <g>
      <path d="M0 2 L0 -13" stroke={leaf} strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M0 -2.5 C-8 -8 -15 -5 -14 1 C-8 1 -3 -1 0 -2.5 Z"
        fill={leaf}
      />
      <path
        d="M0 -4.5 C8 -10 15 -7 14 -1 C8 -1 3 -3 0 -4.5 Z"
        fill={leafLight}
      />
      <path
        d="M0 -9.5 C-6 -15.5 -12 -14.5 -12 -9.5 C-7 -7.5 -3 -8.5 0 -9.5 Z"
        fill={leafLight}
      />
      <path
        d="M0 -11.5 C6 -17.5 12 -16.5 12 -11.5 C7 -9.5 3 -10.5 0 -11.5 Z"
        fill={leaf}
      />
      <path
        d="M-9 -2.4 C-6.5 -3.4 -4 -3 -1.8 -2.2"
        stroke={palette.cream}
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.4"
        fill="none"
      />
      {crop === 0 && (
        <path
          d="M0 -13 C-1.6 -18 1 -21 0 -24 M0 -13 C2.2 -17 4.4 -18.4 5.6 -20.6"
          stroke={leafLight}
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {crop === 1 && (
        <ellipse
          cx="0"
          cy="0.4"
          rx="5.4"
          ry="3.6"
          fill={produce}
          stroke={produceDark}
          strokeWidth="0.8"
        />
      )}
      {crop === 2 && (
        <>
          <circle cx="-3" cy="-12" r="2.2" fill={produce} />
          <circle cx="3.2" cy="-13.4" r="1.9" fill={produce} />
          <circle cx="0" cy="-15.4" r="1.6" fill={produceDark} opacity="0.7" />
        </>
      )}
    </g>
  )
}

function RipeCarrot({
  leaf,
  leafLight,
  produce,
  produceDark,
}: {
  leaf: string
  leafLight: string
  produce: string
  produceDark: string
}) {
  return (
    <g>
      <g fill="none" strokeLinecap="round">
        <path d="M0 -11 C-2 -17 -7 -21 -11 -25" stroke={leafLight} strokeWidth="3.4" />
        <path d="M0 -11 C-1 -18 -2 -24 -3 -30" stroke={leaf} strokeWidth="3.6" />
        <path d="M0 -11 C1 -18 3 -25 5 -30" stroke={leafLight} strokeWidth="3.2" />
        <path d="M0 -11 C3 -16 7 -20 11 -23" stroke={leaf} strokeWidth="3.2" />
        <path d="M0 -11 C-4 -14 -8 -15 -12 -16" stroke={leaf} strokeWidth="2.8" />
        <path d="M0 -11 C4 -14 8 -15 12 -15" stroke={leafLight} strokeWidth="2.8" />
      </g>
      <path
        d="M-8.5 1.5 C-9.5 -4 -6.5 -9.5 0 -11.5 C6.5 -9.5 9.5 -4 8.5 1.5 C6.5 5.5 -6.5 5.5 -8.5 1.5 Z"
        fill={produce}
      />
      <path
        d="M1.5 -10.5 C6.8 -8 9.3 -3.5 8 1.6 C6 5 2 4.4 2.4 1.2 C3.4 -2 3 -6 1.5 -10.5 Z"
        fill={produceDark}
        opacity="0.55"
      />
      <ellipse
        cx="-3.6"
        cy="-4.4"
        rx="2.2"
        ry="3.6"
        fill="#F5B57F"
        opacity="0.62"
        transform="rotate(-14 -3.6 -4.4)"
      />
      <g stroke={produceDark} strokeWidth="1.1" strokeLinecap="round" opacity="0.8">
        <path d="M-4.5 -6.4 L-1 -6.2" />
        <path d="M2.6 -2.2 L5.4 -2" />
        <path d="M-2.4 1.4 L0.8 1.6" />
      </g>
    </g>
  )
}

function RipeTurnip({
  leaf,
  leafLight,
  produce,
  produceDark,
}: {
  leaf: string
  leafLight: string
  produce: string
  produceDark: string
}) {
  return (
    <g>
      <path d="M0 -13 C-5 -20 -4 -27 0 -31 C4 -27 5 -20 0 -13 Z" fill={leafLight} />
      <path d="M-1 -12 C-8 -17 -13 -22 -14 -27 C-8 -25 -4 -20 -1 -12 Z" fill={leaf} />
      <path d="M1 -12 C8 -17 13 -22 14 -27 C8 -25 4 -20 1 -12 Z" fill={leaf} />
      <path d="M0 -13 L0 -29" stroke={leaf} strokeWidth="1" opacity="0.5" />
      <path
        d="M-10 -1 C-11 -9 -6 -14.5 0 -14.5 C6 -14.5 11 -9 10 -1 C9 5.5 4.5 8.5 0 9.5 C-4.5 8.5 -9 5.5 -10 -1 Z"
        fill={produce}
      />
      <path
        d="M-10 -4 C-9.5 -11 -5.5 -14.5 0 -14.5 C5.5 -14.5 9.5 -11 10 -4 C5 -7.5 -5 -7.5 -10 -4 Z"
        fill={produceDark}
        opacity="0.82"
      />
      <ellipse
        cx="-3.8"
        cy="0.6"
        rx="2.3"
        ry="4"
        fill={palette.cream}
        opacity="0.7"
        transform="rotate(14 -3.8 0.6)"
      />
      <path
        d="M0 9.5 C0.6 12 2 13.6 1.4 15.6"
        stroke={produceDark}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function RipeStrawberry({
  leaf,
  leafLight,
  produce,
  produceDark,
  accent,
}: {
  leaf: string
  leafLight: string
  produce: string
  produceDark: string
  accent: string
}) {
  return (
    <g>
      <g transform="translate(-8.5 -3.5) scale(0.72)">
        <path
          d="M0 9 C-7 6 -10 -1 -7 -6 C-4 -10 -1 -9 0 -6 C1 -9 4 -10 7 -6 C10 -1 7 6 0 9 Z"
          fill={produceDark}
        />
      </g>
      <g transform="translate(8.5 -4.5) scale(0.68)">
        <path
          d="M0 9 C-7 6 -10 -1 -7 -6 C-4 -10 -1 -9 0 -6 C1 -9 4 -10 7 -6 C10 -1 7 6 0 9 Z"
          fill={produce}
        />
      </g>
      <g transform="translate(0 1)">
        <path
          d="M0 9.5 C-7.5 6.5 -11 -1.5 -7.8 -7 C-4.5 -11.5 -1 -10 0 -6.8 C1 -10 4.5 -11.5 7.8 -7 C11 -1.5 7.5 6.5 0 9.5 Z"
          fill={produce}
        />
        <path
          d="M0 9.5 C4.5 7.4 7.6 2.4 8.2 -2.2 C5.5 2.5 3 5.6 0 7.4 Z"
          fill={produceDark}
          opacity="0.55"
        />
        <ellipse
          cx="-4"
          cy="-3"
          rx="2"
          ry="3.4"
          fill="#F08A7E"
          opacity="0.65"
          transform="rotate(20 -4 -3)"
        />
        <g fill={accent}>
          <circle cx="-3.2" cy="-0.4" r="0.9" />
          <circle cx="2.8" cy="-0.8" r="0.9" />
          <circle cx="0" cy="2.4" r="0.9" />
          <circle cx="4.2" cy="2.8" r="0.8" />
          <circle cx="-4.6" cy="3.2" r="0.8" />
        </g>
      </g>
      <g fill={leaf}>
        <path d="M0 -6 C-2 -10 -7 -11 -10 -9 C-7 -6 -3 -5 0 -6 Z" />
        <path d="M0 -6 C2 -10 7 -11 10 -9 C7 -6 3 -5 0 -6 Z" />
        <path d="M0 -6 C-3 -11 -2 -14 0 -16 C2 -14 3 -11 0 -6 Z" fill={leafLight} />
        <path d="M0 -6 C-4 -5 -8 -6 -10 -8 C-6 -9 -2 -8 0 -6 Z" fill={leafLight} />
        <path d="M0 -6 C4 -5 8 -6 10 -8 C6 -9 2 -8 0 -6 Z" fill={leafLight} />
      </g>
      <path
        d="M0 -14 C0.5 -16 2 -17 1.6 -19"
        stroke={leaf}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function RipeCrop({ crop }: { crop: number }) {
  const colors = crops[crop].colors
  if (crop === 0) return <RipeCarrot {...colors} />
  if (crop === 1) return <RipeTurnip {...colors} />
  return <RipeStrawberry {...colors} />
}

function sparklePosition(crop: number): { x: number; y: number } {
  if (crop === 0) return { x: 11.5, y: -24 }
  if (crop === 1) return { x: 12, y: -24.5 }
  return { x: 12, y: -21.5 }
}

export function CropArt({
  crop,
  stage,
  animated = false,
  bobDelay = 0,
  justPlanted = false,
}: CropArtProps) {
  const definition = crops[crop]
  if (!definition) return null
  const { colors } = definition

  const body = (() => {
    switch (stage) {
      case 'seed':
        return <SeedMound accent={colors.accent} justPlanted={justPlanted} />
      case 'sprout':
        return <Sprout leaf={colors.leaf} leafLight={colors.leafLight} />
      case 'leafy':
        return (
          <Leafy
            crop={crop}
            leaf={colors.leaf}
            leafLight={colors.leafLight}
            produce={colors.produce}
            produceDark={colors.produceDark}
          />
        )
      case 'ripe':
        return <RipeCrop crop={crop} />
    }
  })()

  const sparkle = sparklePosition(crop)

  if (stage === 'ripe' && animated) {
    const bobStyle = { animationDelay: `${bobDelay}s` } as CSSProperties
    return (
      <g>
        <GroundShadow />
        <g className="crop-bob" style={bobStyle}>
          {body}
        </g>
        <g
          className="crop-sparkle"
          transform={`translate(${sparkle.x} ${sparkle.y})`}
          style={{ animationDelay: `${(bobDelay * 0.6) % 1.8}s` }}
        >
          <path d={SPARKLE_PATH} fill={colors.accent} />
          <circle cx="4.6" cy="-4.4" r="1.1" fill={colors.accent} opacity="0.8" />
        </g>
      </g>
    )
  }

  return (
    <g>
      <GroundShadow />
      {body}
      {stage === 'ripe' && (
        <g transform={`translate(${sparkle.x} ${sparkle.y})`}>
          <path d={SPARKLE_PATH} fill={colors.accent} />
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

/** Small ripe-crop illustration for the seed pouch and shop rows. */
export function CropThumb({ crop, size, className }: CropThumbProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-19 -36 38 47"
      aria-hidden="true"
      focusable="false"
    >
      <CropArt crop={crop} stage="ripe" animated={false} />
    </svg>
  )
}
