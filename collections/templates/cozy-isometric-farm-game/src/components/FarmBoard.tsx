// Isometric rooftop board: 6 × 6 keyboard-focusable SVG tiles in a 2:1 projection.
// Unbuilt tiles are concrete roof pavers; built tiles are timber-framed planter beds
// filled with potting soil. Skyline, parapets and architectural props come from SceneArt.

import type { CSSProperties, KeyboardEvent } from 'react'
import { GRID_SIZE, copy, palette } from '../content'
import { isLegalTile, isReady, tileCoords, type BoardEffect, type GameAction, type GameState, type Tile } from '../game/engine'
import { stageOf, tileAriaLabel } from '../game/describe'
import { CropArt } from './CropArt'
import { ForegroundArt, NightStars, SCENE_CENTER_X, SCENE_CENTER_Y, SceneArt } from './SceneArt'

const HALF_W = 48
const HALF_H = 24
const CENTER_X = SCENE_CENTER_X
const CENTER_Y = SCENE_CENTER_Y

const SPARKLE_PATH =
  'M0 -3.8 C0.45 -1.2 1.2 -0.45 3.8 0 C1.2 0.45 0.45 1.2 0 3.8 C-0.45 1.2 -1.2 0.45 -3.8 0 C-1.2 -0.45 -0.45 -1.2 0 -3.8 Z'

function roundedPolygon(points: ReadonlyArray<readonly [number, number]>, radius: number): string {
  const count = points.length
  const parts: string[] = []
  for (let i = 0; i < count; i += 1) {
    const prev = points[(i - 1 + count) % count]
    const cur = points[i]
    const next = points[(i + 1) % count]
    const v1x = prev[0] - cur[0]
    const v1y = prev[1] - cur[1]
    const v2x = next[0] - cur[0]
    const v2y = next[1] - cur[1]
    const l1 = Math.hypot(v1x, v1y)
    const l2 = Math.hypot(v2x, v2y)
    const d1 = Math.min(radius, l1 / 2)
    const d2 = Math.min(radius, l2 / 2)
    const p1x = cur[0] + (v1x / l1) * d1
    const p1y = cur[1] + (v1y / l1) * d1
    const p2x = cur[0] + (v2x / l2) * d2
    const p2y = cur[1] + (v2y / l2) * d2
    parts.push(`${i === 0 ? 'M' : 'L'}${p1x.toFixed(2)} ${p1y.toFixed(2)}`)
    parts.push(`Q${cur[0].toFixed(2)} ${cur[1].toFixed(2)} ${p2x.toFixed(2)} ${p2y.toFixed(2)}`)
  }
  return `${parts.join(' ')} Z`
}

function diamondPath(hw: number, hh: number, radius: number): string {
  return roundedPolygon(
    [
      [0, -hh],
      [hw, 0],
      [0, hh],
      [-hw, 0],
    ],
    radius,
  )
}

export function tileCenter(row: number, col: number): { x: number; y: number } {
  return {
    x: CENTER_X + (col - row) * HALF_W,
    y: CENTER_Y + (row + col) * HALF_H,
  }
}

interface TileGeometry {
  index: number
  row: number
  col: number
  cx: number
  cy: number
  paverTop: string
  paverOuter: string
  planterOuter: string
  soilShape: string
  focusOuter: string
  focusInner: string
  glintDelay: number
}

const GEOMETRY: TileGeometry[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
  const { row, col } = tileCoords(index)
  const { x: cx, y: cy } = tileCenter(row, col)
  return {
    index,
    row,
    col,
    cx,
    cy,
    paverTop: diamondPath(46.6, 23.3, 3.4),
    paverOuter: diamondPath(48, 24, 3),
    planterOuter: diamondPath(46.4, 23.2, 2.4),
    soilShape: diamondPath(30.5, 14.8, 2),
    focusOuter: diamondPath(49.2, 24.6, 4),
    focusInner: diamondPath(44.6, 22.2, 3),
    glintDelay: ((row * 3 + col * 5) % 7) * 0.35,
  }
})

const PAINT_ORDER: number[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index).sort((a, b) => {
  const pa = GEOMETRY[a].row + GEOMETRY[a].col
  const pb = GEOMETRY[b].row + GEOMETRY[b].col
  return pa === pb ? GEOMETRY[a].row - GEOMETRY[b].row : pa - pb
})

