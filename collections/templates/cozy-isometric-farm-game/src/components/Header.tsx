import { Check, HelpCircle, RotateCcw, Sprout, Sun } from 'lucide-react'
import { brandConfig, copy, type PhaseId } from '../content'
import type { GameState } from '../game/engine'
import { saveIndicatorLabel } from '../game/useGame'

export interface HeaderProps {
  state: GameState
  saving: boolean
  saveOk: boolean
  onOpenHelp: () => void
  onOpenReset: () => void
}

export function Header({ state, saving, saveOk, onOpenHelp, onOpenReset }: HeaderProps) {
  const phaseLabel = copy.header.phases[state.phase as PhaseId] ?? copy.header.phases.morning
  const savedLabel = saveIndicatorLabel(saving, saveOk)
  const delta = state.delta

  return (
    <header className="app-header rise rise--1">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Sprout size={19} strokeWidth={2.4} />
        </span>
        <div className="brand-text">
          <h1 className="brand-name">{brandConfig.brand}</h1>
          <p className="brand-sub">{brandConfig.farmName}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="status-pills">
          <span className="pill pill--day">
            <span className="pill-strong">{copy.header.dayShort(state.day)}</span>
            <span className="pill-sep" aria-hidden="true">
              {' · '}
            </span>
            <span className="pill-phase">{phaseLabel}</span>
          </span>

          <span className="pill pill--coins">
            <span className="coin-main">
              <span className="coin-symbol" aria-hidden="true">
                <Sun size={13} strokeWidth={2.6} />
              </span>
              <span className="coin-value">{state.coins}</span>
            </span>
            <span className="coin-unit">{brandConfig.currency}</span>
            {delta && (
              <span key={delta.id} className={`delta delta--${delta.tone}`} aria-hidden="true">
                {delta.text}
              </span>
            )}
          </span>

          <span className="pill pill--saved" title={savedLabel}>
            <Check size={14} strokeWidth={2.8} aria-hidden="true" />
            <span>{savedLabel}</span>
          </span>
        </div>

        <div className="header-actions">
          <button type="button" className="btn btn--ghost header-btn" onClick={onOpenHelp} aria-label={copy.header.help}>
            <HelpCircle size={18} strokeWidth={2.2} aria-hidden="true" />
            <span className="header-btn-label">{copy.header.help}</span>
          </button>
          <button type="button" className="btn btn--ghost header-btn" onClick={onOpenReset} aria-label={copy.header.newGame}>
            <RotateCcw size={17} strokeWidth={2.2} aria-hidden="true" />
            <span className="header-btn-label">{copy.header.newGame}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
