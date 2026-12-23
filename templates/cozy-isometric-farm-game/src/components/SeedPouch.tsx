import { copy, crops } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { CropThumb } from './CropArt'

export interface SeedPouchProps {
  state: GameState
  dispatch: (action: GameAction) => void
  /** Crop index whose count should pulse after a purchase. */
  pulseCropId?: number | null
  /** Removes the outer card styling when rendered inside the mobile sheet. */
  embedded?: boolean
  /** Unique heading id so the rail card and the sheet never collide. */
  headingId?: string
}

export function SeedPouch({
  state,
  dispatch,
  pulseCropId = null,
  embedded = false,
  headingId = 'pouch-title',
}: SeedPouchProps) {
  const locked = state.dayEnding

  return (
    <section className={embedded ? 'pouch-card pouch-card--embedded' : 'panel pouch-card'} aria-labelledby={headingId}>
      <h2 id={headingId} className="panel-title">
        {copy.pouch.title}
      </h2>
      <div className="pouch-list" role="group" aria-label={copy.pouch.title}>
        {crops.map((crop, index) => {
          const selected = state.selectedSeed === index
          const count = state.inventory[index] ?? 0
          const pulsing = pulseCropId === index
          return (
            <button
              key={crop.id}
              type="button"
              className={`seed-chip${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              aria-label={copy.pouch.chipAria(crop.name, count)}
              disabled={locked}
              onClick={() => dispatch({ type: 'select-seed', seed: index })}
            >
              <span className="seed-thumb" aria-hidden="true">
                <CropThumb crop={index} size={30} />
              </span>
              <span className="seed-name">{crop.name}</span>
              <span
                key={pulsing && pulseCropId !== null ? `pulse-${pulseCropId}-${count}` : 'count'}
                className={`seed-count${pulsing ? ' is-pulsing' : ''}`}
              >
                {copy.pouch.count(count)}
              </span>
              <span className="seed-ring" aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </section>
  )
}
