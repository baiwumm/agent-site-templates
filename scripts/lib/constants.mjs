// Shared leaf constants (no imports) so repo.mjs, readme-index.mjs, and dependabot.mjs
// can share the type list without circular ESM imports.
export const ITEM_TYPES = Object.freeze(['templates', 'components', 'motion', 'styles']);
