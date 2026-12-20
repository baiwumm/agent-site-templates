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
  const dimensions = size === 'large' ? 'h-7 w-7 text-[10px]' : 'h-4.5 w-4.5 text-[8px]'

  return (
    <div className="flex -space-x-1" aria-label={people.map((person) => person.name).join(', ')}>
      {visible.map((person) => (
        <span
          key={person.initials}
          className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-full border border-card font-semibold leading-none`}
          style={{ backgroundColor: person.color, color: person.textColor }}
          title={person.name}
        >
          {person.initials}
        </span>
      ))}
      {remaining.length > 0 && (
        <span
          className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-full border border-card bg-line font-semibold leading-none text-ink`}
          title={remaining.map((person) => person.name).join(', ')}
        >
          {copy.card.moreAssignees(remaining.length)}
        </span>
      )}
    </div>
  )
}
