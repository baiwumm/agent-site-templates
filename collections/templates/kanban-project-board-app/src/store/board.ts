import { useSyncExternalStore } from 'react'
import {
  COMPLETED_COLUMN_ID,
  columns as columnDefinitions,
  createSeedCards,
  createSeedColumns,
  dueOptions,
  labels,
  teammates,
  type Card,
  type ColumnId,
  type ColumnState,
} from '../content'
import { storageKey } from '../lib/brand'
import { safeGet, safeSet } from '../lib/storage'

export interface BoardFilters {
  q: string
  labels: string[]
  assignees: string[]
  overdueOnly: boolean
}

export interface BoardState {
  columns: ColumnState[]
  cards: Record<string, Card>
  filters: BoardFilters
}

export interface DeletePayload {
  card: Card
  columnId: ColumnId
  index: number
}

export type PersistenceStatus = 'saved' | 'error'

const defaultFilters = (): BoardFilters => ({ q: '', labels: [], assignees: [], overdueOnly: false })
const validColumnIds = new Set<ColumnId>(columnDefinitions.map((column) => column.id))
const validLabelIds = new Set<string>(labels.map((label) => label.id))
const validAssignees = new Set<string>(teammates.map((teammate) => teammate.initials))

function seedState(): BoardState {
  return {
    columns: createSeedColumns(),
    cards: createSeedCards(),
    filters: defaultFilters(),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringList(value: unknown, allowed?: Set<string>): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string' && (!allowed || allowed.has(item))) &&
    new Set(value).size === value.length
  )
}

function isValidCard(id: string, value: unknown): value is Card {
  if (!isRecord(value)) return false
  const validDue = value.due === null || dueOptions.some((option) => option.value === value.due)
  const validFlags =
    (value.done === undefined || typeof value.done === 'boolean') &&
    (value.overdue === undefined || typeof value.overdue === 'boolean')
  return (
    value.id === id &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.desc === 'string' &&
    validDue &&
    validFlags &&
    isStringList(value.labels, validLabelIds) &&
    isStringList(value.assignees, validAssignees) &&
    Array.isArray(value.checks) &&
    value.checks.every(
      (check) => isRecord(check) && typeof check.text === 'string' && typeof check.done === 'boolean',
    )
  )
}

function isValidState(value: unknown): value is BoardState {
  if (!isRecord(value) || !Array.isArray(value.columns) || !isRecord(value.cards) || !isRecord(value.filters)) {
    return false
  }
  if (value.columns.length !== columnDefinitions.length) return false
  if (!Object.entries(value.cards).every(([id, card]) => isValidCard(id, card))) return false

  const seenColumns = new Set<ColumnId>()
  const seenCards = new Set<string>()
  for (const column of value.columns) {
    if (!isRecord(column) || typeof column.id !== 'string' || !validColumnIds.has(column.id as ColumnId)) {
      return false
    }
    const columnId = column.id as ColumnId
    if (seenColumns.has(columnId) || !Array.isArray(column.cardIds)) return false
    seenColumns.add(columnId)
    for (const cardId of column.cardIds) {
      if (typeof cardId !== 'string' || !value.cards[cardId] || seenCards.has(cardId)) return false
      seenCards.add(cardId)
      const card = value.cards[cardId] as Card
      if (Boolean(card.done) !== (columnId === COMPLETED_COLUMN_ID)) return false
    }
  }
  if (seenColumns.size !== columnDefinitions.length || seenCards.size !== Object.keys(value.cards).length) {
    return false
  }

  const filters = value.filters
  return (
    typeof filters.q === 'string' &&
    typeof filters.overdueOnly === 'boolean' &&
    isStringList(filters.labels, validLabelIds) &&
    isStringList(filters.assignees, validAssignees)
  )
}

const restored = safeGet<unknown>(storageKey)
let state: BoardState = isValidState(restored) ? restored : seedState()
let persistenceStatus: PersistenceStatus = 'saved'
const listeners = new Set<() => void>()

function notify(): void {
  listeners.forEach((listener) => listener())
}

function commit(next: BoardState): void {
  state = next
  persistenceStatus = safeSet(storageKey, next) ? 'saved' : 'error'
  notify()
}

function retryPersist(): void {
  persistenceStatus = safeSet(storageKey, state) ? 'saved' : 'error'
  notify()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): BoardState {
  return state
}

function getPersistenceSnapshot(): PersistenceStatus {
  return persistenceStatus
}

