import { ArrowUpRight, Mail, MapPin } from 'lucide-react'
import { content, type MaterialFilter } from '../content'
import { ScaleStamp } from './SurveyArtwork'

export function IdentityBlock() {
  const { candidate } = content

  return (
    <header className="identity-block dossier-block ledger-card p-5">
      <div className="folio-only mb-3 flex items-center justify-between border-b border-rule pb-2.5">
        <span className="plate-eyebrow">Field dossier / {candidate.dossierCode}</span>
        <span className="font-mono text-[10px] text-sage">SHEET 01</span>
      </div>

      <h1 className="font-serif text-[34px] leading-[1.08] font-semibold tracking-[-0.015em] text-ink">
        {candidate.name}
      </h1>
      <p className="identity-title mt-2.5 text-sm leading-snug font-medium text-rust">{candidate.title}</p>

      <div className="identity-meta-block mt-4 space-y-2 border-t border-rule pt-3.5 text-[13px] text-ink-soft">
        <p className="identity-contact-line flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
          <span className="plain-only-inline">Location: </span>
          <span>{candidate.locationLine}</span>
        </p>
        <p className="identity-contact-line flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
          <span className="plain-only-inline">Email: </span>
          <a
            href={`mailto:${candidate.email}`}
            className="font-medium text-ink underline decoration-rust/40 underline-offset-3 hover:text-rust"
          >
            {candidate.email}
          </a>
        </p>
        <p className="identity-contact-line flex items-center gap-2">
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
          <span className="plain-only-inline">Portfolio: </span>
          <a
            href={candidate.website}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-ink underline decoration-rust/40 underline-offset-3 hover:text-rust"
          >
            {candidate.website}
          </a>
        </p>
      </div>

      <div className="identity-availability mt-4 rounded-xs border border-ochre/80 bg-ochre-soft/55 px-3 py-2.5 text-xs leading-relaxed text-ink">
        <span className="mb-0.5 block font-mono text-[10px] font-semibold tracking-wider text-rust uppercase">
          Availability
        </span>
        {candidate.availability}
      </div>
    </header>
  )
}

export function SummaryBlock() {
  return (
    <section className="summary-block dossier-block ledger-card p-5" aria-labelledby="summary-heading">
      <div className="folio-only mb-1.5">
        <span className="plate-eyebrow">Practice record</span>
      </div>
      <h2 id="summary-heading" className="font-serif text-lg font-semibold text-ink">
        <span className="folio-only-inline">Practice statement</span>
        <span className="plain-only-inline">Summary</span>
      </h2>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-soft">{content.summary}</p>
    </section>
  )
}

export function CoreCompetenciesBlock() {
  return (
    <section className="competencies-block dossier-block plain-only" aria-labelledby="competencies-heading">
      <h2 id="competencies-heading">Core competencies</h2>
      <p>{content.coreCompetencies.join(', ')}</p>
    </section>
  )
}

export function MaterialFilterBlock({
  filter,
  onChange,
  counts,
  visibleCount,
  totalCount,
}: {
  filter: MaterialFilter
  onChange: (next: MaterialFilter) => void
  counts: Record<MaterialFilter, number>
  visibleCount: number
  totalCount: number
}) {
  return (
    <section className="material-filter folio-only ledger-card p-5" aria-labelledby="material-filter-heading">
      <div className="mb-1.5">
        <span className="plate-eyebrow">Index / Material &amp; method</span>
      </div>
      <h2 id="material-filter-heading" className="font-serif text-lg font-semibold text-ink">
        Material &amp; method index
      </h2>

      <div
        className="mt-3.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-1"
        role="group"
        aria-label="Filter commissions by material"
      >
        {content.materialFilters.map((item) => {
          const active = filter === item.key
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.key)}
              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xs border px-3 py-2 text-left text-[13px] transition-colors duration-150 ${
                active
                  ? 'border-ink bg-ink font-medium text-vellum'
                  : 'border-rule bg-vellum text-ink hover:border-rust/60 hover:bg-ochre-soft/40'
              }`}
            >
              <span className="whitespace-nowrap">{item.label}</span>
              <span
                className={`min-w-6 shrink-0 rounded-xs px-1.5 py-0.5 text-center font-mono text-xs ${
                  active ? 'bg-vellum/15 text-vellum' : 'bg-parchment text-ink-soft'
                }`}
              >
                {counts[item.key]}
              </span>
            </button>
          )
        })}
      </div>

      <p aria-live="polite" className="mt-3 border-t border-rule pt-2.5 font-mono text-[11.5px] text-ink-soft">
        Showing {visibleCount} of {totalCount} commissions
      </p>
    </section>
  )
}

export function CredentialsBlock() {
  return (
    <section className="credentials-block dossier-block ledger-card p-5" aria-labelledby="credentials-heading">
      <div className="folio-only mb-1.5">
        <span className="plate-eyebrow">Record / Standing</span>
      </div>
      <h2 id="credentials-heading" className="font-serif text-lg font-semibold text-ink">
        Credentials &amp; memberships
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-4 text-[13px] leading-relaxed text-ink-soft marker:text-rust">
        {content.credentials.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export function StampBlock() {
  return (
    <div className="stamp-block folio-only ledger-card p-4">
      <ScaleStamp />
    </div>
  )
}
