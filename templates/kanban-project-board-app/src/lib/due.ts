import type { Card, Due } from '../content'

export const DEMO_TODAY = 'today' as const

const dueRank: Record<Exclude<Due, null>, number> = {
  today: 0,
  tomorrow: 1,
  'in 3 days': 3,
  'next week': 7,
}

export function dueSort(a: Due, b: Due): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return dueRank[a] - dueRank[b]
}

export function isOverdue(card: Card): boolean {
  return Boolean(card.overdue && !card.done && card.due === DEMO_TODAY)
}

export function isDueSoon(card: Card): boolean {
  return !card.done && !isOverdue(card) && (card.due === 'today' || card.due === 'tomorrow')
}
