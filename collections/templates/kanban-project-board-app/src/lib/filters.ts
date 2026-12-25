import { labels, type Card } from '../content'
import type { BoardFilters } from '../store/board'
import { isOverdue } from './due'

export function cardMatches(card: Card, filters: BoardFilters): boolean {
  const query = filters.q.trim().toLowerCase()
  const matchesQuery =
    !query ||
    card.title.toLowerCase().includes(query) ||
    card.desc.toLowerCase().includes(query) ||
    card.labels.some((labelId) => labels.find((label) => label.id === labelId)?.name.includes(query))
  const matchesLabels = filters.labels.every((labelId) => card.labels.includes(labelId))
  return matchesQuery && matchesLabels && (!filters.overdueOnly || isOverdue(card))
}
