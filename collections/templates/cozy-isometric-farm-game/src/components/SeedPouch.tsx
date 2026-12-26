import { useId } from 'react'
import { copy, crops } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { CropThumb } from './CropArt'

export interface CuttingTrayProps {
  state: GameState
  dispatch: (action: GameAction) => void
  pulseCropId?: number | null
  variant: 'sidebar' | 'chips' | 'sheet'
  headingId?: string
}

export function CuttingTray({ state, dispatch, pulseCropId = null, variant, headingId }: CuttingTrayProps) {
  const autoId = useId()
  const id = headingId ?? `tray-${autoId}`
  const locked = state.dayEnding

  if (variant === 'chips') {
    return (
      <div className="tray-chips" role="group" aria-label={copy.pouch.title}>
        {crops.map((crop, index) => {
          const selected = state.selectedSeed === index
          const count = state.inventory[index] ?? 0
          const pulsing = pulseCropId === index
          return (
            <button
              key={crop.id}
              type="button"
              className={`tray-chip${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              aria-label={copy.pouch.chipAria(crop.name, count)}
              title={`${crop.name} · ${count}`}
              disabled={locked}
              onClick={() => dispatch({ type: 'select-seed', seed: index })}
            >
              <span className="tray-chip-top" aria-hidden="true">
                <CropThumb crop={index} size={20} />
                <span
                  className={`tray-count${pulsing ? ' is-pulsing' : ''}`}
                  key={pulsing ? `pulse-${count}` : 'count'}
                >
                  {copy.pouch.count(count)}
                </span>
              </span>
              <span className="tray-chip-name" aria-hidden="true">
                {crop.name.split(' ')[0]}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <section className={variant === 'sidebar' ? 'sidebar-section cutting-tray' : 'cutting-tray cutting-tray--sheet'} aria-labelledby={id}>
      <div className="section-head">
        <h2 id={id} className="section-kicker">
          {copy.pouch.title}
        </h2>
        <span className="section-meta">{copy.pouch.subtitle}</span>
      </div>
      <div className="tray-rows" role="group" aria-label={copy.pouch.title}>
        {crops.map((crop, index) => {
          const selected = state.selectedSeed === index
          const count = state.inventory[index] ?? 0
          const pulsing = pulseCropId === index
          const isPlanting = selected && state.selectedTool === 'plant'
          return (
            <button
              key={crop.id}
              type="button"
              className={`tray-row${selected ? ' is-selected' : ''}${isPlanting ? ' is-planting' : ''}`}
              aria-pressed={selected}
              aria-label={copy.pouch.chipAria(crop.name, count)}
              disabled={locked}
              onClick={() => dispatch({ type: 'select-seed', seed: index })}
            >
              <span className="tray-swatch" aria-hidden="true">
                <CropThumb crop={index} size={34} />
              </span>
              <span className="tray-row-name">{crop.name}</span>
              {isPlanting && <span className="tray-plant-tag">{copy.console.selectedTag}</span>}
              <span
                key={pulsing ? `pulse-${count}` : 'count'}
                className={`tray-count tray-count--row${pulsing ? ' is-pulsing' : ''}`}
              >
                {copy.pouch.count(count)}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
