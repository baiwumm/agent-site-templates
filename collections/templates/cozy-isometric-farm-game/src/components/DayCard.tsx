import { useId } from 'react'
import { Sunset } from 'lucide-react'
import { copy } from '../content'
import type { GameState } from '../game/engine'

export interface DayCardProps {
  state: GameState
  onEndDay: () => void
  variant: 'sidebar' | 'strip'
}

function PhasePill({ phase }: { phase: GameState['phase'] }) {
  return (
    <span className={`phase-pill phase-pill--${phase}`}>
      <span className="phase-dot" aria-hidden="true" />
      <span>{copy.header.phases[phase]}</span>
    </span>
  )
}

export function DayCard({ state, onEndDay, variant }: DayCardProps) {
  const id = useId()
  const locked = state.dayEnding

  if (variant === 'strip') {
    return (
      <section className="almanac-strip" aria-label={copy.dayCard.title}>
        <div className="almanac-strip-info">
          <span className="almanac-strip-day">{copy.header.dayMono(state.day)}</span>
          <PhasePill phase={state.phase} />
          <span className="almanac-strip-mood">{copy.header.phaseMoods[state.phase]}</span>
        </div>
        <button
          type="button"
          className="btn btn--end-day almanac-strip-btn"
          onClick={onEndDay}
          disabled={locked}
          aria-busy={locked || undefined}
        >
          <Sunset size={16} strokeWidth={2.1} aria-hidden="true" />
          <span>{locked ? copy.dayCard.endDayBusy : <><span className="lbl-long">{copy.dayCard.endDay}</span><span className="lbl-short">{copy.dayCard.endDayShort}</span></>}</span>
        </button>
      </section>
    )
  }

  return (
    <section className="almanac almanac--sidebar" aria-labelledby={id}>
      <div className="section-head">
        <h2 id={id} className="section-kicker">
          {copy.dayCard.kicker}
        </h2>
        <span className="section-meta">{copy.console.gridBadge}</span>
      </div>

      <div className="almanac-day-row">
        <p className="almanac-day">{copy.header.dayMono(state.day)}</p>
        <PhasePill phase={state.phase} />
      </div>

      <p className="almanac-mood">{copy.header.phaseMoods[state.phase]}</p>

      <button
        type="button"
        className="btn btn--end-day almanac-end-btn"
        onClick={onEndDay}
        disabled={locked}
        aria-busy={locked || undefined}
      >
        <Sunset size={17} strokeWidth={2.1} aria-hidden="true" />
        <span>{locked ? copy.dayCard.endDayBusy : copy.dayCard.endDay}</span>
      </button>
      <p className="almanac-note">{copy.dayCard.endDayNote}</p>
    </section>
  )
}
