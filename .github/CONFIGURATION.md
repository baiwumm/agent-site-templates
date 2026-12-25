# GitHub configuration

Everything in this directory is repository configuration. It is documentation for maintainers and
for contributors who need to know where a rule comes from.

## Files

| Path | Purpose |
| --- | --- |
| `workflows/ci.yml` | One gated pipeline ("Verify and deploy"): `npm test`, commit trailer format check on PRs, `npm run validate`, then build and verify — pull requests build changed `<type>/<slug>` items in a single multi-`--slug` build (docs-only or removal-only PRs use `--pages-only`) and run read-only `screenshot --check --verify-preview` (never overwriting committed previews, flagging stale previews over 1% strong-pixel diff and any external network requests) plus `npm run check:gallery` browser checks on gallery pages and interactions. Pushes to `main` build everything and render-check all demos and previews before the dependent deploy job publishes `_site/` to GitHub Pages. Verify holds a read-only token; deploy rights live only in the deploy job. Verify timeout is 45 minutes. |
| `workflows/automerge.yml` | Enables auto-merge (squash) on Dependabot pull requests so dependency updates land as soon as Verify passes. Never touches human or agent PRs — those merge manually by policy. |
| `dependabot.yml` | Weekly grouped updates for root npm (`/`) and GitHub Actions; **monthly** grouped minor/patch updates (limit 2 per directory, staggered from the Monday root burst to avoid branch-protection rebase queues) for each project item folder `/collections/<type>/<slug>/` with `package.json`. Project blocks are generated from the item folder scan by `npm run sync` and checked by `npm run validate`. |
| `ISSUE_TEMPLATE/template-idea.yml` | Form for proposing an item idea (`type` dropdown: templates/components/motion/styles, plus category/style, scope, visual direction, and assets). Filename kept for link stability. |
| `ISSUE_TEMPLATE/bug-report.yml` | Form for reproducible problems in gallery pages, a `/<type>/<slug>/` demo, scripts, Pages, or docs. |
| `ISSUE_TEMPLATE/feature-request.yml` | Form for improvements to the gallery, pipeline, docs, CI, or contribution process. |
| `ISSUE_TEMPLATE/config.yml` | Disables blank issues and routes readers to the spec, workflow, licensing policy, live Vibe Kit gallery, and private security reporting. |
| `PULL_REQUEST_TEMPLATE.md` | The checklist a PR must satisfy: type of change, item checks (type, category, style, DESIGN.md/tokens for styles), shared-change checks, verification output, AI disclosure. |
| `CODEOWNERS` | Requests review from `@baiwumm` for every path. |

## Settings that are not files

The following live in GitHub repository settings and are not committed. Re-check them when the project changes shape (such as the rename to `vibe-kit` and domain move to `vibe.baiwumm.com`):

- **Settings → General → Name / Description / Topics.** Repo name `vibe-kit`, description matching the README opening, topics covering `templates`, `ui-components`, `motion`, `design-system`, `ai-coding`, `github-pages`.
- **Settings → Pages → Build and deployment → Source → GitHub Actions.** Required; `configure-pages` cannot enable Pages without a token.
- **Settings → Pages → Custom domain.** Set to `vibe.baiwumm.com` only after its DNS CNAME points to `baiwumm.github.io`, then enable Enforce HTTPS once the certificate is approved. A GitHub Pages repo serves only one custom domain at a time; Vibe Kit intentionally does not maintain legacy redirects for `templates.baiwumm.com`.
- **Settings → Code security.** Dependabot alerts, security updates, and private vulnerability reporting enabled so `SECURITY.md` links work.
- **Settings → Social preview.** Upload a 1280×640 image so shared links are not blank.
- **Labels.** Issue forms apply `bug`, `enhancement`, `template`, and `idea` (kept stable across the broader item taxonomy).

## Branch protection and merge settings (`main`)

Configured in **Settings → Rules → Rulesets / Branches** and **Settings → General → Pull Requests**. These settings are required for Dependabot auto-merge to wait for CI — without the required `Verify` check, auto-merge can land a PR before verification finishes:

- **Require a pull request before merging** enabled, with `Require branches to be up to date before merging` (`strict: true`). Solo-maintainer policy keeps required approving reviews at `0`; increase to `1` and enable code-owner review if outside collaborators gain merge rights.
- **Require status checks to pass before merging** with the exact job name `Verify` (context `Verify`).
- **Do not allow bypassing the above settings** (`enforce_admins: true`), **Allow force pushes** off, **Allow deletions** off.
- **Allow auto-merge** on (`allow_auto_merge: true`), **Allow squash merging** on (`allow_squash_merge: true`), **Automatically delete head branches** on (`delete_branch_on_merge: true`). Auto-merge applies to Dependabot only (`workflows/automerge.yml`); human/agent PRs are merged manually.

## Adding a workflow

- Give the job the narrowest `permissions` block that works.
- Pin third-party actions to a version and let Dependabot propose updates.
- Do not add repository secrets: item builds run untrusted code from pull requests.
- Add the workflow to the table above and to [`../CONTRIBUTING.md`](../CONTRIBUTING.md) if it changes what contributors must run locally.
