import { useState } from 'react'
import { Sunset } from 'lucide-react'
import { copy, palette } from '../content'
import type { GameState } from '../game/engine'

function SunriseArt() {
  return (
    <svg className="sunrise-art" width="58" height="46" viewBox="0 0 58 46" aria-hidden="true" focusable="false">
      <circle cx="29" cy="28" r="21" fill={palette.sunbeam} opacity="0.24" />
      <path d="M15 29 A14 14 0 0 1 43 29 Z" fill={palette.sunbeam} />
      <path d="M19 29 A10 10 0 0 1 39 29 Z" fill="#F8DE9A" opacity="0.85" />
      <g stroke={palette.apricot} strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d="M29 5 L29 9.5" />
        <path d="M12 12 L15.5 15.5" />
        <path d="M46 12 L42.5 15.5" />
        <path d="M5 26 L9.5 26" />
        <path d="M53 26 L48.5 26" />
      </g>
      <path d="M4 32 C14 27 22 27 29 30 C36 26 45 27 54 32" fill="none" stroke={palette.pine} strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
      <path d="M10 38 C20 35 37 35 48 38" fill="none" stroke={palette.moss} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  )
}

export interface DayCardProps {
  state: GameState
  onEndDay: () => void
}

export function DayCard({ state, onEndDay }: DayCardProps) {
  const [guideOpen, setGuideOpen] = useState(false)
  const locked = state.dayEnding

  return (
    <>
      <section className="panel day-card" aria-labelledby="day-title">
        <div className="day-card-head">
          <SunriseArt />
          <h2 id="day-title" className="day-title">
            {copy.dayCard.title}
          </h2>
        </div>

        <p className="day-intro">{copy.dayCard.intro}</p>

        <div className="day-guide">
          <div className="day-guide-head">
            <p className="day-summary">{copy.dayCard.summary}</p>
            <button
              type="button"
              className="text-btn day-guide-toggle"
              aria-expanded={guideOpen}
              aria-controls="day-steps"
              onClick={() => setGuideOpen((open) => !open)}
            >
              {copy.dayCard.guideToggle}
            </button>
          </div>
          <ul id="day-steps" className={`day-steps${guideOpen ? ' is-open' : ''}`}>
            {copy.dayCard.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className="btn btn--primary end-day-btn"
          onClick={onEndDay}
          disabled={locked}
          aria-busy={locked || undefined}
        >
          <Sunset size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>{locked ? copy.dayCard.endDayBusy : copy.dayCard.endDay}</span>
        </button>
        <p className="end-day-note">{copy.dayCard.endDayNote}</p>
      </section>

      <section className="panel notes-card" aria-labelledby="notes-title">
        <h2 id="notes-title" className="notes-title">
          {copy.dayCard.notesTitle}
        </h2>
        <div className="notes-row notes-row--pair">
          {copy.dayCard.notesFacts.map((fact) => (
            <span key={fact} className="note-chip">
              {fact}
            </span>
          ))}
        </div>
        <div className="notes-row">
          <span className="note-line">{copy.dayCard.notesSaved}</span>
        </div>
      </section>
    </>
  )
}
