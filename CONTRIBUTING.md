# Contributing

Thanks for contributing! This repository is small on purpose: one template per folder, one template per pull request.

## Read first

- [Workflow](docs/workflow.md) — end-to-end process
- [Template spec](docs/template-spec.md) — required files and metadata
- [Licensing policy](docs/licensing.md) — what sources and assets are allowed
- [Agent workflow](docs/agent-workflow.md) — brief and review checklist for coding agents
- [AGENTS.md](AGENTS.md) — non-negotiable instructions for agents

## Quick version

1. Propose the idea with the "Template idea" issue form.
2. Create a branch: `git switch -c template/<slug>`.
3. Add `templates/<slug>/` with `meta.json`, `README.md`, `prompt.md`, source, and `preview.<ext>`.
4. Run:
   ```bash
   npm run validate
   npm run build
   npm run preview   # optional, http://127.0.0.1:4173
   ```
5. Open a PR and complete the checklist.

## Changes to shared files

Changes to `scripts/`, `site/`, `schema/`, or `.github/` should be in their own PR unless they are required by the template. Explain the reason and verify that the existing templates still build.

## Commit conventions

Conventional Commits are preferred, for example:

```text
feat(template): add aurora-landing
docs: clarify preview requirements
fix(site): handle missing category label
```

AI-assisted commits may credit the tool used; do not claim human authorship for work you did not review.