// Deterministic concrete aggregate speckles per tile (x, y, radius, light/dark).
const SPECK_SETS: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
  [[-22, -3, 1.1, 0], [-9, -10, 0.9, 1], [14, -6, 1.2, 0], [21, 4, 0.8, 0], [-14, 7, 1.1, 1], [4, 9, 0.9, 0], [6, -2, 0.7, 1]],
  [[-16, -8, 1, 0], [-25, 2, 0.8, 1], [9, -11, 1.1, 1], [25, -2, 1, 0], [15, 8, 1.2, 1], [-4, 10, 0.8, 0], [-2, -1, 0.9, 0]],
  [[-19, 4, 1.1, 1], [-11, -12, 0.8, 0], [3, -8, 1.1, 0], [19, -4, 0.9, 1], [24, 5, 0.8, 1], [-6, 11, 1, 0], [12, 7, 0.8, 0]],
  [[-26, -1, 0.9, 1], [-15, -6, 1.2, 0], [2, -13, 0.9, 1], [18, -8, 1.1, 0], [20, 6, 0.9, 1], [0, 11, 1.1, 1], [-8, 5, 0.7, 0]],
]

function PaverSlab({ geometry }: { geometry: TileGeometry }) {
  const { paverTop, paverOuter, light } = { paverTop: geometry.paverTop, paverOuter: geometry.paverOuter, light: (geometry.row + geometry.col) % 2 === 1 }
  const specks = SPECK_SETS[geometry.index % SPECK_SETS.length]
  const topFill = light ? palette.paver : palette.paverAlt
  return (
    <g>
      {/* Bevelled slab side faces */}
      <polygon points="-46.6,0 0,23.3 0,27.8 -46.6,4.5" fill="#7A878E" />
      <polygon points="0,23.3 46.6,0 46.6,4.5 0,27.8" fill={palette.paverSide} />
      {/* Stone top */}
      <path d={paverTop} fill={topFill} stroke="#6C7A80" strokeWidth="1.05" strokeOpacity="0.65" />
      {/* Cut bevel highlight on far edges */}
      <path d="M-40 -0.6 L0 -20 L40 -0.6" fill="none" stroke="#DCE4E6" strokeWidth="1.05" strokeLinecap="round" opacity="0.58" />
      {/* Aggregate speckle */}
      <g>
        {specks.map(([x, y, r, tone], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={tone ? '#C7D0D3' : '#7E8C92'} opacity={tone ? 0.6 : 0.5} />
        ))}
      </g>
      {geometry.index % 4 === 0 && (
        <path d="M-19 -2 L-14 -4.5 L-11 -2.2 L-7 -3.4" fill="none" stroke="#748288" strokeWidth="0.75" strokeLinecap="round" opacity="0.5" />
      )}
      {/* Subtle edge reference for legal targeting */}
      <path d={paverOuter} fill="none" stroke={palette.teal} strokeWidth="1.4" className="tile-legal-ring" />
    </g>
  )
}

const SOIL_CRUMBS: ReadonlyArray<readonly [number, number, number]> = [
  [-18, -2, 1.5],
  [-11, -7, 1.2],
  [-4, 3, 1.4],
  [5, -6, 1.6],
  [13, 1, 1.3],
  [19, -2, 1.1],
  [9, 7, 1.4],
  [-12, 6, 1.2],
  [1, -10, 1.1],
  [-2, -2, 1.6],
]

