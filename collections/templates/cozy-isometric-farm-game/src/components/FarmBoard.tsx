// The isometric farm board: a 6 × 6 field of 36 keyboard-focusable SVG tiles drawn in
// a fixed 2:1 projection inside a 640 × 430 viewBox. Tiles paint in ascending r + c
// order so crops overlap correctly; all decorative layers ignore pointer events.

import type { CSSProperties, KeyboardEvent } from 'react'
import { GRID_SIZE, copy, palette } from '../content'
import { isLegalTile, isReady, tileCoords, type BoardEffect, type GameAction, type GameState, type Tile } from '../game/engine'
import { stageOf, tileAriaLabel } from '../game/describe'
import { CropArt } from './CropArt'
import { NightStars, SceneArt } from './SceneArt'

const HALF_W = 42
const HALF_H = 21
const CENTER_X = 320
const CENTER_Y = 102

const SMALL_SPARKLE =
  'M0 -4 C0.5 -1.2 1.2 -0.5 4 0 C1.2 0.5 0.5 1.2 0 4 C-0.5 1.2 -1.2 0.5 -4 0 C-1.2 -0.5 -0.5 -1.2 0 -4 Z'

/** Rounded polygon path from four corner points. */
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

function diamondPath(cx: number, cy: number, hw: number, hh: number, radius: number): string {
  return roundedPolygon(
    [
      [cx, cy - hh],
      [cx + hw, cy],
      [cx, cy + hh],
      [cx - hw, cy],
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
  facePath: string
  focusOuter: string
  focusInner: string
  lightGrass: boolean
  glintDelay: number
}

const GRASS_MARKS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [-16, 2],
    [12, -4],
  ],
  [
    [-8, -5],
    [15, 4],
  ],
  [
    [-20, 0],
    [4, 6],
  ],
  [
    [-10, 6],
    [14, -2],
  ],
  [
    [-14, -3],
    [10, 4],
  ],
  [
    [-4, 5],
    [18, -3],
  ],
]

const GEOMETRY: TileGeometry[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
  const { row, col } = tileCoords(index)
  const { x: cx, y: cy } = tileCenter(row, col)
  return {
    index,
    row,
    col,
    cx,
    cy,
    facePath: diamondPath(cx, cy, HALF_W, HALF_H, 6),
    focusOuter: diamondPath(cx, cy, HALF_W + 0.5, HALF_H + 0.5, 7),
    focusInner: diamondPath(cx, cy, 37, 18.4, 5),
    lightGrass: (row + col) % 2 === 1,
    glintDelay: ((row * 3 + col * 5) % 7) * 0.35,
  }
})

/** Painting order: ascending r + c so nearer tiles cover the crops behind them. */
const PAINT_ORDER: number[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index).sort((a, b) => {
  const pa = GEOMETRY[a].row + GEOMETRY[a].col
  const pb = GEOMETRY[b].row + GEOMETRY[b].col
  return pa === pb ? GEOMETRY[a].row - GEOMETRY[b].row : pa - pb
})

function grassStroke(x: number, y: number, key: string) {
  return (
    <g key={key} transform={`translate(${x} ${y})`} fill="none" stroke={palette.newLeaf} strokeWidth="1.5" strokeLinecap="round" opacity="0.72">
      <path d="M0 0 C-0.5 -2.6 -1.8 -3.8 -3.2 -4.4" />
      <path d="M0 0 C0.6 -2.6 1.8 -3.8 3.2 -4.4" />
    </g>
  )
}

function TilledRows({ watered }: { watered: boolean }) {
  const stroke = watered ? '#42271E' : '#573329'
  return (
    <g fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" opacity={watered ? 0.9 : 0.82}>
      <path d="M-22 -9 Q0 -5 22 -9" />
      <path d="M-33 0 Q0 5 33 0" />
      <path d="M-22 9 Q0 13 22 9" />
    </g>
  )
}

