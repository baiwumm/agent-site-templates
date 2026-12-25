import { content } from '../content'

/** Brand name lowercased, with every run of non-alphanumeric characters collapsed to one hyphen. */
export const brandSlug = content.brand
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

/** Domain used for the sample launch address: the slug without hyphens, plus .com. */
export const emailDomain = `${brandSlug.replace(/-/g, '')}.com`
