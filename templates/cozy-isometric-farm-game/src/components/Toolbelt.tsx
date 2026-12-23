import type { CSSProperties, ReactNode } from 'react'
import { Droplets, Hand, Shovel, Sprout } from 'lucide-react'
import { copy, crops, palette, tools, type ToolId } from '../content'
import { TOOL_IDS, type GameAction, type GameState } from '../game/engine'
import { inspectorHint, inspectorPrimary } from '../game/describe'

const TOOL_ICONS: Record<ToolId, ReactNode> = {
  till: <Shovel size={22} strokeWidth={2.1} aria-hidden="true" />,
  plant: <Sprout size={22} strokeWidth={2.1} aria-hidden="true" />,
  water: <Droplets size={22} strokeWidth={2.1} aria-hidden="true" />,
  harvest: <Hand size={22} strokeWidth={2.1} aria-hidden="true" />,
}

export interface ToolbeltProps {
  state: GameState
  dispatch: (action: GameAction) => void
}

function InspectorSwatch({ state }: { state: GameState }) {
  const tile = state.tiles[state.inspected]
  if (tile.kind === 'grass') {
    return (
      <svg className="inspector-swatch" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        <rect width="18" height="18" rx="6" fill={palette.moss} />
        <path d="M5 12 C5 9.5 6.2 8 7.6 7.2 M9 12 C9 9.4 9.8 7.6 11 6.6 M13 12 C12.8 10.4 13.2 9.2 14 8.4" stroke={palette.newLeaf} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
    )
  }
  const watered = tile.watered
  const ready = tile.crop !== null && tile.progress >= crops[tile.crop].growDays
  return (
    <svg className="inspector-swatch" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <rect width="18" height="18" rx="6" fill={watered ? palette.furrowWatered : palette.furrow} />
      <path d="M4 7 Q9 9 14 7 M4 11 Q9 13 14 11" stroke={watered ? '#42271E' : '#573329'} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {watered && <circle cx="12.5" cy="5.5" r="1.6" fill="#9ED4DC" />}
      {ready && !watered && <circle cx="12.6" cy="5.2" r="1.8" fill={palette.sunbeam} />}
    </svg>
  )
}

export function Toolbelt({ state, dispatch }: ToolbeltProps) {
  const locked = state.dayEnding
  const activeTool = tools.find((tool) => tool.id === state.selectedTool) ?? tools[0]
  const activeIndex = Math.max(
    0,
    TOOL_IDS.indexOf(state.selectedTool),
  )
  const inspectedTile = state.tiles[state.inspected]

  return (
    <section className="panel toolbelt" aria-label={copy.field.label}>
      <div className="tools" style={{ '--tool-index': activeIndex } as CSSProperties}>
        {tools.map((tool) => {
          const active = state.selectedTool === tool.id
          return (
            <button
              key={tool.id}
              type="button"
              className={`tool-btn${active ? ' is-active' : ''}`}
              aria-pressed={active}
              disabled={locked}
              onClick={() => dispatch({ type: 'select-tool', tool: tool.id })}
            >
              {TOOL_ICONS[tool.id]}
              <span className="tool-label">{tool.name}</span>
            </button>
          )
        })}
        <span className="tool-underline" aria-hidden="true" />
      </div>

      <p className="tool-hint">{activeTool.hint}</p>

      <div className="inspector">
        <InspectorSwatch state={state} />
        <span className="inspector-primary">{inspectorPrimary(inspectedTile, state.inspected)}</span>
        <span className="inspector-hint">{inspectorHint(inspectedTile, state.inventory, state.selectedSeed)}</span>
      </div>
    </section>
  )
}
