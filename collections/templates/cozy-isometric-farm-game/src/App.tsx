import { useState } from 'react'
import { HelpCircle, RotateCcw, Store, Sunset } from 'lucide-react'
import { brandConfig, copy } from './content'
import { useGame } from './game/useGame'
import { DayCard } from './components/DayCard'
import { HelpDialog, ResetDialog, ShopSheet } from './components/Dialogs'
import { FarmBoard } from './components/FarmBoard'
import { Footer } from './components/Footer'
import { BrandMark, Header, SaveStatus, TokenBadge } from './components/Header'
import { CuttingTray } from './components/SeedPouch'
import { SeedShopCard } from './components/SeedShop'
import { Toast } from './components/Toast'
import { InspectorPill, ToolGrid, Toolbelt } from './components/Toolbelt'

type DialogKind = 'help' | 'reset' | 'shop' | null

export default function App() {
  const { state, dispatch, endDay, resetGame, saving, saveOk, reducedMotion } = useGame()
  const [dialog, setDialog] = useState<DialogKind>(null)
  const pulseCropId = state.delta && state.delta.tone === 'spend' ? state.delta.crop : null

  return (
    <div className="app">
      <Header
        state={state}
        saving={saving}
        saveOk={saveOk}
        onOpenHelp={() => setDialog('help')}
        onOpenReset={() => setDialog('reset')}
        onOpenShop={() => setDialog('shop')}
      />

      {/* Desktop dark architectural command sidebar (>=1100px) */}
      <aside className="command-sidebar" aria-label={copy.console.mastheadKicker}>
        <div className="masthead">
          <div className="masthead-brand-row">
            <BrandMark size={46} />
            <div className="masthead-text">
              <p className="masthead-wordmark">{brandConfig.brand}</p>
              <p className="masthead-kicker mono">{copy.console.mastheadKicker}</p>
            </div>
          </div>
          <p className="masthead-roof">{brandConfig.rooftopName}</p>
        </div>

        <DayCard state={state} onEndDay={endDay} variant="sidebar" />
        <Toolbelt state={state} dispatch={dispatch} variant="sidebar" />
        <CuttingTray state={state} dispatch={dispatch} pulseCropId={pulseCropId} variant="sidebar" />

        <div className="sidebar-foot">
          <span className="mono">{copy.console.gridLabel}</span>
          <span>{copy.footer.saved}</span>
        </div>
      </aside>

      {/* Main sky stage */}
      <main className="stage">
        {/* Floating top HUD strip on desktop */}
        <div className="stage-hud rise rise--1">
          <InspectorPill state={state} className="inspector-pill--hud" />
          <div className="hud-right">
            <TokenBadge coins={state.coins} delta={state.delta} />
            <SaveStatus saving={saving} saveOk={saveOk} />
            <div className="hud-actions">
              <button type="button" className="btn btn--market" aria-haspopup="dialog" onClick={() => setDialog('shop')}>
                <Store size={16} strokeWidth={2.1} aria-hidden="true" />
                <span>{copy.header.market}</span>
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setDialog('help')}>
                <HelpCircle size={16} strokeWidth={2.1} aria-hidden="true" />
                <span>{copy.header.help}</span>
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setDialog('reset')}>
                <RotateCcw size={15} strokeWidth={2.1} aria-hidden="true" />
                <span>{copy.header.newGame}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Collapsed almanac + tool strip for tablet (<1100px) */}
        <div className="stage-strip rise rise--1">
          <DayCard state={state} onEndDay={endDay} variant="strip" />
          <Toolbelt state={state} dispatch={dispatch} variant="strip" />
        </div>

        <div className="board-wrap rise rise--2">
          <FarmBoard state={state} dispatch={dispatch} />
        </div>

        <InspectorPill state={state} className="inspector-pill--mobile" />

        <SeedShopCard state={state} dispatch={dispatch} />
        <Footer />
      </main>

      {/* Fixed bottom control dock for tablet and mobile (<1100px) */}
      <div className="mobile-dock" role="region" aria-label={copy.console.dockLabel}>
        <div className="dock-tools-row">
          <ToolGrid state={state} dispatch={dispatch} className="tool-grid--dock" />
        </div>
        <div className="dock-bottom-row">
          <CuttingTray state={state} dispatch={dispatch} pulseCropId={pulseCropId} variant="chips" />
          <div className="dock-actions">
            <button type="button" className="btn dock-btn dock-market-btn" aria-haspopup="dialog" onClick={() => setDialog('shop')}>
              <Store size={15} strokeWidth={2.1} aria-hidden="true" />
              <span>{copy.shop.marketShort}</span>
            </button>
            <button
              type="button"
              className="btn dock-btn dock-end-btn"
              onClick={endDay}
              disabled={state.dayEnding}
              aria-busy={state.dayEnding || undefined}
              aria-label={state.dayEnding ? copy.dayCard.endDayBusy : copy.dayCard.endDay}
            >
              <Sunset size={15} strokeWidth={2.1} aria-hidden="true" />
              <span>{state.dayEnding ? copy.dayCard.endDayDockBusy : copy.dayCard.endDayDock}</span>
            </button>
          </div>
        </div>
      </div>

      <Toast notice={state.notice} />

      {dialog === 'help' && <HelpDialog onClose={() => setDialog(null)} reducedMotion={reducedMotion} />}
      {dialog === 'reset' && (
        <ResetDialog
          onClose={() => setDialog(null)}
          onConfirm={() => {
            resetGame()
            setDialog(null)
          }}
          reducedMotion={reducedMotion}
        />
      )}
      {dialog === 'shop' && (
        <ShopSheet
          state={state}
          dispatch={dispatch}
          pulseCropId={pulseCropId}
          onClose={() => setDialog(null)}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  )
}
