import { Mail, MapPin } from 'lucide-react'
import { content } from '../content'

export default function Masthead() {
  const masthead = content.masthead
  const initials = masthead.name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')

  return (
    <header>
      <div className="flex items-start justify-between gap-6 paper:block">
        <div className="min-w-0">
          <p className="eyebrow">{masthead.eyebrow}</p>
          <h1 className="mt-2 font-display text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink sm:text-[40px] paper:text-[34px]">
            {masthead.name}
          </h1>
          <p className="mt-3 font-display text-lg leading-snug font-medium text-ink">{masthead.headline}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-body">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-muted" aria-hidden="true" />
              {masthead.location}
            </span>
            <a
              href={`mailto:${masthead.email}`}
              className="inline-flex items-center gap-1.5 rounded-sm font-medium text-ink underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink"
            >
              <Mail className="size-3.5 text-muted" aria-hidden="true" />
              {masthead.email}
            </a>
          </p>
        </div>

        {/* Geometric monogram; initials come from the name above. */}
        <svg viewBox="0 0 64 64" className="size-16 shrink-0 paper:hidden" aria-hidden="true">
          <rect width="64" height="64" rx="10" fill="var(--color-navy)" />
          <rect x="5.5" y="5.5" width="53" height="53" rx="7" fill="none" stroke="#fff" strokeOpacity="0.35" />
          <text
            x="32"
            y="34"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="var(--font-display)"
            fontSize="24"
            fontWeight="600"
            fill="#fff"
          >
            {initials}
          </text>
        </svg>
      </div>

      <hr className="my-6 border-rule paper:my-4" />

      <section aria-labelledby="summary-title" className="grid gap-4 lg:grid-cols-2 lg:gap-x-8 paper:block">
        <div>
          <h2 id="summary-title" className="section-label">
            {masthead.summaryHeading}
          </h2>
          <p className="mt-3 text-sm leading-[1.65] text-body">{masthead.summary[0]}</p>
        </div>
        <p className="text-sm leading-[1.65] text-body lg:pt-7 paper:mt-3 paper:pt-0">{masthead.summary[1]}</p>
      </section>
    </header>
  )
}
