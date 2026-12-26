import { copy, crops, formatCoins } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { CropThumb } from './CropArt'

/** Vertical cultivar cards used inside the Tea market modal sheet. */
export function MarketList({
  state,
  dispatch,
  idPrefix = 'sheet',
}: {
  state: GameState
  dispatch: (action: GameAction) => void
  idPrefix?: string
}) {
  const locked = state.dayEnding
  const anyUnaffordable = crops.some((crop) => state.coins < crop.seedCost)
  const noteId = `${idPrefix}-market-poor-note`

  return (
    <>
      <div className="market-list">
        {crops.map((crop, index) => {
          const price = formatCoins(crop.seedCost)
          const value = formatCoins(crop.sellValue)
          const poor = state.coins < crop.seedCost
          return (
            <div key={crop.id} className={`market-list-card${poor ? ' is-poor' : ''}`}>
              <span className="market-list-thumb" aria-hidden="true">
                <CropThumb crop={index} size={46} />
              </span>
              <div className="market-list-info">
                <span className="market-list-name">{crop.name}</span>
                <span className="market-list-meta">
                  <span className="mono">{copy.shop.grow(crop.growDays)}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{copy.shop.sell(value)}</span>
                </span>
              </div>
              <div className="market-list-buy">
                <span className="market-price mono">{price}</span>
                <span className="buy-wrap" title={poor ? copy.reasons.buyPoor : copy.shop.buyAria(crop.name, price)}>
                  <button
                    type="button"
                    className="btn btn--buy"
                    disabled={locked || poor}
                    aria-label={copy.shop.buyAria(crop.name, price)}
                    aria-describedby={poor ? noteId : undefined}
                    onClick={() => dispatch({ type: 'buy-seed', crop: index })}
                  >
                    {copy.shop.buyFull}
                  </button>
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <p className="market-poor-note" id={noteId} role={anyUnaffordable ? 'status' : undefined}>
        {anyUnaffordable ? copy.shop.poorNote : copy.shop.dockNote}
      </p>
    </>
  )
}

/** Horizontal Tea market dock strip shown directly on desktop (>=1100px). */
export function SeedShopCard({ state, dispatch }: { state: GameState; dispatch: (action: GameAction) => void }) {
  const locked = state.dayEnding
  const anyUnaffordable = crops.some((crop) => state.coins < crop.seedCost)
  const noteId = 'market-dock-poor-note'

  return (
    <section className="market-dock" aria-labelledby="market-dock-title">
      <div className="market-dock-lead">
        <h2 id="market-dock-title" className="market-dock-title">
          {copy.shop.dockKicker}
        </h2>
        <p className="market-dock-note">{copy.shop.dockNote}</p>
        <p id={noteId} className="sr-only">
          {copy.shop.poorNote}
        </p>
      </div>

      <div className="market-cards">
        {crops.map((crop, index) => {
          const price = formatCoins(crop.seedCost)
          const poor = state.coins < crop.seedCost
          return (
            <div key={crop.id} className={`market-card${poor ? ' is-poor' : ''}`}>
              <span className="market-card-thumb" aria-hidden="true">
                <CropThumb crop={index} size={38} />
              </span>
              <div className="market-card-info">
                <span className="market-card-name">{crop.name}</span>
                <span className="market-card-meta mono">
                  {copy.shop.growShort(crop.growDays)} · {copy.shop.sellShort(String(crop.sellValue))}
                </span>
              </div>
              <div className="market-card-buy">
                <span className="market-price mono" title={price}>
                  {price}
                </span>
                <span className="buy-wrap" title={poor ? copy.reasons.buyPoor : copy.shop.buyAria(crop.name, price)}>
                  <button
                    type="button"
                    className="btn btn--buy-plus"
                    disabled={locked || poor}
                    aria-label={copy.shop.buyAria(crop.name, price)}
                    aria-describedby={poor || anyUnaffordable ? noteId : undefined}
                    onClick={() => dispatch({ type: 'buy-seed', crop: index })}
                  >
                    {copy.shop.buy}
                  </button>
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function CoinsLine({
  amount,
  delta,
}: {
  amount: number
  delta?: { id: number; text: string; tone: 'spend' | 'earn' } | null
}) {
  return (
    <span className="sheet-balance mono">
      <span>{copy.sheet.balanceLabel(formatCoins(amount))}</span>
      {delta && (
        <span key={delta.id} className={`delta delta--inline delta--${delta.tone}`} aria-hidden="true">
          {delta.text}
        </span>
      )}
    </span>
  )
}
