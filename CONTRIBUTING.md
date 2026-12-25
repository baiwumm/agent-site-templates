# Contributing to Vibe Kit

Thanks for taking the time to contribute. Vibe Kit covers four delivery forms — **website templates (`templates`), UI components (`components`), motion effects (`motion`), and design styles (`styles`)** — and stays maintainer-led: short, focused changes are much easier to review and land than large ones.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| Contribution | Where it goes |
| --- | --- |
| A new original item of any type | One `collections/<type>/<slug>/` folder, one branch `<type>/<slug>`, one PR |
| A fix or improvement to an existing item | A PR that keeps the slug and demo URL unchanged |
| Gallery, validator, build script, schema, new `type` | A PR of its own; explain the reason |
| Documentation | A PR, or an issue if you are unsure about wording |
| An entry idea, before building | [Item idea](https://github.com/baiwumm/vibe-kit/issues/new?template=template-idea.yml) issue form |
| A reproducible bug | [Bug report](https://github.com/baiwumm/vibe-kit/issues/new?template=bug-report.yml) issue form |
| An improvement to the repository or gallery | [Feature request](https://github.com/baiwumm/vibe-kit/issues/new?template=feature-request.yml) issue form |
| A security problem | [Private advisory](https://github.com/baiwumm/vibe-kit/security/advisories/new), never a public issue |

## Before you start

Read these, in this order:

1. [`docs/workflow.md`](docs/workflow.md) — the end-to-end process.
2. [`docs/template-spec.md`](docs/template-spec.md) — directory layout, `type`/`category`/`style` rules, and every `meta.json` field.
3. [`docs/licensing.md`](docs/licensing.md) — what may be used as a source, and what must never enter the repository.
4. [`AGENTS.md`](AGENTS.md) — the hard constraints, especially if an agent is doing the work.

Then check that:

- the `type`, `slug`, per-type `category` (optional for `styles`), and primary `style` are decided; the slug is globally unique across all types and becomes the URL segment under `/<type>/`;
- the brief is your own writing, not a paid prompt, commercial DESIGN.md, or reference site's copy; prompt sources follow [`docs/licensing.md`](docs/licensing.md) section 4;
- every asset has a traceable license, or you can replace it with something you generated;
- the change is one logical unit: one item per PR.

## Environment

Requirements: Node.js 20.19+ or 22.12+ and npm. The validator, tests, and build scripts use only Node's standard library. The root devDependency `playwright-core` powers `npm run screenshot` with an installed Chrome or Edge (`npm install` once at root). Items must never rely on root packages.

```bash
npm install          # once, for the screenshot tooling
npm run setup:hooks  # once (and after moving the repo), install pre-commit + commit-msg trailer hooks
npm test             # unit tests for validator and build helpers
npm run validate     # metadata, files, previews, README showcase and dependabot sync
npm run build        # build all demos and bilingual gallery/list pages into _site/
npm run screenshot -- --slug <type>/<slug>   # regenerate 1440×900 preview
npm run preview      # serve _site/ at http://127.0.0.1:4173
```

`npm run setup:hooks` installs the `pre-commit` (`node scripts/validate.mjs`) and `ai-commit-trailer` `commit-msg` hook (with `--require-assisted-by`). Re-run it after moving or renaming the local checkout directory, because the commit-msg hook records the checkout's skill path at install time. CI runs `npm test`, commit trailer format checks, `validate`, build, preview freshness (`--check --verify-preview`), and gallery smoke checks (`check:gallery`) on PRs (changed items only, via `collections/<type>/<slug>/` paths; docs-only PRs use `--pages-only`) and on `main` (everything).

## Adding an item

1. Branch: `git switch -c <type>/<slug>` (for example `git switch -c motion/liquid-ripple`).
2. Folder: `collections/<type>/<slug>/` — never create new type folders at the repository root. Run `npm run add -- <type>/<slug>` for the guided pipeline, or scaffold by hand. If the brief or prompt does not name a `type` or `category`, apply the classification rules in `docs/workflow.md` §1 and ask the requester when still ambiguous — never rely on the CLI defaults.
3. Required files: `meta.json` (`"$schema": "../../../schema/template.schema.json"`, `type` matching folder, `style`, `category` for non-styles), `README.md`, `prompt.md`, source, and `preview.<ext>`. For `styles` also include an original `DESIGN.md` and `tokens.json`.
4. Run `npm run sync` to update README showcase counts and `.github/dependabot.yml` (auto-generated per project item folder since Dependabot has no wildcard directory support).
5. Build and capture preview:

   ```bash
   npm run build -- --slug <type>/<slug>
   npm run screenshot -- --slug <type>/<slug>   # also updates _site/previews; no rebuild needed
   npm run validate
   npm run screenshot -- --slug <type>/<slug> --check --verify-preview
   npm run check:gallery
   ```

6. Open `http://127.0.0.1:4173/<type>/<slug>/` via `npm run preview` and verify relative assets work under the two-level path.
7. Regenerate `prompt.md` from the final accepted implementation after any tuning, and refresh the preview if visuals changed.

An item cannot land if it copies paid/restricted prompts or DESIGN.md files, breaks under `/<type>/<slug>/` due to root-absolute asset paths, uses a reference-site screenshot, keeps a placeholder/draft `prompt.md`, or commits `node_modules/`, `dist/`, `_site/`, `.env`, or local absolute paths.

## Changing or moving an existing item

- Keep the slug and demo URL stable; they are public links.
- Moving an item between `type` directories changes its URL (`/<type>/<slug>/`) and `meta.type` must change too. Vibe Kit does not generate legacy redirect pages, so explain moves clearly in the PR and update links in `README.md`/`docs/` if any.
- Deleting an item folder requires running `npm run sync` so README counts and Dependabot stay in sync (`validate` fails on drift).

## Adding a new delivery `type` (shared change)

Extending beyond `templates`/`components`/`motion`/`styles` touches shared code and should be its own PR:

- Add the type to `ITEM_TYPES` (`scripts/lib/constants.mjs`) and `CATEGORIES_BY_TYPE` / `CATEGORY_LABELS` (`scripts/lib/repo.mjs`); special per-type rules (like `styles` requiring `DESIGN.md` and `tokens.json`) go in `validateMeta` / `validateItem`.
- Update `schema/template.schema.json` (`properties.type.enum`, per-type `category` `allOf` block, description).
- Add `typeLabels`, `messages.types.<type>`, `categories`, and `nav.<type>` in `site/locales/en.mjs` and `zh.mjs`; add nav links in `site/page.html` and `scripts/build-site.mjs` shell tokens if it belongs in the top navigation. Also add the per-type count label in `scripts/lib/readme-index.mjs`, review the `kind === ...` filter/preview branches in `build-site.mjs`, and update the hardcoded type links in `site/404.html`.
- Add the option under `id: type` in `.github/ISSUE_TEMPLATE/template-idea.yml`, update docs (`docs/template-spec.md`, `collections/README.md`, both READMEs, `AGENTS.md`), and update hardcoded expectations in `test/` (`schema-consistency`, `readme-index`).
- Run `npm test`, `npm run sync`, and `npm run validate`.

## Commit messages

Conventional Commits are required. Scopes in use: `templates`, `components`, `motion`, `styles`, `site`, `scripts`, `schema`, `docs`, `ci`, `deps`.

```text
feat(components): add spring-toggle-switch
feat(styles): add blueprint-grid-system
feat(templates): add orbit-analytics-homepage
fix(site): keep style select usable at 390px
ci: cache lockfiles under collections/
```

Attribution follows [`.agents/skills/ai-commit-trailer/SKILL.md`](.agents/skills/ai-commit-trailer/SKILL.md). AI-assisted commits must carry both trailers in the final trailer block, after the body and one blank line: `Co-authored-by: <Product Name> <registry email>` (canonical identity from `references/agents.json`) and `Assisted-by: <host:model>` (model from the user or UI; ask when unknown, never guess). Human-only commits carry no AI trailer.

```bash
GIT_DIR="$(git rev-parse --git-dir)"
node .agents/skills/ai-commit-trailer/scripts/normalize.mjs check --require-assisted-by --message "$GIT_DIR/COMMIT_TRAILER_MSG"
git commit -F "$GIT_DIR/COMMIT_TRAILER_MSG"
```

Exit code 0 from `check` is the gate (`fix --write` normalizes resolvable trailers). Never rewrite pushed history.

## AI-assisted contributions

AI assistance is expected and disclosed, not hidden. You are responsible for reading the diff, running the checks, and reviewing the demo yourself. Never paste a paid prompt or commercial `DESIGN.md` — write original briefs and original specs, and follow `docs/licensing.md` section 4.

## Licensing, secrets, and security

- Repository code is MIT. Entries may declare another license from the allowed list, but it must remain redistributable. Adapted work needs `source.url`, `source.license`, and `CREDITS.md`.
- Never commit API keys, tokens, `.env` files, personal data, or local absolute paths. No analytics or tracking scripts.
- Security vulnerabilities go through [private reporting](https://github.com/baiwumm/vibe-kit/security/advisories/new) (see `SECURITY.md`), never public issues.
- `LICENSE` and `CODE_OF_CONDUCT.md` must not be edited by contributors or agents. `SECURITY.md` policy text is also off-limits; only a maintainer may update its repository URLs or security contact details.

---

## 中文摘要

- 四类条目统一放在 `collections/<type>/<slug>/`（`templates` / `components` / `motion` / `styles`），保持根目录干净；一个条目 = 一条 `<type>/<slug>` 分支 = 一个 PR。
- 演示地址 `https://vibe.baiwumm.com/<type>/<slug>/`，列表页 `/<type>/`（中文默认在根路径，英文在 `/en/<type>/`）；资产一律相对路径（Vite `base: './'`），不做旧 URL 跳转页。
- `meta.type` 必须等于目录类型；`category` 按类型词表选（`styles` 可省）；`style` 是跨类型风格标签；`styles` 必须有原创 `DESIGN.md` 与 `tokens.json`。
- 提交前跑通 `npm run sync`、`npm test`、`npm run validate`、完整 `npm run build`，并用 `npm run screenshot -- --slug <type>/<slug>` 生成 1440×900 预览图（目标 ≤1 MB，1–2 MB 警告，>2 MB 拒绝），通过 `--check --verify-preview` 检查；确保没有未填的脚手架 `TODO` 占位小节或 `prompt.md` 仓库相对死链。
- AI 提交必须带规范 `Co-authored-by` 与 `Assisted-by: <host:model>` 并通过 `normalize.mjs check --require-assisted-by`；不得修改 `LICENSE`、`CODE_OF_CONDUCT.md` 或 `SECURITY.md` 政策正文（`SECURITY.md` 链接与联系方式仅维护者可更新）。