function WaterGlints({ delay }: { delay: number }) {
  const style = { animationDelay: `${delay}s` } as CSSProperties
  return (
    <g className="tile-glints" style={style}>
      <path d={SMALL_SPARKLE} transform="translate(-13 1) scale(0.85)" fill="#9ED4DC" />
      <path d={SMALL_SPARKLE} transform="translate(11 7) scale(0.62)" fill="#9ED4DC" />
      <circle cx="-13" cy="1" r="1" fill={palette.cream} opacity="0.9" />
      <circle cx="11" cy="7" r="0.8" fill={palette.cream} opacity="0.9" />
    </g>
  )
}

interface TileFxProps {
  effect: BoardEffect
  cx: number
  cy: number
}

const DUST_PUFFS = [
  { dx: -16, dy: -13, r: 3.4, delay: 0 },
  { dx: 14, dy: -15, r: 4, delay: 45 },
  { dx: -4, dy: -19, r: 2.8, delay: 85 },
  { dx: 21, dy: -5, r: 2.6, delay: 60 },
]

const HARVEST_BITS: ReadonlyArray<{ kind: 'leaf' | 'coin'; dx: number; dy: number; delay: number }> = [
  { kind: 'leaf', dx: -30, dy: -22, delay: 0 },
  { kind: 'leaf', dx: 28, dy: -28, delay: 55 },
  { kind: 'leaf', dx: -8, dy: -40, delay: 105 },
  { kind: 'coin', dx: 33, dy: -10, delay: 20 },
  { kind: 'coin', dx: -26, dy: -6, delay: 70 },
  { kind: 'coin', dx: 6, dy: -45, delay: 120 },
]

