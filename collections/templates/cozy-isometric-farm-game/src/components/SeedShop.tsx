import { Coins } from 'lucide-react'
import { copy, crops, formatCoins } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { CropThumb } from './CropArt'

export interface SeedShopRowsProps {
  state: GameState
  dispatch: (action: GameAction) => void
  idPrefix?: string
}

export function SeedShopRows({ state, dispatch, idPrefix = 'rail' }: SeedShopRowsProps) {
  const locked = state.dayEnding
  const anyUnaffordable = crops.some((crop) => state.coins < crop.seedCost)
  const noteId = `${idPrefix}-shop-poor-note`

  return (
    <>
      <div className="shop-list">
        {crops.map((crop, index) => {
          const price = formatCoins(crop.seedCost)
          const value = formatCoins(crop.sellValue)
          const poor = state.coins < crop.seedCost
          return (
            <div key={crop.id} className={`shop-row${poor ? ' is-poor' : ''}`}>
              <span className="shop-thumb" aria-hidden="true">
                <CropThumb crop={index} size={38} />
              </span>
              <div className="shop-info">
                <span className="shop-name">{crop.name}</span>
                <span className="shop-meta">{copy.shop.grow(crop.growDays)}</span>
                <span className="shop-meta">{copy.shop.sell(value)}</span>
              </div>
              <div className="shop-buy">
                <span className="shop-price">{price}</span>
                <button
                  type="button"
                  className="btn btn--buy"
                  disabled={locked || poor}
                  aria-label={copy.shop.buyAria(crop.name, price)}
                  aria-describedby={poor ? noteId : undefined}
                  onClick={() => dispatch({ type: 'buy-seed', crop: index })}
                >
                  {copy.shop.buy}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      {anyUnaffordable && (
        <p className="shop-note" id={noteId} role="status">
          {copy.shop.poorNote}
        </p>
      )}
    </>
  )
}

export interface SeedShopCardProps {
  state: GameState
  dispatch: (action: GameAction) => void
}

export function SeedShopCard({ state, dispatch }: SeedShopCardProps) {
  return (
    <section className="panel shop-card" aria-labelledby="shop-title">
      <h2 id="shop-title" className="panel-title">
        {copy.shop.title}
      </h2>
      <p className="panel-sub">{copy.shop.subtitle}</p>
      <SeedShopRows state={state} dispatch={dispatch} idPrefix="rail" />
    </section>
  )
}

export function CoinsLine({ amount, delta }: { amount: number; delta?: { id: number; text: string; tone: 'spend' | 'earn' } | null }) {
  return (
    <span className="sheet-balance">
      <Coins size={14} strokeWidth={2.4} aria-hidden="true" />
      <span>{copy.sheet.balanceLabel(formatCoins(amount))}</span>
      {delta && (
        <span key={delta.id} className={`delta delta--inline delta--${delta.tone}`} aria-hidden="true">
          {delta.text}
        </span>
      )}
    </span>
  )
}
