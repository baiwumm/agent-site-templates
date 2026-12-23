# Contributing to Agent Site Templates

Thanks for taking the time to contribute. This is a small, maintainer-led project: short, focused
changes are much easier to review and land than large ones.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| Contribution | Where it goes |
| --- | --- |
| A new original template | One `templates/<slug>/` folder, one PR |
| A fix or improvement to an existing template | A PR that keeps the slug and demo URL unchanged |
| Gallery, validator, build script, schema | A PR of its own; explain the reason |
| Documentation | A PR, or an issue if you are unsure about wording |
| A template idea, before building | [Template idea](https://github.com/baiwumm/agent-site-templates/issues/new?template=template-idea.yml) issue form |
| A reproducible bug | [Bug report](https://github.com/baiwumm/agent-site-templates/issues/new?template=bug-report.yml) issue form |
| An improvement to the repository or gallery | [Feature request](https://github.com/baiwumm/agent-site-templates/issues/new?template=feature-request.yml) issue form |
| A security problem | [Private advisory](https://github.com/baiwumm/agent-site-templates/security/advisories/new), never a public issue |

## Before you start

Read these, in this order:

1. [`docs/workflow.md`](docs/workflow.md) — the end-to-end process.
2. [`docs/template-spec.md`](docs/template-spec.md) — required files and every `meta.json` field.
3. [`docs/licensing.md`](docs/licensing.md) — what may be used as a source, and what must never
   enter the repository.
4. [`AGENTS.md`](AGENTS.md) — the hard constraints, especially if an agent is doing the work.

Then check that:

- the `slug` and `category` are decided; the slug becomes the demo URL and should not be renamed
  later;
- the brief is your own writing, not a paid prompt or a reference site's copy; prompt sources
  (self-written, no prompt, another platform, third party) follow
  [`docs/licensing.md`](docs/licensing.md) section 4;
- every asset has a traceable license, or you can replace it with something you generated;
- the change is one logical unit.

Do not ask an agent to generate several templates in one task. One template, one branch, one PR.

## Environment

Requirements: Node.js 20.19+ or 22.12+ (Vite 8 requires `^20.19.0 || >=22.12.0`) and npm. The
validator, tests, and build scripts use only Node's standard library. The root has one
devDependency, `playwright-core`, used only by `npm run screenshot`; it drives an installed Chrome
or Edge, so there is no browser download. Run `npm install` once at the root to enable the
screenshot command. Templates must never rely on root packages.

```bash
npm install        # once, for the screenshot tooling
npm run setup:hooks # once, install the pre-commit repository validation hook
npm test           # unit tests for the validator and build helpers
npm run validate   # schema + structural checks for every template
npm run build      # build the gallery and all template demos into _site/
npm run screenshot -- --slug <slug>   # regenerate the 1440×900 preview from _site/
npm run screenshot -- --all           # regenerate every preview after a full build
npm run preview    # serve _site/ at http://127.0.0.1:4173
```

Run `validate` and `build` before pushing, `test` whenever you touch `scripts/` or `schema/`, and
`screenshot` whenever a template's visual changes. The pipeline (`ci.yml`) runs the tests,
`validate`, a build, and render checks on pushes to `main` and every pull request; pull requests
cover only the templates they change, while `main` builds everything and render-checks every demo
at 1440/768/390 before deploy. A PR without a green Verify check is not merged — branch protection
enforces it. If a check fails locally, fix it — do not rely on CI to find it.

`npm run setup:hooks` installs `scripts/git-hooks/pre-commit` into Git's hooks directory (LF line
endings, refuses to overwrite a non-managed hook unless `--force` is passed). On every `git commit`
it runs `node scripts/validate.mjs` in ~0.2 seconds, so invalid `meta.json` fields — including
`models` entries not formatted as `host:model` — are rejected locally before the commit is created.
It runs alongside the `commit-msg` attribution hook from `ai-commit-trailer` and CI still runs
`npm run validate` independently.

## Adding a template

1. Branch: `git switch -c template/<slug>`.
2. Create `templates/<slug>/` with `meta.json`, `README.md`, `prompt.md`, the site source, and
   `preview.<ext>`.
3. Fill `meta.json` honestly. `source.type` must match how the template was built:
   `original`, `inspired-by` (needs `url`), or `adapted` (needs `url`, `license`, and `CREDITS.md`).
4. Run `npm run validate` and fix every error; warnings about a preview above 1 MB are worth fixing
   too.
5. Run `npm run build` and open `http://127.0.0.1:4173/<slug>` — the preview server is the only
   place that reproduces the sub-path hosting used in production.
6. Generate the preview image with `npm run screenshot -- --slug <slug>`. The script opens the
   built demo in headless Chrome or Edge at 1440×900 and fails on page errors; the validator
   rejects any preview that is not 1440×900.
7. After acceptance, regenerate `prompt.md` from the final accepted UI, interactions, and
   acceptance criteria if anything was tuned after the initial prompt. Then regenerate the preview.
8. Run `npm run sync` so the gallery showcase block in [`README.md`](README.md) and
   [`README.zh-CN.md`](README.zh-CN.md) reflects the new template count. Root READMEs do not list
   individual templates — the live gallery is the catalog.
9. Open a PR with the template checklist filled in.

A template cannot land if:

- it copies a paid template's prompt, source, build kit, screenshot, or brand assets;
- the demo needs root-absolute asset paths (`/assets/...`) and would break under `/<slug>`;
- the preview image is a screenshot of a reference site rather than of the built page;
- it uses a bracket Tailwind value that has an exact canonical utility (numeric spacing, slash opacity, numeric `rotate`/`scale`/`z`); see `docs/template-spec.md`;
- the prompt is a placeholder, an outdated draft that no longer matches the accepted UI or interactions, or a copy of a restricted third-party prompt;
- `node_modules/`, `dist/`, `_site/`, `.env` files, or local absolute paths are committed.

## Changing an existing template

- Keep the slug and the demo URL stable; they are public links.
- Update `meta.json`, the template `README.md`, and the preview image together when the design
  changes.
- Re-run `validate` and `build`, and re-check the demo at three widths: 1440, 768, 390.
- Removing a template is a breaking change: explain why in the PR, delete the folder, and run
  `npm run sync` to update the README showcase count. The demo disappears on the next deploy.

## Changing shared files

`scripts/`, `site/`, `schema/`, and `.github/` affect every template.

- Use a separate PR unless the change is required by a template you are adding.
- Explain the reason and the blast radius.
- Confirm that `npm run validate` and `npm run build` still pass for every existing template.
- Update the affected documentation: the spec for schema or layout changes, the workflow for process
  changes, this file for contribution rules.

## Commit messages

Conventional Commits are required. Keep the subject specific:

```text
feat(template): add aurora-landing
fix(template): keep header anchors usable at 390px
docs: clarify preview size limits
ci: refuse malformed meta.json on pull requests
refactor(site): extract gallery card rendering
```

Scopes in use: `template`, `site`, `scripts`, `schema`, `docs`, `ci`, `deps`.

Attribution follows the project skill at
[`.agents/skills/ai-commit-trailer/SKILL.md`](.agents/skills/ai-commit-trailer/SKILL.md). AI-assisted
commits must carry both trailers in the final trailer block, after the body and one blank line:
`Co-authored-by: <Product Name> <registry email>` (canonical identity from the skill's
`references/agents.json`; never put a model name in the name) and `Assisted-by: <host:model>`
(model from the user or UI; ask when unknown). Human-only commits carry no AI trailer.

Before committing, save the message as UTF-8 without a BOM to `$GIT_DIR/COMMIT_TRAILER_MSG`
(`GIT_DIR="$(git rev-parse --git-dir)"`), check it, and commit from that file:

```bash
node .agents/skills/ai-commit-trailer/scripts/normalize.mjs check --require-assisted-by --message "$GIT_DIR/COMMIT_TRAILER_MSG"
git commit -F "$GIT_DIR/COMMIT_TRAILER_MSG"
```

Exit code 0 from `check` is the gate; `fix --write` can normalize resolvable trailers. Never
rewrite pushed history.

## AI-assisted contributions

AI assistance is expected here, not hidden.

- Disclose the tools used in the PR description; record the model or agent in `prompt.md` when it
  materially shaped the build.
- You are responsible for the code you submit: read the diff, run the checks, open the demo. "The
  agent wrote it" is not a reason to merge it.
- The brief must be original. Do not paste a paid prompt, a commercial template's `DESIGN.md`, or a
  reference site's copy. Record how the prompt was obtained per `docs/licensing.md` section 4.
- After acceptance, regenerate `prompt.md` from the final implementation and acceptance criteria so
  it describes what actually ships, not an earlier draft.
- Do not claim authorship of work you have not reviewed, and do not strip attribution that a license
  requires.

## Pull requests

A reviewable PR contains:

- what changed and why, in one or two sentences;
- the linked issue, if there is one;
- the template slug, category, and source/license declaration for template PRs;
- the commands you ran and their actual result (not "should pass");
- a screenshot or the demo URL for visual changes;
- known limitations, if any.

Review process:

- CI must be green; `validate` and `build` are the gate.
- One logical change per PR. If a PR mixes a template with shared-script changes, expect to split it.
- Reviewers check originality, licensing, accessibility, responsiveness, and whether the prompt
  matches the result. Style preferences are not blockers.
- A maintainer may ask for changes, close a stale PR with an explanation, or take over an
  abandoned branch.
- This is a volunteer project: expect best-effort response times, not an SLA.

## Licensing of contributions

- By opening a PR you confirm you have the right to submit the work and that it can be distributed
  under this repository's license.
- Repository code is [MIT](LICENSE). A template may declare another license from the allowed list,
  but it must remain redistributable.
- Adapted work needs `source.url`, `source.license`, and a `CREDITS.md` in the template folder.
- Never commit material you cannot license: paid prompts, marketplace themes, brand assets,
  stock images without a license, scraped content.

## Secrets and personal data

- Never commit API keys, tokens, `.env` files, certificates, or credentials — including in examples.
- Use fake values in tests, fixtures, and docs.
- Remove local absolute paths, usernames, email addresses, and client names from screenshots.
- Do not add analytics, tracking scripts, or third-party calls to a template.

## Security reports

Do not open a public issue or PR for a vulnerability. Use
[private vulnerability reporting](https://github.com/baiwumm/agent-site-templates/security/advisories/new)
and see [`SECURITY.md`](SECURITY.md) for scope and what to include.

## Community

- Be direct about the work and kind to the person.
- Disagree with reasons; "this does not fit the spec" needs a reference, not a preference.
- Report unacceptable behavior to **me@baiwumm.com**; see the
  [Code of Conduct](CODE_OF_CONDUCT.md) for enforcement.

---

## 中文摘要

- 一个模板 = 一个目录 = 一条 `template/<slug>` 分支 = 一个 PR，不要一次提交多个模板。
- 先读 `docs/workflow.md`、`docs/template-spec.md`、`docs/licensing.md` 与 `AGENTS.md`。
- 首次克隆后在根目录运行一次 `npm run setup:hooks` 安装 `pre-commit` 钩子：每次 `git commit` 会自动运行
  `node scripts/validate.mjs`（约 0.2 秒），当场拦截 `models` 冒号格式错误等 `meta.json` 问题（与 `commit-msg`
  署名钩子互不冲突，CI 仍会独立执行 `validate`）。
- 提交前必须在仓库根目录跑通 `npm run validate`、`npm run build`，并用 `npm run preview` 打开
  `http://127.0.0.1:4173/<slug>` 检查子路径下的表现；改动 `scripts/` 或 `schema/` 时还要跑 `npm test`。
- 预览图用 `npm run screenshot -- --slug <slug>` 生成（首次使用前在根目录 `npm install` 一次，
  需要本机有 Chrome 或 Edge），尺寸 1440×900；不要手工截图。全量构建后用 `npm run screenshot -- --all` 可重新生成并检查所有模板的预览图。
- 提示词来源按 `docs/licensing.md` 第 4 节处理：自己写或没有提示词的原创实现按 `original`；用第三方
  prompt 生成初稿按 `inspired-by` 并填来源 URL，不收录原 prompt。验收完成后，UI 或交互微调过的模板
  要按最终成品和验收标准重新生成 `prompt.md`，再重新生成预览图。
- `meta.json` 必须如实填写来源：`original` / `inspired-by`（需 URL）/ `adapted`（需 URL、许可证与
  `CREDITS.md`）。
- 新增或删除模板后运行 `npm run sync` 同步 `README.md` 与 `README.zh-CN.md` 的主站门面区块（模板数量），`validate` 会检查其是否最新；根 README 不再维护模板表格。
- 不得复制付费模板的 prompt、源码、Build Kit、截图或品牌素材；不得提交密钥、`.env`、
  `node_modules/`、`dist/`、`_site/` 或本机绝对路径。
- 修改 `scripts/`、`site/`、`schema/`、`.github/` 请单独提 PR，并说明原因、验证所有模板仍可构建。
- 提交信息必须使用 Conventional Commits（英文，scope 见上）；AI 参与的提交按
  `.agents/skills/ai-commit-trailer/SKILL.md` 在末尾 trailer 块写 `Co-authored-by`（规范产品名与注册邮箱）
  和 `Assisted-by: <host:model>`，提交前用 `normalize.mjs check --require-assisted-by` 校验通过（exit 0）
  后再 `git commit -F "$GIT_DIR/COMMIT_TRAILER_MSG"`。AI 参与请在 PR 中说明，并对提交的代码负责。
- 安全问题走私密报告渠道，不要开公开 issue。
