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
- the brief is your own writing, not a paid prompt or a reference site's copy;
- every asset has a traceable license, or you can replace it with something you generated;
- the change is one logical unit.

Do not ask an agent to generate several templates in one task. One template, one branch, one PR.

## Environment

Requirements: Node.js 20.19+ or 22.12+ (Vite 8 requires `^20.19.0 || >=22.12.0`) and npm. The
repository root has no dependencies and no install step.

```bash
npm run validate   # schema + structural checks for every template
npm run build      # build the gallery and all template demos into _site/
npm run preview    # serve _site/ at http://127.0.0.1:4173
```

Run all three before pushing. CI runs the same `validate` and `build`; a PR without a green CI run
is not merged. If a check fails locally, fix it — do not rely on CI to find it.

## Adding a template

1. Branch: `git switch -c template/<slug>`.
2. Create `templates/<slug>/` with `meta.json`, `README.md`, `prompt.md`, the site source, and
   `preview.<ext>`.
3. Fill `meta.json` honestly. `source.type` must match how the template was built:
   `original`, `inspired-by` (needs `url`), or `adapted` (needs `url`, `license`, and `CREDITS.md`).
4. Run `npm run validate` and fix every error; warnings about a preview above 1 MB are worth fixing
   too.
5. Run `npm run build` and open `http://127.0.0.1:4173/<slug>/` — the preview server is the only
   place that reproduces the sub-path hosting used in production.
6. Add a row for the template to the library table in both [`README.md`](README.md) and
   [`README.zh-CN.md`](README.zh-CN.md).
7. Open a PR with the template checklist filled in.

A template cannot land if:

- it copies a paid template's prompt, source, build kit, screenshot, or brand assets;
- the demo needs root-absolute asset paths (`/assets/...`) and would break under `/<slug>/`;
- the preview image is a screenshot of a reference site rather than of the built page;
- the prompt is a placeholder instead of the brief actually used;
- `node_modules/`, `dist/`, `_site/`, `.env` files, or local absolute paths are committed.

## Changing an existing template

- Keep the slug and the demo URL stable; they are public links.
- Update `meta.json`, the template `README.md`, and the preview image together when the design
  changes.
- Re-run `validate` and `build`, and re-check the demo at three widths: 1440, 768, 390.
- Removing a template is a breaking change: explain why in the PR, delete the folder, and remove its
  row from the README tables. The demo disappears on the next deploy.

## Changing shared files

`scripts/`, `site/`, `schema/`, and `.github/` affect every template.

- Use a separate PR unless the change is required by a template you are adding.
- Explain the reason and the blast radius.
- Confirm that `npm run validate` and `npm run build` still pass for every existing template.
- Update the affected documentation: the spec for schema or layout changes, the workflow for process
  changes, this file for contribution rules.

## Commit messages

Conventional Commits are preferred. Keep the subject specific:

```text
feat(template): add aurora-landing
fix(template): keep header anchors usable at 390px
docs: clarify preview size limits
ci: refuse malformed meta.json on pull requests
refactor(site): extract gallery card rendering
```

Scopes in use: `template`, `site`, `scripts`, `schema`, `docs`, `ci`, `deps`.

## AI-assisted contributions

AI assistance is expected here, not hidden.

- Disclose the tools used in the PR description; record the model or agent in `prompt.md` when it
  materially shaped the build.
- You are responsible for the code you submit: read the diff, run the checks, open the demo. "The
  agent wrote it" is not a reason to merge it.
- The brief must be original. Do not paste a paid prompt, a commercial template's `DESIGN.md`, or a
  reference site's copy.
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
- 提交前必须在仓库根目录跑通 `npm run validate`、`npm run build`，并用 `npm run preview` 打开
  `http://127.0.0.1:4173/<slug>/` 检查子路径下的表现。
- `meta.json` 必须如实填写来源：`original` / `inspired-by`（需 URL）/ `adapted`（需 URL、许可证与
  `CREDITS.md`）。
- 新增模板时同步更新 `README.md` 与 `README.zh-CN.md` 的模板列表。
- 不得复制付费模板的 prompt、源码、Build Kit、截图或品牌素材；不得提交密钥、`.env`、
  `node_modules/`、`dist/`、`_site/` 或本机绝对路径。
- 修改 `scripts/`、`site/`、`schema/`、`.github/` 请单独提 PR，并说明原因、验证所有模板仍可构建。
- 提交信息使用 Conventional Commits；AI 参与请在 PR 中说明，并对提交的代码负责。
- 安全问题走私密报告渠道，不要开公开 issue。
