import { copy, teammates } from '../content'

interface AssigneeDotsProps {
  assignees: string[]
  size?: 'small' | 'large'
}

export default function AssigneeDots({ assignees, size = 'small' }: AssigneeDotsProps) {
  const people = assignees
    .map((initials) => teammates.find((teammate) => teammate.initials === initials))
    .filter((teammate): teammate is (typeof teammates)[number] => Boolean(teammate))
  const visible = size === 'large' ? people : people.slice(0, 2)
  const remaining = size === 'large' ? [] : people.slice(2)
  const dimensions = size === 'large' ? 'h-8 w-8 text-[11px]' : 'h-6 w-6 text-[9px]'

  if (people.length === 0) return null

  return (
    <div
      role="group"
      className="-space-x-1.5 flex items-center"
      aria-label={people.map((person) => person.name).join(', ')}
    >
      {visible.map((person) => (
        <span
          key={person.initials}
          aria-hidden="true"
          className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-full border-2 border-surface font-bold leading-none`}
          style={{ backgroundColor: person.color, color: person.textColor }}
          title={person.name}
        >
          {person.initials}
        </span>
      ))}
      {remaining.length > 0 && (
        <span
          aria-hidden="true"
          className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-full border-2 border-surface bg-line font-mono font-bold leading-none text-ink`}
          title={remaining.map((person) => person.name).join(', ')}
        >
          {copy.card.moreAssignees(remaining.length)}
        </span>
      )}
    </div>
  )
}
