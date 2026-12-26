import { content } from '../content'

/** Brand name lowercased with non-alphanumeric runs collapsed to one hyphen: "copper-needle". */
export const brandSlug = content.brand.name
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
