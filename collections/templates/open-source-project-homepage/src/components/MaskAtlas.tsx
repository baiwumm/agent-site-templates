import { useState } from 'react'
import { maskFamilies, masks } from '../content'
import type { MaskFamily, MaskKey } from '../content'
import { prefersReducedMotionNow } from '../lib/useReducedMotion'
import { MaskGlyph } from './MaskGlyph'

type Props = {
  selectedKey: MaskKey
  onSelectMask: (key: MaskKey) => void
}

export function MaskAtlas({ selectedKey, onSelectMask }: Props) {
  const [familyFilter, setFamilyFilter] = useState<'All' | MaskFamily>('All')

  const filtered =
    familyFilter === 'All' ? masks : masks.filter((mask) => mask.family === familyFilter)

  function handlePick(key: MaskKey) {
    onSelectMask(key)
    const behavior: ScrollBehavior = prefersReducedMotionNow() ? 'auto' : 'smooth'
    try {
      document.getElementById('theater')?.scrollIntoView({ behavior })
    } catch {
      document.getElementById('theater')?.scrollIntoView()
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-cobalt">
            <span aria-hidden="true" className="h-2 w-2 rounded-xs bg-cobalt" />
            01 · MASK CATALOGUE
          </p>
          <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Fifteen shapes, one API.
          </h2>
          <p className="mt-3 text-base text-muted">
            Pick a tile to load it into the live theater above.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter masks by family">
          {maskFamilies.map((family) => {
            const active = familyFilter === family
            return (
              <button
                key={family}
                type="button"
                aria-pressed={active}
                onClick={() => setFamilyFilter(family)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                  active
                    ? 'border-cobalt bg-cobalt text-white'
                    : 'border-line bg-card text-muted hover:border-cobalt/50 hover:text-ink'
                }`}
              >
                {family === 'All' ? `All (${masks.length})` : family}
              </button>
            )
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {filtered.length} of {masks.length} masks
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {filtered.map((mask) => {
          const active = selectedKey === mask.key
          return (
            <button
              key={mask.key}
              type="button"
              aria-pressed={active}
              onClick={() => handlePick(mask.key)}
              className={`group flex flex-col items-start rounded-xl border p-3.5 text-left transition-all sm:p-4 ${
                active
                  ? 'border-cobalt bg-card ring-2 ring-cobalt/25'
                  : 'border-line bg-card hover:-translate-y-0.5 hover:border-cobalt/50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                    active
                      ? 'bg-cobalt text-white'
                      : 'bg-porcelain text-indigo-brand group-hover:bg-cobalt/10 group-hover:text-cobalt'
                  }`}
                >
                  <MaskGlyph maskKey={mask.key} className="h-7 w-7" />
                </span>
                <span className="font-mono text-[9px] tracking-wide text-muted uppercase">
                  {mask.family}
                </span>
              </div>

              <span className="mt-3 text-sm font-semibold text-ink">{mask.name}</span>
              <span className="mt-0.5 font-mono text-[10px] break-all text-muted">{mask.key}</span>

              <span
                className={`mt-2.5 flex min-h-4 items-center font-mono text-[10px] font-bold ${
                  active
                    ? 'text-cobalt'
                    : 'text-cobalt opacity-0 transition-opacity group-focus-visible:opacity-100 group-hover:opacity-100'
                }`}
              >
                Load in theater
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
