import { useEffect, useRef, useState } from 'react'
import { Moon, Play, Sun } from 'lucide-react'
import { masks, quickMaskKeys } from '../content'
import type { MaskDefinition, MaskKey } from '../content'
import { usePrefersReducedMotion } from '../lib/useReducedMotion'

type Theme = 'light' | 'dark'

type Props = {
  selectedKey: MaskKey
  onSelectMask: (key: MaskKey) => void
}

type AnimState = {
  runId: number
  nextTheme: Theme
  mask: MaskDefinition
}

const QUICK_MASKS: MaskDefinition[] = quickMaskKeys.map(
  (key) => masks.find((item) => item.key === key) as MaskDefinition,
)

const BAR_HEIGHTS = ['46%', '68%', '52%', '84%', '62%', '94%', '76%']

export function MaskTheater({ selectedKey, onSelectMask }: Props) {
  const reducedMotion = usePrefersReducedMotion()

  const selected = masks.find((item) => item.key === selectedKey) ?? masks[0]

  const [mockTheme, setMockTheme] = useState<Theme>('light')
  const [anim, setAnim] = useState<AnimState | null>(null)

  const mockThemeRef = useRef<Theme>('light')
  const animRef = useRef<AnimState | null>(null)
  const runCounter = useRef(0)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current)
  }, [])

  function commit(runId: number, theme: Theme) {
    if (animRef.current?.runId !== runId) return
    window.clearTimeout(timerRef.current)
    animRef.current = null
    setAnim(null)
    mockThemeRef.current = theme
    setMockTheme(theme)
  }

  function runTransition() {
    const currentVisual = animRef.current ? animRef.current.nextTheme : mockThemeRef.current
    const nextTheme: Theme = currentVisual === 'dark' ? 'light' : 'dark'
    window.clearTimeout(timerRef.current)

    if (reducedMotion) {
      animRef.current = null
      setAnim(null)
      mockThemeRef.current = nextTheme
      setMockTheme(nextTheme)
      return
    }

    const runId = ++runCounter.current
    mockThemeRef.current = currentVisual
    setMockTheme(currentVisual)

    const nextAnim: AnimState = { runId, nextTheme, mask: selected }
    animRef.current = nextAnim
    setAnim(nextAnim)

    timerRef.current = window.setTimeout(
      () => commit(runId, nextTheme),
      nextAnim.mask.durationMs + 25,
    )
  }

  function renderMockUI(theme: Theme, interactive: boolean) {
    const dark = theme === 'dark'
    const palette = dark
      ? {
          shell: 'bg-[#161B2E] text-mist',
          sidebar: 'bg-[#111627] border-[#283254]',
          border: 'border-[#283254]',
          panel: 'bg-[#1C2340]',
          heading: 'text-mist',
          muted: 'text-mist-muted',
          skelStrong: 'bg-[#53649A]',
          skel: 'bg-[#2E3A63]',
          track: 'bg-[#283254]',
          barAlt: 'bg-cobalt/40',
          pill: 'border-cobalt/50 bg-cobalt/20 text-cyan-bright',
        }
      : {
          shell: 'bg-white text-ink',
          sidebar: 'bg-porcelain border-line',
          border: 'border-line',
          panel: 'bg-white',
          heading: 'text-ink',
          muted: 'text-muted',
          skelStrong: 'bg-[#B9C4DF]',
          skel: 'bg-line',
          track: 'bg-line',
          barAlt: 'bg-cobalt/25',
          pill: 'border-line bg-white text-ink',
        }

    return (
      <div className={`flex h-full w-full overflow-hidden select-none ${palette.shell}`}>
        <div className={`flex w-12 shrink-0 flex-col justify-between border-r p-2.5 sm:w-24 sm:p-3.5 ${palette.sidebar}`}>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-5 shrink-0 rounded-md bg-cobalt" />
              <span className={`hidden h-1.5 w-11 rounded-full sm:block ${palette.skelStrong}`} />
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              <span className="h-1.5 w-full rounded-full bg-cobalt" />
              <span className={`h-1.5 w-4/5 rounded-full ${palette.skel}`} />
              <span className={`h-1.5 w-3/5 rounded-full ${palette.skel}`} />
              <span className={`h-1.5 w-4/5 rounded-full ${palette.skel}`} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-teal-accent" />
            <span className={`hidden h-1.5 w-10 rounded-full sm:block ${palette.skel}`} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className={`text-xs font-bold tracking-tight sm:text-sm ${palette.heading}`}>
                Theme rollout
              </div>
              <div className={`mt-1.5 h-1.5 w-28 rounded-full sm:w-40 ${palette.skel}`} />
              <div className={`mt-1 h-1.5 w-20 rounded-full sm:w-28 ${palette.skel}`} />
            </div>

            <button
              type="button"
              disabled={!interactive}
              tabIndex={interactive ? 0 : -1}
              aria-label="Toggle mock card theme"
              onClick={interactive ? runTransition : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-1.5 py-1 ${palette.pill}`}
            >
              {dark ? (
                <Moon size={11} aria-hidden="true" className="text-cyan-bright" />
              ) : (
                <Sun size={11} aria-hidden="true" className="text-cobalt" />
              )}
              <span className="h-3.5 w-6 rounded-full bg-cobalt p-0.5">
                <span
                  className="block h-2.5 w-2.5 rounded-full bg-white"
                  style={{ transform: dark ? 'translateX(10px)' : 'translateX(0px)' }}
                />
              </span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
            <div className={`rounded-lg border p-2 sm:p-2.5 ${palette.border} ${palette.panel}`}>
              <div className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}>
                Masks
              </div>
              <div className={`font-mono text-sm font-bold sm:text-base ${palette.heading}`}>15</div>
              <div className={`mt-1 h-1 rounded-full ${palette.track}`}>
                <div className="h-full w-3/4 rounded-full bg-cobalt" />
              </div>
            </div>
            <div className={`rounded-lg border p-2 sm:p-2.5 ${palette.border} ${palette.panel}`}>
              <div className={`font-mono text-[9px] uppercase tracking-wider ${palette.muted}`}>
                Adapters
              </div>
              <div className={`font-mono text-sm font-bold sm:text-base ${palette.heading}`}>5</div>
              <div className={`mt-1 h-1 rounded-full ${palette.track}`}>
                <div className="h-full w-4/5 rounded-full bg-cyan-signal" />
              </div>
            </div>
          </div>

          <div className={`mt-2.5 flex flex-1 flex-col justify-center rounded-lg border p-2 sm:p-2.5 ${palette.border} ${palette.panel}`}>
            <div className={`font-mono text-[9px] ${palette.muted}`}>Frame budget</div>
            <div className="mt-1.5 flex h-9 items-end gap-1.5 sm:h-11 sm:gap-2">
              {BAR_HEIGHTS.map((height, index) => (
                <span
                  key={index}
                  className={`flex-1 rounded-t-sm ${index % 2 === 0 ? 'bg-cobalt' : palette.barAlt}`}
                  style={{ height }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  function renderOverlay() {
    if (!anim) return null
    const { mask, nextTheme, runId } = anim

    if (mask.slices) {
      const { cols, rows, axis, itemMs, delayMs } = mask.slices
      const cells = []
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const delay = axis === 'x' ? r * delayMs : axis === 'y' ? c * delayMs : (c + r) * delayMs
          cells.push(
            <div
              key={`${r}-${c}`}
              className={`slice-reveal slice-reveal-${axis} absolute overflow-hidden`}
              style={{
                left: `${(c / cols) * 100}%`,
                top: `${(r / rows) * 100}%`,
                width: `${100 / cols}%`,
                height: `${100 / rows}%`,
                animationDuration: `${itemMs}ms`,
                animationDelay: `${delay}ms`,
              }}
            >
              <div
                className="absolute"
                style={{
                  left: `${-c * 100}%`,
                  top: `${-r * 100}%`,
                  width: `${cols * 100}%`,
                  height: `${rows * 100}%`,
                }}
              >
                {renderMockUI(nextTheme, false)}
              </div>
            </div>,
          )
        }
      }
      return (
        <div key={runId} className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
          {cells}
        </div>
      )
    }

    return (
      <div
        key={runId}
        className={`mask-fx mask-fx-${mask.fx} pointer-events-none absolute inset-0 z-10 overflow-hidden`}
        aria-hidden="true"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) commit(runId, nextTheme)
        }}
      >
        {renderMockUI(nextTheme, false)}
        {mask.key === 'RIPPLE' ? (
          <div className="mask-ripple-ring absolute top-1/2 left-1/2 h-36 w-36 rounded-full border-2 border-cyan-bright/70" />
        ) : null}
      </div>
    )
  }

  return (
    <div className="console-surface overflow-hidden rounded-2xl border border-console-line bg-console text-mist shadow-[0_28px_64px_-36px_#161B2E59]">
      <div className="flex items-center justify-between gap-3 border-b border-console-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3D4870]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#4E5C92]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#6575B8]" />
          </div>
          <span className="truncate font-mono text-[11px] text-mist-muted sm:text-xs">
            live mask preview · sandboxed card
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-console-line bg-white/5 px-2.5 py-1 font-mono text-xs text-mist">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${mockTheme === 'dark' ? 'bg-cyan-bright' : 'bg-cobalt'}`}
          />
          <span aria-live="polite">{mockTheme === 'dark' ? 'Dark' : 'Light'}</span>
        </span>
      </div>

      <div className="bg-console-deep p-3 sm:p-4">
        <div
          className="relative h-56 w-full overflow-hidden rounded-xl border border-console-line sm:h-64"
          data-theme={mockTheme}
          data-mask={selected.key}
        >
          {renderMockUI(mockTheme, true)}
          {renderOverlay()}
        </div>
      </div>

      <div className="space-y-3 border-t border-console-line px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Quick mask selection">
            {QUICK_MASKS.map((mask) => {
              const active = mask.key === selected.key
              return (
                <button
                  key={mask.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectMask(mask.key)}
                  className={`rounded-full px-2.5 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'bg-cobalt text-white ring-2 ring-cobalt/35'
                      : 'border border-console-line bg-white/5 text-mist-muted hover:border-cobalt/60 hover:text-mist'
                  }`}
                >
                  {mask.name}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            aria-label="Run selected mask transition"
            onClick={runTransition}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cobalt px-3 py-1.5 font-mono text-xs font-bold text-white transition-colors hover:bg-cobalt-deep"
          >
            <Play size={12} aria-hidden="true" className="fill-current" />
            Run transition
          </button>
        </div>

        <p className="text-xs text-mist-muted">
          <span className="font-semibold text-mist">{selected.name}</span> · {selected.family} —{' '}
          {selected.blurb}
        </p>
      </div>

      <div className="overflow-x-auto border-t border-console-line bg-console-deep px-4 py-2.5 font-mono text-[11px] leading-relaxed text-mist-muted sm:text-xs sm:whitespace-nowrap">
        <p>
          <span className="text-cyan-bright">ThemeAnimationType</span>
          {`.${selected.key} · 750 ms · reverse: 'auto'`}
        </p>
      </div>
    </div>
  )
}
