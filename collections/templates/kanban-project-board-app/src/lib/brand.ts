import { BOARD } from '../content'

// Storage namespace follows the board slug so a renamed board starts with its own local key.
export const boardSlug = BOARD.toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

export const storageKey = `${boardSlug}:board`

export function cardCode(cardId: string): string {
  let hash = 0
  for (let index = 0; index < cardId.length; index += 1) {
    hash = (hash * 31 + cardId.charCodeAt(index)) >>> 0
  }
  return `SIG-${String(100 + (hash % 900)).padStart(3, '0')}`
}
