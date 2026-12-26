import { content } from '../content'

export function ExperienceSection() {
  return (
    <section className="experience-block dossier-block" aria-labelledby="experience-heading">
      <div className="record-head-block">
        <div className="folio-only mb-2 flex items-center gap-3">
          <span className="plate-eyebrow">Plate 04 · Chronology</span>
          <span className="h-px flex-1 bg-rule" aria-hidden="true" />
          <span className="font-mono text-[11px] text-sage">2014 — Present</span>
        </div>
        <h2 id="experience-heading" className="plate-heading">
          <span className="folio-only-inline">Appointments &amp; training</span>
          <span className="plain-only-inline">Professional experience</span>
        </h2>
      </div>

      <div className="record-list-stack ledger-card mt-4 px-4 py-2 sm:px-6">
        {content.roles.map((role, index) => (
          <article
            key={role.title}
            className={`role-entry entry-card py-4 ${index > 0 ? 'border-t border-rule' : ''}`}
          >
            <div className="timeline-row grid gap-y-1.5 sm:grid-cols-[124px_minmax(0,1fr)] sm:gap-x-5 sm:gap-y-0">
              <p className="timeline-date font-mono text-xs leading-snug font-medium text-rust">{role.dates}</p>
              <div className="min-w-0">
                <h3 className="font-serif text-[17px] leading-snug font-semibold text-ink">{role.title}</h3>
                <p className="mt-0.5 text-xs font-medium text-sage">
                  {role.organization} · {role.location}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4.5 text-[13.5px] leading-relaxed text-ink-soft marker:text-rust">
                  {role.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function EducationSection() {
  const { education } = content

  return (
    <section className="education-block dossier-block" aria-labelledby="education-heading">
      <div className="record-head-block">
        <div className="folio-only mb-2 flex items-center gap-3">
          <span className="plate-eyebrow">Plate 05 · Academic record</span>
          <span className="h-px flex-1 bg-rule" aria-hidden="true" />
        </div>
        <h2 id="education-heading" className="plate-heading">
          Education
        </h2>
      </div>

      <div className="record-list-stack education-entry entry-card ledger-card mt-4 p-5">
        <div className="timeline-row grid gap-y-1.5 sm:grid-cols-[124px_minmax(0,1fr)] sm:gap-x-5 sm:gap-y-0">
          <p className="timeline-date font-mono text-xs font-medium text-rust">{education.dates}</p>
          <div className="min-w-0">
            <h3 className="font-serif text-[17px] leading-snug font-semibold text-ink">
              {education.qualification}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-sage">{education.school}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{education.detail}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
