import { Briefcase } from 'lucide-react'
import { content, type TrackId } from '../content'
import RoleEntry from './RoleEntry'
import { fill, SectionHeader } from './ui'

interface ExperienceProps {
  track: 'all' | TrackId
}

export default function Experience({ track }: ExperienceProps) {
  const { roles, ...labels } = content.experience
  const visible = track === 'all' ? roles : roles.filter((role) => role.tracks.includes(track))
  const count = track === 'all' ? labels.showingAll : labels.showingSome

  return (
    <section aria-labelledby="experience-title" className="mt-10 paper:mt-6">
      <SectionHeader
        id="experience-title"
        index={labels.index}
        icon={<Briefcase className="size-5 text-body" aria-hidden="true" strokeWidth={1.75} />}
        title={labels.title}
        aside={
          <p aria-live="polite" className="text-xs text-body paper:hidden">
            {fill(count, { shown: visible.length, count: roles.length })}
          </p>
        }
      />

      {/* Keyed on the filter so the remaining roles replay their settle-in animation. */}
      <ol key={track} className="divide-y divide-rule">
        {visible.map((role) => (
          <RoleEntry key={role.id} role={role} activeTrack={track} />
        ))}
      </ol>
    </section>
  )
}
