import { X } from 'lucide-react'
import { copy } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { Dialog } from './Dialog'
import { CoinsLine, SeedShopRows } from './SeedShop'
import { SeedPouch } from './SeedPouch'

export interface HelpDialogProps {
  onClose: () => void
  reducedMotion: boolean
}

export function HelpDialog({ onClose, reducedMotion }: HelpDialogProps) {
  const titleId = 'help-dialog-title'

  return (
    <Dialog labelledBy={titleId} onClose={onClose} reducedMotion={reducedMotion}>
      {(requestClose) => (
        <>
          <div className="dialog-head">
            <h2 id={titleId} className="dialog-title">
              {copy.help.title}
            </h2>
            <button type="button" className="icon-btn dialog-close" onClick={requestClose} aria-label={copy.common.close}>
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <ul className="help-steps">
            {copy.help.steps.map((step, index) => (
              <li key={step}>
                <span className="help-num" aria-hidden="true">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <p className="help-controls">{copy.help.controls}</p>
          <button type="button" className="btn btn--primary dialog-primary" data-autofocus onClick={requestClose}>
            {copy.help.close}
          </button>
        </>
      )}
    </Dialog>
  )
}

export interface ResetDialogProps {
  onClose: () => void
  onConfirm: () => void
  reducedMotion: boolean
}

export function ResetDialog({ onClose, onConfirm, reducedMotion }: ResetDialogProps) {
  const titleId = 'reset-dialog-title'

  return (
    <Dialog labelledBy={titleId} onClose={onClose} reducedMotion={reducedMotion}>
      {(requestClose) => (
        <>
          <div className="dialog-head">
            <h2 id={titleId} className="dialog-title">
              {copy.reset.title}
            </h2>
            <button type="button" className="icon-btn dialog-close" onClick={requestClose} aria-label={copy.common.close}>
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <p className="dialog-body">{copy.reset.body}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn--primary" data-autofocus onClick={requestClose}>
              {copy.reset.keep}
            </button>
            <button type="button" className="btn btn--danger" onClick={onConfirm}>
              {copy.reset.confirm}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}

export interface ShopSheetProps {
  state: GameState
  dispatch: (action: GameAction) => void
  pulseCropId: number | null
  onClose: () => void
  reducedMotion: boolean
}

export function ShopSheet({ state, dispatch, pulseCropId, onClose, reducedMotion }: ShopSheetProps) {
  const titleId = 'shop-sheet-title'

  return (
    <Dialog
      labelledBy={titleId}
      onClose={onClose}
      variant="sheet"
      exitMs={120}
      reducedMotion={reducedMotion}
      className="shop-sheet"
    >
      {(requestClose) => (
        <>
          <div className="sheet-head">
            <div className="sheet-head-text">
              <h2 id={titleId} className="dialog-title">
                {copy.sheet.title}
              </h2>
              <CoinsLine amount={state.coins} delta={state.delta} />
            </div>
            <button type="button" className="btn btn--ghost sheet-close" onClick={requestClose} data-autofocus>
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
              <span>{copy.sheet.close}</span>
            </button>
          </div>
          <div className="sheet-body">
            <SeedPouch state={state} dispatch={dispatch} pulseCropId={pulseCropId} embedded headingId="sheet-pouch-title" />
            <section className="sheet-shop" aria-labelledby="sheet-shop-title">
              <h3 id="sheet-shop-title" className="sheet-subtitle">
                {copy.shop.title}
              </h3>
              <p className="panel-sub">{copy.shop.subtitle}</p>
              <SeedShopRows state={state} dispatch={dispatch} idPrefix="sheet" />
            </section>
          </div>
        </>
      )}
    </Dialog>
  )
}
