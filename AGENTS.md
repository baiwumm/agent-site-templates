# Agent Instructions

## Commands

| Task | Command |
| --- | --- |
| Validate all templates | `npm run validate` |
| Build gallery + templates | `npm run build` |
| Preview after build | `npm run preview` |

Use Node.js 20.19+ or 22.12+ and npm. The root has no dependencies; do not add root dependencies for template work.

## Before adding a template

- Read `docs/template-spec.md`, `docs/licensing.md`, and `docs/workflow.md`.
- Use one branch and one PR per template: `template/<slug>`.
- Keep template-specific changes inside `templates/<slug>/`.
- Do not edit `site/`, `scripts/`, `schema/`, or workflows unless the task requires a shared change.

## Template checklist

- Required files: `meta.json`, `README.md`, `prompt.md`, source, and a preview image.
- `meta.json` must follow `schema/template.schema.json`; run `npm run validate`.
- Static site: no `package.json`; `entry` exists in the template folder.
- Project site: `package.json` with a `build` script, `package-lock.json`, and output at `buildOutput` (default `dist`).
- Run `npm run validate` and `npm run build` before finishing.
- Add the template row to `README.md` and `README.zh-CN.md`.
- Never commit `node_modules/`, `dist/`, `_site/`, `.env` files, or secrets.

## Source policy

- Build from an original brief written in your own words.
- Never copy paid template prompts, source, build kits, screenshots, or brand assets into this repo.
- Use generic references for inspiration; never reproduce a reference site's layout, copy, or assets.
- `source.type: "inspired-by"` requires a URL; `source.type: "adapted"` requires a permissive license, a URL, and `CREDITS.md`.
- No analytics, tracking, API keys, or personal data.
- No releases, tags, or edits to `LICENSE`, `CODE_OF_CONDUCT.md`, or `SECURITY.md`.
- Do not disclose security issues in an issue or PR; follow `SECURITY.md`.

## External references

| Need | File |
| --- | --- |
| Spec | `docs/template-spec.md` |
| Workflow | `docs/workflow.md` |
| Licensing | `docs/licensing.md` |
| Agent brief + review | `docs/agent-workflow.md` |
| Contribution rules | `CONTRIBUTING.md` |
| PR checklist | `.github/PULL_REQUEST_TEMPLATE.md` |
| Security reports | `SECURITY.md` |
| Build logic | `scripts/build-site.mjs` |
