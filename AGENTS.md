# Agent Instructions

## Commands

| Task | Command |
| --- | --- |
| Scaffold a template end to end (meta, README showcase sync, build, preview, validate, PR) | `npm run add -- <slug>` |
| Sync the README showcase block (gallery link + template count) from `meta.json` | `npm run sync` |
| Run script tests | `npm test` |
| Validate all templates | `npm run validate` |
| Build gallery + templates | `npm run build` |
| Build one template only | `npm run build -- --slug <slug>` |
| Capture a template preview | `npm run screenshot -- --slug <slug>` |
| Capture every preview after a full build | `npm run screenshot -- --all` |
| Verify demo rendering at 1440/768/390 (no writes) | `npm run screenshot -- --slug <slug> --check` |
| Preview after build | `npm run preview` |

Use Node.js 20.19+ or 22.12+ and npm. The validator, tests, and build scripts use only Node's
standard library. The single root devDependency, `playwright-core`, is used only by the screenshot
script and drives an installed Chrome or Edge; run `npm install` once at the root before using it.
Templates must never depend on root packages.

## Commits

- Follow `.agents/skills/ai-commit-trailer/SKILL.md` for commit attribution; its `references/agents.json` registry and `scripts/normalize.mjs` are the source of truth. Update the installed skill as a whole from upstream, never hand-edit its files locally.
- Use Conventional Commits in English with a repo scope where it fits (`template`, `site`, `scripts`, `schema`, `docs`, `ci`, `deps`), e.g. `feat(template): add aurora-landing`.
- AI-assisted commits must carry both trailers in the final trailer block, after the body and one blank line:
  - `Co-authored-by: <Product Name> <registry email>` uses the canonical product identity from `references/agents.json` (or `normalize.mjs resolve`). Never invent an email or put a model name in the name.
  - `Assisted-by: <host:model>` is disclosure only. Take the model from the user or UI; ask when unknown, never guess.
  Human-only commits carry no AI trailer, and no trailer is added when no AI participated.
- Before committing, resolve `GIT_DIR="$(git rev-parse --git-dir)"`, save the complete message as UTF-8 (no BOM) to `$GIT_DIR/COMMIT_TRAILER_MSG`, and run:
  `node .agents/skills/ai-commit-trailer/scripts/normalize.mjs check --require-assisted-by --message "$GIT_DIR/COMMIT_TRAILER_MSG"`
  Exit 0 is the gate. Use `node .agents/skills/ai-commit-trailer/scripts/normalize.mjs fix --message "$GIT_DIR/COMMIT_TRAILER_MSG" --write` to normalize resolvable trailers, then commit with `git commit -F "$GIT_DIR/COMMIT_TRAILER_MSG"`.
- Local hooks: run `npm run setup:hooks` once after cloning to install `pre-commit` (`node scripts/validate.mjs`, ~0.2s — blocks bad `meta.json` formats such as `models` colon spacing before commit). It coexists with `ai-commit-trailer`'s `commit-msg` hook; CI `validate` still enforces the same rules independently. Never rewrite pushed history; rewriting unpushed commits needs an explicit user request.

## Before adding a template

- Read `docs/template-spec.md`, `docs/licensing.md`, and `docs/workflow.md`.
- Use one branch and one PR per template: `template/<slug>`.
- Keep template-specific changes inside `templates/<slug>/`.
- Do not edit `site/`, `scripts/`, `schema/`, or workflows unless the task requires a shared change.

## Template checklist

- Required files: `meta.json`, `README.md`, `prompt.md`, source, and a preview image.
- `meta.json` must follow `schema/template.schema.json`; run `npm run validate`.
- Optional `meta.models`: list only the models used for the **initial** template build as `"host:model"` strings (same format as commit `Assisted-by` trailers, e.g. `["Doubao:Kimi K3.2 Flash"]`); later tweaks do not append to it. Omit the field when human-only or unknown (never write `[]` or guesses). Gallery cards show an inline model-brand logo + short model name right-aligned on the card links row; keep logos incremental in `scripts/lib/model-brands.mjs` (matched by model brand) — add a logo when a new model brand first appears and never pre-add unused ones (`test/model-brands.test.mjs` enforces both).
- Static site: no `package.json`; `entry` exists in the template folder.
- Project site: `package.json` with a `build` script, `package-lock.json`, and output at `buildOutput` (default `dist`).
- Run `npm run validate` and `npm run build` before finishing.
- Generate the preview with `npm run build -- --slug <slug>` followed by `npm run screenshot -- --slug <slug>`; it must be 1440×900 and under 1 MB. Do not crop it by hand.
- `validate` fails on secrets, local absolute paths, `.env` files, symlinks, a preview whose header is not 1440×900, and non-MIT templates without a `LICENSE` file.
- Run `npm run sync` so the showcase block in `README.md` and `README.zh-CN.md` matches the current template count (the `npm run add -- <slug>` pipeline does this too); `validate` fails on a stale showcase. Root READMEs intentionally have no per-template table — the live gallery is the catalog.
- `prompt.md` must describe the final accepted template, not an earlier draft. If UI or interactions are tuned after the initial prompt, regenerate `prompt.md` from the final implementation and acceptance criteria after acceptance, and record the revision in the template README.
- Prompt sources (self-written, no prompt, another platform, third party) follow `docs/licensing.md` section 4. A third-party prompt that produced the first draft means `source.type: "inspired-by"` with a source URL; do not commit that prompt or a rewrite of it, and write `prompt.md` from the final implementation.
- Tailwind: use the canonical utility when an exact one exists — numeric spacing (`max-w-52.5`, `h-1.75`, `-rotate-4`, `z-70`) and slash opacity (`bg-white/6`). `npm run validate` rejects bracket arbitrary values that have a canonical form; keep brackets for colors, shadows, grid templates, type sizes and other values without an exact utility.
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
| Commit trailer skill | `.agents/skills/ai-commit-trailer/SKILL.md` |
| Security reports | `SECURITY.md` |
| Build logic | `scripts/build-site.mjs` |