function TileFx({ effect, cx, cy }: TileFxProps) {
  if (effect.kind === 'till') {
    return (
      <g key={effect.id} transform={`translate(${cx} ${cy})`} className="fx-dust">
        {DUST_PUFFS.map((puff, i) => (
          <circle
            key={i}
            r={puff.r}
            fill={i % 2 === 0 ? palette.earth : '#B27A5E'}
            className="fx-dust-puff"
            style={
              {
                '--dx': puff.dx,
                '--dy': puff.dy,
                animationDelay: `${puff.delay}ms`,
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
        {[-10, 0, 10].map((dx, i) => (
          <g key={i} transform={`translate(${dx} 0)`}>
            <g className="fx-droplet" style={{ animationDelay: `${i * 70}ms` }}>
              <path
                d="M0 -31 C2.8 -26.5 4.4 -24 4.4 -21.6 A4.4 4.4 0 1 1 -4.4 -21.6 C-4.4 -24 -2.8 -26.5 0 -31 Z"
                fill={palette.brook}
                stroke={palette.cream}
                strokeWidth="1"
              />
              <ellipse cx="-1.4" cy="-22.4" rx="1" ry="1.8" fill={palette.cream} opacity="0.8" />
            </g>
          </g>
        ))}
      </g>
    )
  }

  if (effect.kind === 'harvest') {
    return (
      <g key={effect.id} transform={`translate(${cx} ${cy + 1})`} className="fx-harvest">
        <g className="fx-harvest-ghost">
          <CropArt crop={effect.crop} stage="ripe" animated={false} />
        </g>
        {HARVEST_BITS.map((bit, i) => (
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
              <g transform="translate(0 -12)">
                <path d="M0 0 C-4.5 -2.5 -6 -7.5 -1 -10.5 C4.5 -7.5 4 -2.5 0 0 Z" fill={i % 2 === 0 ? palette.newLeaf : palette.moss} />
                <path d="M0 -1.2 L-0.6 -8.4" stroke={palette.pine} strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
              </g>
            ) : (
              <g transform="translate(0 -12)">
                <circle r="4.4" fill={palette.sunbeam} stroke="#D9A63C" strokeWidth="1.2" />
                <circle r="1.5" fill="#FFF3CC" />
              </g>
            )}
          </g>
        ))}
      </g>
    )
  }

  return null
}

interface FarmTileProps {
  geometry: TileGeometry
  tile: Tile
  state: GameState
  dispatch: (action: GameAction) => void
}

function FarmTile({ geometry, tile, state, dispatch }: FarmTileProps) {
  const { index, cx, cy, facePath, focusOuter, focusInner, lightGrass, glintDelay } = geometry
  const locked = state.dayEnding
  const legal = !locked && isLegalTile(tile, state.selectedTool, state.inventory, state.selectedSeed)
  const effect = state.effect
  const nudgeId = effect && effect.kind === 'nudge' && effect.index === index ? effect.id : null
  const plantId = effect && effect.kind === 'plant' && effect.index === index ? effect.id : null
  const ready = tile.crop !== null && isReady(tile)

  const isTilled = tile.kind === 'tilled'
  const topFill = isTilled
    ? tile.watered
      ? palette.furrowWatered
      : palette.furrow
    : lightGrass
      ? palette.grassLight
      : palette.moss
  const lipFill = isTilled
    ? tile.watered
      ? palette.earthWatered
      : palette.earth
    : lightGrass
      ? '#638C58'
      : palette.mossDeep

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

  const marks = GRASS_MARKS[index % GRASS_MARKS.length]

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
        {/* Rounded slab lip for a little depth */}
        <path d={facePath} transform="translate(0 4)" fill={lipFill} />

        {/* Top face */}
        <path
          d={facePath}
          fill={topFill}
          stroke={palette.ink}
          strokeOpacity={isTilled ? 0.24 : 0.13}
          strokeWidth="1.6"
        />

        {/* Surface detail */}
        {isTilled ? (
          <g transform={`translate(${cx} ${cy})`}>
            <TilledRows watered={tile.watered} />
            {tile.watered && <WaterGlints delay={glintDelay} />}
          </g>
        ) : (
          <g transform={`translate(${cx} ${cy})`}>
            {marks.map(([mx, my], i) => grassStroke(mx, my, `m-${i}`))}
          </g>
        )}

        {/* Highlight and crop lift together on hover / keyboard focus */}
        <g className="tile-lift">
          <path className="tile-highlight" d={facePath} fill={palette.cream} />
          {tile.crop !== null && (
            <g
              key={plantId ? `plant-${plantId}` : `crop-${tile.crop}-${tile.progress}-${tile.watered ? 'w' : 'd'}`}
              transform={`translate(${cx} ${cy + 1}) scale(1.12)`}
            >
              <CropArt
                crop={tile.crop}
                stage={stageOf(tile) ?? 'seed'}
                animated={ready}
                bobDelay={((index * 5) % 9) * 0.31}
                justPlanted={plantId !== null}
              />
            </g>
          )}
        </g>
      </g>

      {/* Double focus outline (Cream halo + Pine line) */}
      <g className="tile-focus" pointerEvents="none" aria-hidden="true">
        <path d={focusOuter} fill="none" stroke={palette.cream} strokeWidth="5.5" strokeLinejoin="round" />
        <path d={focusInner} fill="none" stroke={palette.pine} strokeWidth="3" strokeLinejoin="round" />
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
    <section className="board-panel" aria-labelledby="field-label">
      <div className="board-head">
        <span className="eyebrow" id="field-label">
          {copy.field.label}
        </span>
        <p className="board-instruction">{locked ? copy.field.endingInstruction : copy.field.instruction}</p>
      </div>

      <div className="scene" data-phase={state.phase} data-ending={locked ? 'true' : undefined}>
        <svg
          className="scene-svg"
          viewBox="0 0 640 430"
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={copy.field.label}
        >
          <SceneArt />

          <g className="tiles">
            {PAINT_ORDER.map((index) => (
              <FarmTile key={index} geometry={GEOMETRY[index]} tile={state.tiles[index]} state={state} dispatch={dispatch} />
            ))}
          </g>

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
              viewBox="0 0 640 430"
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
