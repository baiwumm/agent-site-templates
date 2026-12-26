import { X } from 'lucide-react'
import { materialLabels, content, type Commission, type MaterialFilter } from '../content'
import { CommissionVignette } from './SurveyArtwork'

function CommissionEntry({ item }: { item: Commission }) {
  return (
    <article className="commission-entry entry-card ledger-card p-4 transition-[border-color,box-shadow] duration-200 hover:border-ink/40 sm:p-5">
      <div className="stack-block flex flex-col gap-4 sm:flex-row sm:gap-5">
        <div className="folio-only w-full shrink-0 sm:w-36">
          <CommissionVignette kind={item.vignette} label={item.figLabel} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="folio-only meta-line flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="font-mono text-[11.5px] font-semibold tracking-[0.12em] text-rust">{item.code}</span>
            <span className="font-mono text-xs text-ink-soft">{item.dates}</span>
          </div>

          <h3 className="mt-1.5 font-serif text-lg leading-snug font-semibold text-ink">
            <span className="plain-only-inline">{item.code} — </span>
            {item.title}
          </h3>
          <p className="mt-0.5 text-xs text-ink-soft">
            {item.client} · {item.location} · {item.dates}
          </p>

          <ul className="mt-2.5 list-disc space-y-1 pl-4.5 text-[13.5px] leading-relaxed text-ink-soft marker:text-rust">
            {item.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>

          <div className="folio-only mt-3 flex flex-wrap items-center gap-1.5">
            {item.materials.map((key) => (
              <span
                key={key}
                className="rounded-xs border border-sage/35 bg-sage/10 px-2 py-0.5 font-mono text-[10.5px] text-sage"
              >
                {materialLabels[key]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

export function CommissionsSection({
  filter,
  onClearFilter,
}: {
  filter: MaterialFilter
  onClearFilter: () => void
}) {
  const visible = content.commissions.filter(
    (item) => filter === 'all' || item.materials.includes(filter),
  )
  const activeLabel = content.materialFilters.find((item) => item.key === filter)?.label ?? 'All work'

  return (
    <section className="commissions-block dossier-block" aria-labelledby="commissions-heading">
      <div className="record-head-block">
        <div className="folio-only mb-2 flex flex-wrap items-center gap-3">
          <span className="plate-eyebrow">Plate 02 · Selected work</span>
          <span className="h-px min-w-6 flex-1 bg-rule" aria-hidden="true" />
          {filter !== 'all' ? (
            <button
              type="button"
              onClick={onClearFilter}
              aria-label={`Clear material filter: ${activeLabel}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-rust/50 bg-ochre-soft px-2.5 py-1 font-mono text-xs font-medium text-rust-deep transition-colors hover:bg-rust hover:text-white"
            >
              <span>Filter: {activeLabel}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="font-mono text-[11px] text-sage">
              {content.commissions.length} entries
            </span>
          )}
        </div>
        <h2 id="commissions-heading" className="plate-heading">
          <span className="folio-only-inline">Selected restoration commissions</span>
          <span className="plain-only-inline">Selected commissions</span>
        </h2>
      </div>

      <div className="record-list-stack mt-4 flex flex-col gap-3.5" data-commission-count={visible.length}>
        {visible.map((item) => (
          <CommissionEntry key={item.code} item={item} />
        ))}
      </div>
    </section>
  )
}