function PlanterBed({ geometry, watered }: { geometry: TileGeometry; watered: boolean }) {
  return (
    <g>
      {/* Ground shadow under raised timber box */}
      <ellipse cx="0" cy="28" rx="43" ry="10" fill={palette.ink} opacity="0.16" />

      {/* Cedar front-left and front-right walls */}
      <polygon points="-46.4,0 0,23.2 0,31.2 -46.4,8" fill={palette.timber} />
      <polygon points="0,23.2 46.4,0 46.4,8 0,31.2" fill="#744A30" />
      {/* Vertical plank seams & wood grain */}
      <g stroke="#5B3722" strokeWidth="0.85" opacity="0.7">
        <line x1="-31" y1="7.75" x2="-31" y2="15.75" />
        <line x1="-15.5" y1="15.5" x2="-15.5" y2="23.5" />
        <line x1="15.5" y1="15.5" x2="15.5" y2="23.5" />
        <line x1="31" y1="7.75" x2="31" y2="15.75" />
      </g>
      <g stroke="#C48E63" strokeWidth="0.75" opacity="0.38" strokeLinecap="round">
        <path d="M-40 5 L-22 13 M-25 11 L-10 18 M8 25 L24 17 M20 17 L38 8" />
      </g>

      {/* Rich potting soil surface (recessed) */}
      <g transform="translate(0 1.2)">
        <path d={geometry.soilShape} fill={watered ? palette.soilWet : palette.soil} stroke="#2E2018" strokeWidth="0.8" />
        {SOIL_CRUMBS.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill={watered ? (i % 3 === 0 ? '#563E30' : '#2C1F18') : i % 3 === 0 ? '#684E3E' : '#3D2B21'}
            opacity="0.85"
          />
        ))}
        {/* Tiny perlite flecks */}
        <circle cx="-7" cy="-1" r="0.65" fill="#C9BCA9" opacity="0.7" />
        <circle cx="11" cy="-4" r="0.6" fill="#C9BCA9" opacity="0.65" />
        {watered && (
          <>
            <path d={geometry.soilShape} fill="#8CC6D4" fillOpacity="0.09" stroke="#A6DCE8" strokeWidth="1.1" strokeOpacity="0.34" />
            {[
              [-15, 1],
              [14, -2],
              [-5, 7],
            ].map(([dx, dy], i) => (
              <g key={i} transform={`translate(${dx} ${dy})`}>
                <ellipse rx="1.5" ry="0.95" fill="#BEE4EC" opacity="0.9" />
                <circle cx="-0.4" cy="-0.3" r="0.35" fill="#FFFFFF" />
              </g>
            ))}
          </>
        )}
      </g>

      {/* Mitered timber top rim boards */}
      <polygon points="0,-23.2 -46.4,0 -31.5,0 0,-15.5" fill={palette.timberTop} />
      <polygon points="0,-23.2 46.4,0 31.5,0 0,-15.5" fill="#C08B61" />
      <polygon points="-46.4,0 0,23.2 0,15.5 -31.5,0" fill="#A86F49" />
      <polygon points="46.4,0 0,23.2 0,15.5 31.5,0" fill="#9B653F" />
      {/* Miter seams and inner frame edge */}
      <g stroke="#6B4127" strokeWidth="0.85" opacity="0.78">
        <line x1="0" y1="-23.2" x2="0" y2="-15.5" />
        <line x1="-46.4" y1="0" x2="-31.5" y2="0" />
        <line x1="46.4" y1="0" x2="31.5" y2="0" />
        <line x1="0" y1="23.2" x2="0" y2="15.5" />
        <path d="M0 -15.5 L31.5 0 L0 15.5 L-31.5 0 Z" fill="none" stroke="#5E3922" strokeWidth="0.8" />
      </g>
      {/* Corner bolt heads */}
      {[
        [-36, -3.5],
        [36, -3.5],
        [-22, 6.5],
        [22, 6.5],
        [-8, 19],
        [8, 19],
      ].map(([bx, by], i) => (
        <g key={i} transform={`translate(${bx} ${by})`}>
          <circle r="1.15" fill="#5B3D2A" />
          <circle cx="-0.3" cy="-0.3" r="0.42" fill="#D8C3A5" opacity="0.85" />
        </g>
      ))}
      {/* Misted sheen glints */}
      {watered && (
        <g className="tile-glints" style={{ animationDelay: `${geometry.glintDelay}s` } as CSSProperties}>
          <path d={SPARKLE_PATH} transform="translate(-22 -5) scale(0.62)" fill="#D9F4FA" />
          <path d={SPARKLE_PATH} transform="translate(20 4) scale(0.48)" fill="#D9F4FA" />
        </g>
      )}
      <path d={geometry.planterOuter} fill="none" stroke={palette.teal} strokeWidth="1.6" className="tile-legal-ring" />
    </g>
  )
}

interface TileFxProps {
  effect: BoardEffect
  cx: number
  cy: number
}

