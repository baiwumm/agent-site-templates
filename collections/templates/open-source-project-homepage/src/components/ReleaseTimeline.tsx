import { useState } from 'react'
import { releasesSection } from '../content'
import type { ReleaseKind } from '../content'

type Filter = 'all' | ReleaseKind

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'minor', label: 'Minor' },
  { id: 'patch', label: 'Patch' },
]

export function ReleaseTimeline() {
  const [filter, setFilter] = useState<Filter>('all')

  const entries =
    filter === 'all'
      ? releasesSection.entries
      : releasesSection.entries.filter((entry) => entry.kind === filter)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-cobalt">
            <span aria-hidden="true" className="h-2 w-2 rounded-xs bg-cobalt" />
            {releasesSection.eyebrow}
          </p>
          <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {releasesSection.title}
          </h2>
          <p className="mt-3 text-base text-muted">{releasesSection.line}</p>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter releases by kind">
            {FILTERS.map((item) => {
              const active = filter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                    active
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-line bg-card text-muted hover:border-cobalt/50 hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
          <p className="mt-2.5 font-mono text-xs text-muted sm:text-right" aria-live="polite">
            {entries.length} of {releasesSection.entries.length} entries
          </p>
        </div>
      </div>

      <ol className="mt-10 ml-1.5 border-l border-line pl-6 sm:ml-2 sm:pl-8">
        {entries.map((entry) => (
          <li key={entry.version} className="relative pb-7 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute top-7 -left-7.5 h-3 w-3 rounded-full ring-4 ring-porcelain sm:-left-9.5 ${
                entry.kind === 'minor' ? 'bg-cobalt' : 'bg-teal-accent'
              }`}
            />
            <article className="rounded-xl border border-line bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-ink">{entry.version}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    entry.kind === 'minor'
                      ? 'bg-cobalt/10 text-cobalt'
                      : 'bg-teal-accent/10 text-teal-accent'
                  }`}
                >
                  {entry.kind === 'minor' ? 'Minor' : 'Patch'}
                </span>
                <span className="ml-auto font-mono text-xs text-muted">{entry.date}</span>
              </div>
              <h3 className="mt-3 text-lg font-bold tracking-tight text-ink">{entry.summary}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">
                {entry.body}
              </p>
            </article>
          </li>
        ))}
      </ol>

      <p className="mt-7 ml-1.5 pl-6 font-mono text-xs text-muted sm:ml-2 sm:pl-8">
        <a
          href={releasesSection.closingHref}
          target="_blank"
          rel="noreferrer"
          className="font-bold text-cobalt hover:underline"
        >
          {releasesSection.closingLabel} ↗
        </a>
      </p>
    </div>
  )
}
