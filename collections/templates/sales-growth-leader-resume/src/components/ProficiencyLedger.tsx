import { useState } from 'react'
import { content } from '../content'

export function ProficiencyLedger() {
  const { proficiencies, proficiencyScaleMax } = content
  const [activeIndex, setActiveIndex] = useState(0)
  const active = proficiencies[activeIndex] ?? proficiencies[0]
  const dots = Array.from({ length: proficiencyScaleMax }, (_, i) => i)

  return (
    <section className="proficiency-block dossier-block" aria-labelledby="proficiency-heading">
      <div className="record-head-block">
        <div className="folio-only mb-2 flex items-center gap-3">
          <span className="plate-eyebrow">Plate 03 · Craft &amp; method</span>
          <span className="h-px flex-1 bg-rule" aria-hidden="true" />
          <span className="font-mono text-[11px] text-sage">Tally out of {proficiencyScaleMax}</span>
        </div>
        <h2 id="proficiency-heading" className="plate-heading">
          <span className="folio-only-inline">Craft &amp; method proficiency</span>
          <span className="plain-only-inline">Technical proficiencies</span>
        </h2>
      </div>

      <div className="folio-only mt-4 overflow-hidden rounded-sm border border-rule bg-card">
        <div className="grid grid-cols-[minmax(0,1fr)_168px_58px] items-center gap-4 border-b border-rule bg-parchment/70 px-4 py-2 font-mono text-[10px] tracking-wider text-ink-soft uppercase max-sm:hidden">
          <span>Method</span>
          <span className="flex justify-between">
            {Array.from({ length: proficiencyScaleMax }, (_, i) => (
              <span key={i} className="w-2.5 text-center">
                {i === 0 ? '1' : i === 9 ? '10' : ''}
              </span>
            ))}
          </span>
          <span className="text-right">Years</span>
        </div>

        <div role="group" aria-label="Craft proficiency tally rows">
          {proficiencies.map((item, index) => {
            const selected = index === activeIndex
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={selected}
                aria-label={`${item.name}: ${item.level}, ${item.score} of ${proficiencyScaleMax}, ${item.years} years in field`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                className={`flex w-full cursor-pointer flex-col gap-2 border-b border-rule/80 px-4 py-3 text-left transition-colors duration-150 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,1fr)_168px_58px] sm:items-center sm:gap-4 ${
                  selected ? 'bg-ochre-soft/65 shadow-[inset_3px_0_0_#B4512D]' : 'bg-transparent hover:bg-ochre-soft/35'
                }`}
              >
                <span className={`text-sm font-medium ${selected ? 'text-rust-deep' : 'text-ink'}`}>
                  {item.name}
                </span>
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  {dots.map((dot) => (
                    <span
                      key={dot}
                      className={`h-2.5 w-2.5 rounded-full ${
                        dot < item.score
                          ? selected
                            ? 'bg-rust'
                            : 'bg-ink/85'
                          : 'border border-ink/30 bg-vellum'
                      }`}
                    />
                  ))}
                </span>
                <span className="font-mono text-xs text-ink-soft sm:text-right">{item.years} yrs</span>
              </button>
            )
          })}
        </div>

        <div className="border-t border-rule bg-ochre-soft/40 px-4 py-3" aria-live="polite">
          <p className="font-mono text-[10px] font-medium tracking-wider text-rust uppercase">
            Field note 0{activeIndex + 1} · {active.level} ({active.score}/{proficiencyScaleMax})
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">{active.note}</p>
        </div>
      </div>

      <ul className="plain-only">
        {proficiencies.map((item) => (
          <li key={item.name}>
            {item.name}: {item.level} ({item.years} years)
          </li>
        ))}
      </ul>
    </section>
  )
}
