import { useState } from 'react'
import { ShoppingBasket } from 'lucide-react'
import { copy } from './content'
import { useGame } from './game/useGame'
import { DayCard } from './components/DayCard'
import { HelpDialog, ResetDialog, ShopSheet } from './components/Dialogs'
import { FarmBoard } from './components/FarmBoard'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { SeedPouch } from './components/SeedPouch'
import { SeedShopCard } from './components/SeedShop'
import { Toast } from './components/Toast'
import { Toolbelt } from './components/Toolbelt'

type DialogKind = 'help' | 'reset' | 'shop' | null

export default function App() {
  const { state, dispatch, endDay, resetGame, saving, saveOk, reducedMotion } = useGame()
  const [dialog, setDialog] = useState<DialogKind>(null)

  const totalStock = state.inventory.reduce((sum, amount) => sum + amount, 0)
  const pulseCropId = state.delta && state.delta.tone === 'spend' ? state.delta.crop : null

  return (
    <div className="app">
      <Header
        state={state}
        saving={saving}
        saveOk={saveOk}
        onOpenHelp={() => setDialog('help')}
        onOpenReset={() => setDialog('reset')}
      />

      <main className="layout">
        <div className="area-board rise rise--2">
          <FarmBoard state={state} dispatch={dispatch} />
        </div>

        <div className="area-tools rise rise--3">
          <Toolbelt state={state} dispatch={dispatch} />
        </div>

        <div className="area-left rise rise--3">
          <DayCard state={state} onEndDay={endDay} />
        </div>

        <div className="area-right rise rise--3">
          <SeedPouch state={state} dispatch={dispatch} pulseCropId={pulseCropId} />

          <div className="shop-rail">
            <SeedShopCard state={state} dispatch={dispatch} />
          </div>

          <button
            type="button"
            className="btn btn--shop-open"
            aria-haspopup="dialog"
            onClick={() => setDialog('shop')}
          >
            <ShoppingBasket size={20} strokeWidth={2.2} aria-hidden="true" />
            <span className="shop-open-label">{copy.shop.stockLabel}</span>
            <span className="shop-open-count">{copy.shop.stockCount(totalStock)}</span>
          </button>
        </div>
      </main>

      <Footer />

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