function findCardColumn(cardId: string): ColumnState | undefined {
  return state.columns.find((column) => column.cardIds.includes(cardId))
}

function moveCard(cardId: string, targetColumnId: ColumnId, targetIndex?: number): boolean {
  if (!validColumnIds.has(targetColumnId)) return false
  const sourceColumn = findCardColumn(cardId)
  if (!sourceColumn || !state.cards[cardId]) return false

  const columns = state.columns.map((column) => ({
    ...column,
    cardIds: column.cardIds.filter((id) => id !== cardId),
  }))
  const target = columns.find((column) => column.id === targetColumnId)
  if (!target) return false

  const insertionIndex = Math.max(0, Math.min(targetIndex ?? target.cardIds.length, target.cardIds.length))
  target.cardIds.splice(insertionIndex, 0, cardId)

  const nextDone = targetColumnId === COMPLETED_COLUMN_ID
  const unchanged =
    sourceColumn.id === targetColumnId &&
    sourceColumn.cardIds.join('|') === target.cardIds.join('|') &&
    Boolean(state.cards[cardId].done) === nextDone
  if (unchanged) return false

  commit({
    ...state,
    columns,
    cards: {
      ...state.cards,
      [cardId]: { ...state.cards[cardId], done: nextDone },
    },
  })
  return true
}

let fallbackId = 0
function newCardId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `card-${crypto.randomUUID()}`
  fallbackId += 1
  return `card-${fallbackId}-${Math.random().toString(36).slice(2, 9)}`
}

function addCard(columnId: ColumnId, title: string): Card | null {
  if (!validColumnIds.has(columnId)) return null
  const trimmed = title.trim()
  if (!trimmed) return null
  const card: Card = {
    id: newCardId(),
    title: trimmed,
    desc: '',
    labels: [],
    due: null,
    done: columnId === COMPLETED_COLUMN_ID,
    assignees: [],
    checks: [],
  }
  commit({
    ...state,
    columns: state.columns.map((column) =>
      column.id === columnId ? { ...column, cardIds: [card.id, ...column.cardIds] } : column,
    ),
    cards: { ...state.cards, [card.id]: card },
  })
  return card
}

function updateCard(cardId: string, updates: Partial<Omit<Card, 'id'>>): void {
  const card = state.cards[cardId]
  if (!card) return
  const column = findCardColumn(cardId)
  const done = column ? column.id === COMPLETED_COLUMN_ID : card.done
  const next: Card = { ...card, ...updates, id: card.id, done }
  commit({ ...state, cards: { ...state.cards, [cardId]: next } })
}

function deleteCard(cardId: string): DeletePayload | null {
  const column = findCardColumn(cardId)
  const card = state.cards[cardId]
  if (!column || !card) return null
  const index = column.cardIds.indexOf(cardId)
  const cards = { ...state.cards }
  delete cards[cardId]
  commit({
    ...state,
    columns: state.columns.map((item) =>
      item.id === column.id ? { ...item, cardIds: item.cardIds.filter((id) => id !== cardId) } : item,
    ),
    cards,
  })
  return { card, columnId: column.id, index }
}

function restoreCard(payload: DeletePayload): void {
  if (state.cards[payload.card.id]) return
  const done = payload.columnId === COMPLETED_COLUMN_ID
  commit({
    ...state,
    columns: state.columns.map((column) => {
      if (column.id !== payload.columnId) return column
      const cardIds = [...column.cardIds]
      cardIds.splice(Math.min(payload.index, cardIds.length), 0, payload.card.id)
      return { ...column, cardIds }
    }),
    cards: { ...state.cards, [payload.card.id]: { ...payload.card, done } },
  })
}

function toggleCheck(cardId: string, checkIndex: number): void {
  const card = state.cards[cardId]
  if (!card || !card.checks[checkIndex]) return
  updateCard(cardId, {
    checks: card.checks.map((item, index) => (index === checkIndex ? { ...item, done: !item.done } : item)),
  })
}

function setFilters(filters: Partial<BoardFilters>): void {
  commit({ ...state, filters: { ...state.filters, ...filters } })
}

function resetBoard(): void {
  commit(seedState())
}

export const boardActions = {
  moveCard,
  addCard,
  updateCard,
  deleteCard,
  restoreCard,
  toggleCheck,
  setFilters,
  resetBoard,
  retryPersist,
}

export function useBoard(): BoardState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useBoardPersistence(): PersistenceStatus {
  return useSyncExternalStore(subscribe, getPersistenceSnapshot, getPersistenceSnapshot)
}
