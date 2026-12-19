# GitHub configuration

Everything in this directory is repository configuration. It is documentation for maintainers and
for contributors who need to know where a rule comes from.

## Files

| Path | Purpose |
| --- | --- |
| `workflows/ci.yml` | One gated pipeline ("Verify and deploy"): `npm test`, `npm run validate`, then build and render-check — pull requests cover only the templates they touch (`scripts/changed-templates.mjs`), pushes to `main` build everything and render-check every demo at 1440/768/390 before the dependent deploy job publishes `_site/` to GitHub Pages. Verify holds a read-only token; deploy rights live only in the deploy job. |
| `workflows/automerge.yml` | Enables auto-merge (squash) on Dependabot pull requests so dependency updates land as soon as Verify passes. Never touches human or agent PRs — those merge manually by policy. |
| `ISSUE_TEMPLATE/template-idea.yml` | Form for proposing a new template: title, category, concept, scope, visual direction, assets, stack, and who builds it. |
| `ISSUE_TEMPLATE/bug-report.yml` | Form for reproducible problems in the gallery, a demo, the scripts, Pages, or docs. |
| `ISSUE_TEMPLATE/feature-request.yml` | Form for improvements to the gallery, pipeline, docs, CI, or contribution process. |
| `ISSUE_TEMPLATE/config.yml` | Disables blank issues and routes readers to the spec, workflow, licensing policy, gallery, and private security reporting. |
| `PULL_REQUEST_TEMPLATE.md` | The checklist a PR must satisfy: type of change, template checks, shared-change checks, verification output, AI disclosure. |
| `dependabot.yml` | Weekly grouped updates for the workflow actions and the root devDependency (`playwright-core`). Templates own their own lockfiles. |
| `CODEOWNERS` | Requests review from the maintainer for every path. |

Issues and pull requests are the contribution surface; see [`../CONTRIBUTING.md`](../CONTRIBUTING.md)
for what belongs where.

## Settings that are not files

The following cannot be committed. Check them once, then re-check when the project changes shape:

- **Settings → Pages → Source → GitHub Actions.** Required before the first deploy; `configure-pages`
  cannot enable Pages without a personal access token.
- **Settings → General → Description and topics.** The description should match the README opening,
  and topics should include `templates`, `website-templates`, `ai`, `github-pages`, `frontend`.
- **Settings → Code security.** Enable Dependabot alerts and Dependabot security updates; the
  dependency graph reads the per-template `package-lock.json` files.
- **Settings → Code security → Private vulnerability reporting.** Enable it so
  [`../SECURITY.md`](../SECURITY.md) links work.
- **Settings → Social preview.** Upload a 1280×640 image so shared links are not blank.
- **Labels.** Issue forms apply `bug`, `enhancement`, `template`, and `idea`. Create whichever are
  missing; GitHub silently skips labels that do not exist.

## Adding a workflow

- Give the job the narrowest `permissions` block that works.
- Pin third-party actions to a version and let Dependabot propose updates.
- Do not add repository secrets: template builds run untrusted code from pull requests.
- Add the workflow to the table above and to [`../CONTRIBUTING.md`](../CONTRIBUTING.md) if it changes
  what contributors must run locally.
