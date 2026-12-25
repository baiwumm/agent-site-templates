import { Briefcase, ChevronDown, TrendingUp } from 'lucide-react'
import { useId, useState } from 'react'
import { content, trackLabel, type Role, type TrackId } from '../content'
import { cn, Rich } from './ui'

interface RoleEntryProps {
  role: Role
  /** The active GTM filter; matching tags are highlighted. */
  activeTrack: 'all' | TrackId
}

export default function RoleEntry({ role, activeTrack }: RoleEntryProps) {
  const { tracksLabel, playbookToggle, playbook } = content.experience
  const headingId = useId()
  const panelId = `${headingId}-playbook`
  const [open, setOpen] = useState(false)

  return (
    <li>
      <article
        aria-labelledby={headingId}
        // A role may cross a page break in the ATS document, but never inside a bullet or a playbook.
        className="role-enter grid gap-4 py-6 lg:grid-cols-[18rem_1fr] lg:gap-x-12 paper:block paper:py-3.5"
      >
        <div className="paper:break-after-avoid paper:break-inside-avoid">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink">{role.company}</p>
          <h3 id={headingId} className="mt-2 font-display text-xl leading-tight font-semibold text-ink paper:mt-1 paper:text-lg">
            {role.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-body">{role.summary}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="tenure-pill">{role.tenure}</span>
            <span className="font-mono text-xs text-body">{role.region}</span>
          </div>

          {/* Portfolio: tags as pills. ATS document: the same tracks as one text line. */}
          <ul aria-label={tracksLabel} className="mt-3 flex flex-wrap gap-1.5 paper:hidden">
            {role.tracks.map((id) => (
              <li
                key={id}
                className={cn(
                  'tag-pill',
                  activeTrack === id ? 'border-revenue bg-revenue text-sheet' : 'border-rule bg-stone text-body',
                )}
              >
                {trackLabel(id)}
              </li>
            ))}
          </ul>
          <p className="mt-2 hidden text-xs text-body paper:block">
            <span className="font-mono font-medium text-ink">{tracksLabel}:</span>{' '}
            {role.tracks.map((id) => trackLabel(id)).join(' · ')}
          </p>
        </div>

        <div className="min-w-0 paper:contents">
          <p className="text-sm leading-relaxed font-semibold text-ink paper:break-after-avoid">{role.lead}</p>
          <ul className="mt-3 space-y-2.5 paper:contents">
            {role.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2.5 text-sm leading-relaxed text-body paper:break-inside-avoid">
                <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-body" />
                <p>
                  <Rich text={bullet} />
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 paper:contents">
            {/* Portfolio: a drawer that grows from zero height. */}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
              className="toolbar-button paper:hidden"
            >
              <Briefcase className="size-3.5" aria-hidden="true" />
              {playbookToggle}
              <ChevronDown
                className={cn('size-3.5 transition-transform duration-250 ease-out', open && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-label={`${playbook.kicker}: ${role.playbook.name}`}
              inert={!open}
              className={cn(
                'grid transition-[grid-template-rows] duration-250 ease-out paper:hidden',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <PlaybookFacts role={role} className="card mt-3 bg-stone/70 p-4" />
              </div>
            </div>

            {/* ATS document: the same playbook as plain, always-expanded text. */}
            <PlaybookFacts role={role} className="mt-3 hidden paper:block paper:break-inside-avoid" />
          </div>
        </div>
      </article>
    </li>
  )
}

/** Deal size, champion strategy, expansion motion and outcome for one role. */
function PlaybookFacts({ role, className }: { role: Role; className: string }) {
  const { playbook: labels } = content.experience
  const facts = [
    [labels.dealSize, role.playbook.dealSize],
    [labels.championStrategy, role.playbook.championStrategy],
    [labels.expansionMotion, role.playbook.expansionMotion],
  ] as const

  return (
    <div className={className}>
      <p className="text-sm leading-snug font-semibold text-ink">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-body">{labels.kicker}</span>
        <span className="mx-2 text-body" aria-hidden="true">
          —
        </span>
        {role.playbook.name}
      </p>

      {/* Portfolio: label column + text. ATS document: one "Label: text" line per fact. */}
      <dl className="mt-3 grid grid-cols-[8.5rem_1fr] gap-x-4 gap-y-3 paper:mt-1.5 paper:block">
        {facts.map(([label, text]) => (
          <div key={label} className="contents paper:block">
            <dt className="font-mono text-[11px] leading-[1.7] font-medium uppercase tracking-[0.12em] text-body paper:inline paper:after:content-[':']">
              {label}
            </dt>
            <dd className="m-0 text-sm leading-relaxed text-ink paper:ml-1.5 paper:inline">
              {text}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex gap-2 border-t border-rule pt-3 text-sm leading-relaxed text-body paper:mt-1.5 paper:border-0 paper:pt-0">
        <TrendingUp className="mt-0.5 size-4 shrink-0 text-revenue" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-ink">{labels.outcome}:</strong> {role.playbook.outcome}
        </span>
      </p>
    </div>
  )
}
