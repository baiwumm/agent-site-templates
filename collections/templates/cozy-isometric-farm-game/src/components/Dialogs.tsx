import { X } from 'lucide-react'
import { brandConfig, copy } from '../content'
import type { GameAction, GameState } from '../game/engine'
import { Dialog } from './Dialog'
import { CoinsLine, MarketList } from './SeedShop'
import { CuttingTray } from './SeedPouch'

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
            <div>
              <p className="dialog-kicker">{brandConfig.brand}</p>
              <h2 id={titleId} className="dialog-title">
                {copy.help.title}
              </h2>
            </div>
            <button type="button" className="icon-btn dialog-close" onClick={requestClose} aria-label={copy.common.close}>
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <ol className="help-steps">
            {copy.help.steps.map((step, index) => (
              <li key={step}>
                <span className="help-num mono" aria-hidden="true">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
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
            <div>
              <p className="dialog-kicker">{brandConfig.rooftopName}</p>
              <h2 id={titleId} className="dialog-title">
                {copy.reset.title}
              </h2>
            </div>
            <button type="button" className="icon-btn dialog-close" onClick={requestClose} aria-label={copy.common.close}>
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <p className="dialog-body">{copy.reset.body}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn--ghost" data-autofocus onClick={requestClose}>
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
      exitMs={140}
      reducedMotion={reducedMotion}
      className="shop-sheet"
    >
      {(requestClose) => (
        <>
          <div className="sheet-head">
            <div className="sheet-head-text">
              <p className="dialog-kicker">{copy.sheet.kicker}</p>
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
            <section className="sheet-market" aria-label={copy.shop.title}>
              <MarketList state={state} dispatch={dispatch} idPrefix="sheet" />
            </section>
            <CuttingTray state={state} dispatch={dispatch} pulseCropId={pulseCropId} variant="sheet" headingId="sheet-tray-title" />
          </div>
        </>
      )}
    </Dialog>
  )
}
