import { BOARD } from '../content'

export const boardSlug = BOARD.toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

export const storageKey = `${boardSlug}:board`
