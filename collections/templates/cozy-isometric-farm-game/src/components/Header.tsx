import { Check, CloudOff, HelpCircle, RotateCcw, Store } from 'lucide-react'
import { brandConfig, copy, formatCoins } from '../content'
import type { Delta, GameState } from '../game/engine'
import { saveIndicatorLabel } from '../game/useGame'

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" focusable="false" className="brand-mark-svg">
      <rect x="1" y="1" width="42" height="42" rx="11" fill="#2C6E66" />
      <rect x="1" y="1" width="42" height="42" rx="11" fill="none" stroke="#8CC3B8" strokeOpacity="0.4" strokeWidth="1" />
      {/* Stepped city roofline */}
      <path d="M6 33h6v-7h5v7h10v-10h6v10h5" fill="none" stroke="#E8B98E" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M5 33.5h34" stroke="#C4603E" strokeWidth="2.4" strokeLinecap="round" />
      {/* Stylised tea leaf rising over the roof */}
      <path d="M15 29 C12 18 18 9 31 7 C33 19 27 27 15 29 Z" fill="#F7F8F4" />
      <path d="M15 28 C19 21 23 16 29 10" stroke="#2C6E66" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M20 21 L19 16 M23 18 L27 18" stroke="#2C6E66" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
    </svg>
  )
}

export function TokenBadge({
  coins,
  delta,
  compact = false,
  className = '',
}: {
  coins: number
  delta?: Delta | null
  compact?: boolean
  className?: string
}) {
  return (
    <span className={`token-badge${compact ? ' token-badge--compact' : ''}${className ? ` ${className}` : ''}`} aria-label={formatCoins(coins)}>
      <span className="token-disc" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 20 20" focusable="false">
          <circle cx="10" cy="10" r="9" fill="#E0A84B" stroke="#B77E27" strokeWidth="1.4" />
          <path d="M6 12.5 C5.8 8.2 8.8 5.6 14 5.8 C14 11 11 13.4 6 12.5 Z" fill="#FFF6DC" />
          <path d="M6.8 12 L12.6 7" stroke="#C58B2E" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </span>
      <span className="token-count">{coins}</span>
      <span className="token-unit">{brandConfig.currency}</span>
      {delta && (
        <span key={delta.id} className={`delta delta--${delta.tone}`} aria-hidden="true">
          {delta.text}
        </span>
      )}
    </span>
  )
}

export function SaveStatus({ saving, saveOk }: { saving: boolean; saveOk: boolean }) {
  const label = saveIndicatorLabel(saving, saveOk)
  return (
    <span className={`save-status${!saveOk ? ' is-warn' : ''}`} title={label}>
      {saveOk ? <Check size={13} strokeWidth={2.8} aria-hidden="true" /> : <CloudOff size={13} strokeWidth={2.4} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  )
}

export interface HeaderProps {
  state: GameState
  saving: boolean
  saveOk: boolean
  onOpenHelp: () => void
  onOpenReset: () => void
  onOpenShop: () => void
}

/** Compact top header bar shown on tablet and mobile viewports (<1100px). */
export function Header({ state, onOpenHelp, onOpenReset, onOpenShop }: HeaderProps) {
  return (
    <header className="mobile-header">
      <div className="brand">
        <BrandMark size={36} />
        <div className="brand-text">
          <h1 className="brand-name">{brandConfig.brand}</h1>
          <p className="brand-sub">{brandConfig.rooftopName}</p>
        </div>
      </div>

      <div className="mobile-header-right">
        <TokenBadge coins={state.coins} delta={state.delta} compact />
        <div className="mobile-header-actions">
          <button type="button" className="icon-btn mobile-market-btn" onClick={onOpenShop} aria-label={copy.header.market} title={copy.header.market}>
            <Store size={18} strokeWidth={2.1} aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn" onClick={onOpenHelp} aria-label={copy.header.help} title={copy.header.help}>
            <HelpCircle size={18} strokeWidth={2.1} aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn" onClick={onOpenReset} aria-label={copy.header.newGame} title={copy.header.newGame}>
            <RotateCcw size={17} strokeWidth={2.1} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
