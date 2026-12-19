# GitHub configuration

Everything in this directory is repository configuration. It is documentation for maintainers and
for contributors who need to know where a rule comes from.

## Files

| Path | Purpose |
| --- | --- |
| `workflows/ci.yml` | On push to `main` and on every pull request: installs root tooling, runs `npm test` and `npm run validate`, then builds and re-captures every changed template on PRs (`scripts/changed-templates.mjs`); shared changes and `main` build everything and run the screenshot check on every demo. Read-only token. |
| `workflows/pages.yml` | On push to `main` and manual dispatch: validate, build `_site/`, verify every demo renders with the screenshot script, then deploy to GitHub Pages. |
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
