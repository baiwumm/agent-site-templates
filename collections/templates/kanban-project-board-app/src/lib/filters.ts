import { labels, teammates, type Card } from '../content'
import type { BoardFilters } from '../store/board'
import { isOverdue } from './due'

export function cardMatches(card: Card, filters: BoardFilters): boolean {
  const query = filters.q.trim().toLowerCase()
  const matchesQuery =
    !query ||
    card.title.toLowerCase().includes(query) ||
    card.desc.toLowerCase().includes(query) ||
    card.labels.some((labelId) =>
      labels
        .find((label) => label.id === labelId)
        ?.name.toLowerCase()
        .includes(query),
    ) ||
    card.assignees.some((initials) => {
      const person = teammates.find((teammate) => teammate.initials === initials)
      return Boolean(
        person &&
          (person.name.toLowerCase().includes(query) || person.initials.toLowerCase().includes(query)),
      )
    })
  const matchesLabels = filters.labels.every((labelId) => card.labels.includes(labelId))
  const matchesAssignees =
    filters.assignees.length === 0 || filters.assignees.some((initials) => card.assignees.includes(initials))
  return matchesQuery && matchesLabels && matchesAssignees && (!filters.overdueOnly || isOverdue(card))
}
