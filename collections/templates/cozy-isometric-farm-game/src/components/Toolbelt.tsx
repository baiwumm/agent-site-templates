import type { ReactNode } from 'react'
import { copy, palette, tools, type ToolId } from '../content'
import { tileCoords, type GameAction, type GameState } from '../game/engine'
import { inspectorHint, inspectorPrimary, tileStatus } from '../game/describe'

const TOOL_ART: Record<ToolId, ReactNode> = {
  till: (
    <>
      <path d="M3 9.2 12 4.5 21 9.2 12 14 3 9.2Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M3 9.2v5.2l9 4.8 9-4.8V9.2" />
      <path d="M12 14v5.2" />
      <path d="M7.1 9.2 12 6.8l4.9 2.4-4.9 2.5L7.1 9.2Z" />
    </>
  ),
  plant: (
    <>
      <path d="M12 19V8" />
      <path d="M12 13.5C7 13.5 4.5 10.8 4.5 7c4.2 0 7.5 2.2 7.5 6.5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 10.5c5 0 7.5-2.7 7.5-6.5-4.2 0-7.5 2.2-7.5 6.5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M6 19.5h12" strokeLinecap="round" />
    </>
  ),
  water: (
    <>
      <path d="M6.5 11.5h7.5v8.5H6.5z" fill="currentColor" fillOpacity="0.12" />
      <path d="M8.5 11.5V8.5h3.5v3M10.5 8.5V6h4.5l3.5 2" />
      <path d="M6.5 13.5 4.5 16v2.5h2" />
      <path d="M20.5 6.5h.01M21.5 9.5h.01M20 12.5h.01" strokeWidth="2.4" />
    </>
  ),
  harvest: (
    <>
      <path d="M12 4.5c1.6 1.9 1.8 3.8 0 5.4-1.8-1.6-1.6-3.5 0-5.4Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 13c-4.6 0-7.2-2.4-7.2-5.8 4 0 6.8 1.9 7.2 5.8Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 13c4.6 0 7.2-2.4 7.2-5.8-4 0-6.8 1.9-7.2 5.8Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 10v6.5M5 16.5h14l-1.6 4h-10.8L5 16.5Z" />
    </>
  ),
}

export function ToolIcon({ tool, size = 24 }: { tool: ToolId; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TOOL_ART[tool]}
    </svg>
  )
}

export function ToolGrid({
  state,
  dispatch,
  className = '',
}: {
  state: GameState
  dispatch: (action: GameAction) => void
  className?: string
}) {
  const locked = state.dayEnding
  return (
    <div className={`tool-grid ${className}`.trim()} role="group" aria-label={copy.rack.title}>
      {tools.map((tool) => {
        const active = state.selectedTool === tool.id
        return (
          <button
            key={tool.id}
            type="button"
            className={`tool-btn${active ? ' is-active' : ''}`}
            aria-pressed={active}
            disabled={locked}
            title={tool.hint}
            onClick={() => dispatch({ type: 'select-tool', tool: tool.id })}
          >
            <ToolIcon tool={tool.id} size={22} />
            <span className="tool-label">{tool.name}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Toolbelt({
  state,
  dispatch,
  variant,
}: {
  state: GameState
  dispatch: (action: GameAction) => void
  variant: 'sidebar' | 'strip'
}) {
  const activeTool = tools.find((tool) => tool.id === state.selectedTool) ?? tools[0]

  if (variant === 'strip') {
    return (
      <section className="tool-strip" aria-label={copy.rack.title}>
        <ToolGrid state={state} dispatch={dispatch} className="tool-grid--strip" />
        <p className="tool-hint">{activeTool.hint}</p>
      </section>
    )
  }

  return (
    <section className="sidebar-section tools-rack" aria-label={copy.rack.title}>
      <div className="section-head">
        <h2 className="section-kicker">{copy.rack.title}</h2>
        <span className="section-meta">{copy.rack.count}</span>
      </div>
      <ToolGrid state={state} dispatch={dispatch} className="tool-grid--sidebar" />
      <p className="tool-hint" aria-live="polite">
        {activeTool.hint}
      </p>
    </section>
  )
}

function InspectorSwatch({ state }: { state: GameState }) {
  const tile = state.tiles[state.inspected]
  if (tile.kind === 'grass') {
    return (
      <svg className="inspector-swatch" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <polygon points="16,5 28,12 16,19 4,12" fill={palette.paver} stroke="#6E7B82" strokeWidth="1.2" />
        <polygon points="4,12 16,19 16,23 4,16" fill="#7A878E" />
        <polygon points="16,19 28,12 28,16 16,23" fill={palette.paverSide} />
      </svg>
    )
  }
  return (
    <svg className="inspector-swatch" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <polygon points="4,15 16,22 16,26 4,19" fill={palette.timber} />
      <polygon points="16,22 28,15 28,19 16,26" fill="#744A30" />
      <polygon points="16,6 28,13 16,20 4,13" fill={palette.timberTop} />
      <polygon points="16,9.5 22.5,13 16,16.5 9.5,13" fill={tile.watered ? palette.soilWet : palette.soil} />
      {tile.crop !== null && <path d="M16 13 C13 9 15 5 18 4 C19 8 18 11 16 13Z" fill={palette.teal} />}
    </svg>
  )
}

export function InspectorPill({ state, className = '' }: { state: GameState; className?: string }) {
  const tile = state.tiles[state.inspected]
  const { row, col } = tileCoords(state.inspected)
  return (
    <div className={`inspector-pill ${className}`.trim()}>
      <InspectorSwatch state={state} />
      <div className="inspector-copy">
        <div className="inspector-line-1">
          <span className="inspector-label">{copy.hud.inspectorLabel}</span>
          <span className="inspector-coord">{copy.field.coord(row + 1, col + 1)}</span>
          <span className="inspector-status">{tileStatus(tile)}</span>
        </div>
        <p className="inspector-hint-text">{inspectorHint(tile, state.inventory, state.selectedSeed)}</p>
        <span className="sr-only">{inspectorPrimary(tile, state.inspected)}</span>
      </div>
    </div>
  )
}
