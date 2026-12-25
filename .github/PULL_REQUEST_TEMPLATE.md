<!--
  Thanks for the pull request. Keep it focused: one logical change, one item per PR.
  Fill in what applies and delete the sections that do not. Comments are not part of the
  rendered description.
-->

## What this PR does

<!-- One or two sentences: the change, and why it is needed. -->

Closes #

## Type of change

- [ ] New item (template / component / motion / style)
- [ ] Change to an existing item
- [ ] Gallery / site (`site/`)
- [ ] Validation, build scripts, or schema (`scripts/`, `schema/`)
- [ ] Documentation
- [ ] GitHub configuration (`.github/`)

## Item details

<!-- New or changed item only. -->

- **Type (`templates` / `components` / `motion` / `styles`):**
- **Slug:**
- **Category** (per type; optional for styles):
- **Style (`meta.style`):**
- **Demo after merge:** `https://vibe.baiwumm.com/<type>/<slug>/`
- **Source type:** `original` / `inspired-by` (<url>) / `adapted` (<url>, <license>)
- **Prompt source:** self-written / no prompt (reconstructed after acceptance) / third-party prompt (`inspired-by`) / adapted prompt (<url>, <license>)
- **Initial build models (`meta.models`):**

- [ ] Lives at `collections/<type>/<slug>/` with `meta.type` matching `<type>` and globally unique `slug`
- [ ] `meta.json`, `README.md`, `prompt.md`, source, and `preview.<ext>` are all present (`DESIGN.md` and `tokens.json` too for `styles`)
- [ ] `prompt.md` is the reproducible brief for the final accepted build, not a placeholder or earlier draft; it was regenerated after UI or interaction tweaks and matches the acceptance criteria
- [ ] Prompt source follows `docs/licensing.md` section 4 (self-written or no-prompt work is `original`; a third-party prompt draft is `inspired-by` with a URL and its text is not committed)
- [ ] `source` in `meta.json` matches how the item was built
- [ ] `meta.json`, the item `README.md`, `prompt.md` (and `DESIGN.md`) tell the same story about where the item came from
- [ ] `prompt.md` and `DESIGN.md` are original and not a copy or close rewrite of a third-party prompt or spec that may not be redistributed
- [ ] `adapted` items include `CREDITS.md` and a compatible `source.license`
- [ ] Non-MIT items include a `LICENSE` file with the full license text
- [ ] Static item: no `package.json`, `entry` exists in the folder
- [ ] Project item: `package.json` with `build`, committed `package-lock.json`, output in `buildOutput`
- [ ] Asset paths are relative and work under `/<type>/<slug>/` (Vite: `base: './'`)
- [ ] Tailwind classes use canonical numeric spacing, slash opacity, and `rotate`/`scale`/`z` forms where an exact utility exists
- [ ] Preview was generated with `npm run screenshot -- --slug <type>/<slug>` (1440×900; target under 1 MB, hard limit 2 MB), not cropped or copied from a reference site, and passes `npm run screenshot -- --slug <type>/<slug> --check --verify-preview`
- [ ] `styles` `tokens.json` uses DTCG `{ "$value": ... }` leaves and its color values match `DESIGN.md`
- [ ] README / prompt.md have no unfilled `TODO` scaffold text; `prompt.md` uses portable absolute links (not `../../docs/...`)
- [ ] README showcase and `.github/dependabot.yml` are up to date (`npm run sync`)
- [ ] Existing item: the slug and demo URL are unchanged

## Shared change details

<!-- scripts/, site/, schema/, workflows, docs: only when this PR touches them. -->

- **Why it cannot be part of an item PR:**
- **Affected surfaces:**
- [ ] `npm run validate` and `npm run build` still pass for every existing item
- [ ] `npm test` passes (required when `scripts/` or `schema/` change)
- [ ] The affected documentation is updated (spec / workflow / contributing / `.github/CONFIGURATION.md`)

## Verification

<!-- Real output, not "should pass". Include the command and the result. -->

```text
$ npm run validate
# paste the result

$ npm run build
# paste the result

$ npm run screenshot -- --slug <type>/<slug>
# paste the result (new or changed items)
```

- [ ] Demo checked at 1440 / 768 / 390 px, no horizontal scrolling
- [ ] Console has no errors and the network panel has no 404s
- [ ] Keyboard focus is visible and the main interactions work without a mouse
- [ ] Animation respects `prefers-reduced-motion`
- [ ] No root-absolute local asset paths inside the demo
- [ ] No `node_modules/`, `dist/`, `_site/`, `.env`, secrets, or local absolute paths committed

## Screenshots

<!-- Visual change: before/after, or the built page. Delete if not applicable. -->

## AI assistance

<!-- Required when an agent helped. Tools used, and what you reviewed yourself. -->

- Tools / models:
- Reviewed by:

## Checklist

- [ ] One logical change; no unrelated edits or reformatting
- [ ] Source and assets are original or permissively licensed, with traceable provenance
- [ ] No paid template prompts, source, DESIGN.md specs, build kits, screenshots, or brand assets were copied
- [ ] Commits follow Conventional Commits and the `ai-commit-trailer` rules in `AGENTS.md` (AI commits carry `Co-authored-by` and `Assisted-by`; `check --require-assisted-by` passes)
- [ ] I agree to the [Code of Conduct](https://github.com/baiwumm/vibe-kit/blob/main/CODE_OF_CONDUCT.md)