const CHIP_BITS = [
  { dx: -22, dy: -22, r: 3.2, delay: 0 },
  { dx: 19, dy: -24, r: 3.6, delay: 40 },
  { dx: -6, dy: -28, r: 2.6, delay: 80 },
  { dx: 25, dy: -10, r: 2.4, delay: 55 },
  { dx: -26, dy: -8, r: 2.5, delay: 65 },
]

function TileFx({ effect, cx, cy }: TileFxProps) {
  if (effect.kind === 'till') {
    return (
      <g key={effect.id} transform={`translate(${cx} ${cy})`} className="fx-dust">
        {CHIP_BITS.map((bit, i) => (
          <rect
            key={i}
            x={-bit.r}
            y={-bit.r * 0.6}
            width={bit.r * 2}
            height={bit.r * 1.2}
            rx="1"
            fill={i % 2 === 0 ? palette.timberTop : palette.timber}
            className="fx-chip"
            style={
              {
                '--dx': bit.dx,
                '--dy': bit.dy,
                animationDelay: `${bit.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </g>
    )
  }

  if (effect.kind === 'water') {
    return (
      <g key={effect.id} transform={`translate(${cx} ${cy})`} className="fx-droplets">
        {[-18, -9, 0, 9, 18].map((dx, i) => (
          <g key={i} transform={`translate(${dx} 0)`}>
            <g className="fx-droplet" style={{ animationDelay: `${i * 45}ms` }}>
              <circle cx="0" cy="-34" r={i % 2 === 0 ? 2.1 : 1.5} fill="#BEE4EC" stroke="#6FB2C2" strokeWidth="0.7" />
              <circle cx="3.5" cy="-39" r="1.2" fill="#DFF6FA" />
              <circle cx="-3.5" cy="-38" r="1" fill="#DFF6FA" />
            </g>
          </g>
        ))}
      </g>
    )
  }

  if (effect.kind === 'harvest') {
    const colors = effect.crop >= 0 ? ['#5E9A79', '#B7D4C4', '#D9943B'][effect.crop] ?? '#5E9A79' : '#5E9A79'
    return (
      <g key={effect.id} transform={`translate(${cx} ${cy + 1})`} className="fx-harvest">
        <g className="fx-harvest-ghost">
          <CropArt crop={effect.crop} stage="ripe" animated={false} showBasket={false} />
        </g>
        {[
          { kind: 'leaf', dx: -30, dy: -28, delay: 0 },
          { kind: 'leaf', dx: 28, dy: -30, delay: 55 },
          { kind: 'leaf', dx: -8, dy: -44, delay: 105 },
          { kind: 'token', dx: 32, dy: -14, delay: 20 },
          { kind: 'token', dx: -26, dy: -10, delay: 70 },
          { kind: 'token', dx: 6, dy: -48, delay: 120 },
        ].map((bit, i) => (
          <g
            key={i}
            className={`fx-particle fx-particle--${bit.kind}`}
            style={
              {
                '--dx': bit.dx,
                '--dy': bit.dy,
                animationDelay: `${bit.delay}ms`,
              } as CSSProperties
            }
          >
            {bit.kind === 'leaf' ? (
              <g transform="translate(0 -14)">
                <path d="M0 0 C-4 -2.4 -5.5 -7 -1 -10 C4 -7 3.8 -2.2 0 0 Z" fill={colors} />
                <path d="M0 -1 L-0.6 -8" stroke={palette.tealDeep} strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
              </g>
            ) : (
              <g transform="translate(0 -14)">
                <circle r="4.6" fill={palette.ochre} stroke={palette.ochreDeep} strokeWidth="1.2" />
                <path d="M-1.8 1.2 C-1.8 -1.6 0.6 -2.6 2 -2.4 C2 0.4 0.4 1.8 -1.8 1.2 Z" fill="#FFF3CC" />
              </g>
            )}
          </g>
        ))}
      </g>
    )
  }

  return null
}

interface RoofTileProps {
  geometry: TileGeometry
  tile: Tile
  state: GameState
  dispatch: (action: GameAction) => void
}

function RoofTile({ geometry, tile, state, dispatch }: RoofTileProps) {
  const { index, cx, cy, focusOuter, focusInner } = geometry
  const locked = state.dayEnding
  const legal = !locked && isLegalTile(tile, state.selectedTool, state.inventory, state.selectedSeed)
  const effect = state.effect
  const nudgeId = effect && effect.kind === 'nudge' && effect.index === index ? effect.id : null
  const plantId = effect && effect.kind === 'plant' && effect.index === index ? effect.id : null
  const ready = tile.crop !== null && isReady(tile)
  const isPlanter = tile.kind === 'tilled'

  const activate = () => {
    dispatch({ type: 'inspect', index })
    dispatch({ type: 'tile-action', index })
  }

  const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault()
      activate()
    }
  }

  return (
    <g
      className={`tile${legal ? ' is-legal' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={tileAriaLabel(tile, index)}
      aria-disabled={locked || undefined}
      data-tile={index}
      data-kind={tile.kind}
      data-crop={tile.crop ?? undefined}
      data-watered={tile.watered ? 'true' : undefined}
      data-ready={ready ? 'true' : undefined}
      onClick={activate}
      onFocus={() => dispatch({ type: 'inspect', index })}
      onKeyDown={onKeyDown}
    >
      <g className="tile-inner" key={nudgeId ? `nudge-${nudgeId}` : 'tile'} data-nudge={nudgeId ? 'true' : undefined}>
        <g transform={`translate(${cx} ${cy})`}>
          {isPlanter ? <PlanterBed geometry={geometry} watered={tile.watered} /> : <PaverSlab geometry={geometry} />}
        </g>

        <g className="tile-lift">
          <path
            className="tile-highlight"
            d={geometry.paverOuter}
            transform={`translate(${cx} ${cy})`}
            fill={isPlanter ? '#D9F0EA' : palette.cream}
          />
          {tile.crop !== null && (
            <g
              key={plantId ? `plant-${plantId}` : `crop-${tile.crop}-${tile.progress}-${tile.watered ? 'w' : 'd'}`}
              transform={`translate(${cx} ${cy + 1}) scale(1.08)`}
            >
              <CropArt
                crop={tile.crop}
                stage={stageOf(tile) ?? 'seed'}
                watered={tile.watered}
                animated={ready}
                bobDelay={((index * 5) % 9) * 0.31}
                justPlanted={plantId !== null}
              />
            </g>
          )}
        </g>
      </g>

      {/* Double focus outline (porcelain halo + terracotta ring) */}
      <g className="tile-focus" transform={`translate(${cx} ${cy})`} pointerEvents="none" aria-hidden="true">
        <path d={focusOuter} fill="none" stroke={palette.cream} strokeWidth="6" strokeLinejoin="round" />
        <path d={focusInner} fill="none" stroke={palette.terracotta} strokeWidth="3.2" strokeLinejoin="round" />
      </g>
    </g>
  )
}

export interface FarmBoardProps {
  state: GameState
  dispatch: (action: GameAction) => void
}

export function FarmBoard({ state, dispatch }: FarmBoardProps) {
  const locked = state.dayEnding
  const effect = state.effect
  const fxEffect = effect && (effect.kind === 'till' || effect.kind === 'water' || effect.kind === 'harvest') ? effect : null
  const fxGeometry = fxEffect ? GEOMETRY[fxEffect.index] : null

  return (
    <section className="board-stage" aria-label={copy.field.boardTitle}>
      <div className="scene" data-phase={state.phase} data-ending={locked ? 'true' : undefined}>
        <svg
          className="scene-svg"
          viewBox="0 0 1000 640"
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={copy.field.label}
        >
          <SceneArt phase={state.phase} />

          <g className="tiles">
            {PAINT_ORDER.map((index) => (
              <RoofTile key={index} geometry={GEOMETRY[index]} tile={state.tiles[index]} state={state} dispatch={dispatch} />
            ))}
          </g>

          <ForegroundArt phase={state.phase} />

          <g className="fx-layer" pointerEvents="none" aria-hidden="true">
            {fxEffect && fxGeometry && <TileFx effect={fxEffect} cx={fxGeometry.cx} cy={fxGeometry.cy} />}
          </g>
        </svg>

        {locked && (
          <>
            <div key={`wash-${state.transitionId}`} className="scene-wash" aria-hidden="true" />
            <svg
              key={`stars-${state.transitionId}`}
              className="scene-stars"
              viewBox="0 0 1000 640"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
              focusable="false"
            >
              <NightStars />
            </svg>
          </>
        )}
      </div>
    </section>
  )
}
