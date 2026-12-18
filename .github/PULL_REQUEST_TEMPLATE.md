<!--
  Thanks for the pull request. Keep it focused: one logical change, one template per PR.
  Fill in what applies and delete the sections that do not. Comments are not part of the
  rendered description.
-->

## What this PR does

<!-- One or two sentences: the change, and why it is needed. -->

Closes #

## Type of change

- [ ] New template
- [ ] Change to an existing template
- [ ] Gallery / site (`site/`)
- [ ] Validation, build scripts, or schema (`scripts/`, `schema/`)
- [ ] Documentation
- [ ] GitHub configuration (`.github/`)

## Template details

<!-- New or changed template only. -->

- **Slug:**
- **Category:**
- **Demo after merge:** `https://templates.baiwumm.com/<slug>/`
- **Source type:** `original` / `inspired-by` (<url>) / `adapted` (<url>, <license>)

- [ ] `meta.json`, `README.md`, `prompt.md`, source, and `preview.<ext>` are all present
- [ ] `prompt.md` is the brief actually used, not a placeholder, and contains no restricted material
- [ ] `source` in `meta.json` matches how the template was built
- [ ] `adapted` templates include `CREDITS.md` and a compatible `source.license`
- [ ] Static template: no `package.json`, `entry` exists in the folder
- [ ] Project template: `package.json` with `build`, committed `package-lock.json`, output in `buildOutput`
- [ ] Asset paths are relative and work under `/<slug>/` (Vite: `base: './'`)
- [ ] Preview is a screenshot of this build (1440×900, under 2 MB), not of a reference site
- [ ] Library table updated in `README.md` and `README.zh-CN.md`
- [ ] Existing template: the slug and demo URL are unchanged

## Shared change details

<!-- scripts/, site/, schema/, workflows, docs: only when this PR touches them. -->

- **Why it cannot be part of a template PR:**
- **Affected surfaces:**
- [ ] `npm run validate` and `npm run build` still pass for every existing template
- [ ] The affected documentation is updated (spec / workflow / contributing / `.github/README.md`)

## Verification

<!-- Real output, not "should pass". Include the command and the result. -->

```text
$ npm run validate
# paste the result

$ npm run build
# paste the result
```

- [ ] Demo checked at 1440 / 768 / 390 px, no horizontal scrolling
- [ ] Console has no errors and the network panel has no 404s
- [ ] Keyboard focus is visible and the main interactions work without a mouse
- [ ] Animation respects `prefers-reduced-motion`
- [ ] No root-absolute local asset paths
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
- [ ] No paid template prompts, source, build kits, screenshots, or brand assets were copied
- [ ] Commits follow Conventional Commits
- [ ] I agree to the [Code of Conduct](https://github.com/baiwumm/agent-site-templates/blob/main/CODE_OF_CONDUCT.md)
