# Agent Site Templates

**Original website templates, designed and built with AI coding agents.**

[![License: MIT](https://img.shields.io/badge/license-MIT-15120f?style=flat-square)](LICENSE)
![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-15120f?style=flat-square)
[![CI](https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml/badge.svg)](https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml)

Every template in this repository is a complete, runnable website project with:

- a reusable **brief / prompt** (`prompt.md`)
- the **source code**
- structured **metadata** (`meta.json`)
- a preview image
- a **live demo** hosted on GitHub Pages

The gallery is generated from the template metadata — add a template folder, and it appears on the next deploy.

**Live gallery:** https://baiwumm.github.io/agent-site-templates/

## What's in the box

```text
.
├─ AGENTS.md               # rules for coding agents working in this repo
├─ docs/
│  ├─ workflow.md          # proposal → build → review → deploy
│  ├─ template-spec.md     # folder layout and meta.json schema
│  ├─ agent-workflow.md    # copy-paste brief for agents + review checklist
│  └─ licensing.md         # source, asset, and attribution policy
├─ schema/
│  └─ template.schema.json # JSON Schema for a template's meta.json
├─ templates/              # one folder per template
├─ site/                   # gallery page source (HTML/CSS/JS)
├─ scripts/                # validation, gallery build, local preview server
├─ .github/workflows/      # CI + GitHub Pages deployment
└─ package.json
```

## Quick start

Requirements: Node.js 20+ and npm.

```bash
# validate every template's metadata and required files
npm run validate

# build all templates and the gallery into _site/
npm run build

# preview the generated site at http://127.0.0.1:4173
npm run preview
```

The root has no dependencies. The scripts use Node's standard library only. Each template declares its own dependencies; see the spec.

## Adding a template

One template = one folder under `templates/<slug>/` + one PR.

1. Read [docs/workflow.md](docs/workflow.md), [docs/template-spec.md](docs/template-spec.md), and [docs/licensing.md](docs/licensing.md).
2. Write an original brief in your own words: concept, audience, sections, interactions, and visual direction.
3. Hand [docs/agent-workflow.md](docs/agent-workflow.md) to a coding agent (Claude Code, Codex, Cursor, etc.), or build it yourself.
4. Run `npm run validate` and `npm run build`.
5. Open a PR using the checklist. Merging to `main` publishes the demo.

If you are an agent, read [AGENTS.md](AGENTS.md) first.

If you do not have a concrete idea yet, open a **Template idea** issue using the
[issue form](https://github.com/baiwumm/agent-site-templates/issues/new?template=template-idea.yml)
before starting a build.

## Deployment

The gallery is built and published with GitHub Actions:

- `.github/workflows/ci.yml` validates and builds on every push and pull request.
- `.github/workflows/pages.yml` builds `_site/` on `main` and deploys it to GitHub Pages.

Before the first deploy, set **Settings → Pages → Source** to **GitHub Actions**
(a one-time step; `configure-pages` cannot enable it without a personal access
token). After that, every push to `main` publishes the gallery. Subpath URLs
(`https://<user>.github.io/<repo>/`) work with the relative paths used by the
gallery and demos.

## Source and licensing policy

This repository is for **original or permissively licensed** work.

- Do **not** copy paid template prompts, source code, design kits, screenshots, or brand assets into this repository.
- Free previews, prompts, or demos from commercial template galleries are references for high-level inspiration only. Rewrite every brief, layout, asset, and implementation from scratch.
- For adapted sources, use a permissive license, declare it in `meta.json`, and include `CREDITS.md`.
- Template code defaults to MIT; each template declares its license in `meta.json`.

Read the full policy in [docs/licensing.md](docs/licensing.md).

## Status

Bootstrapping: the scaffold, gallery, validation, build pipeline, and GitHub Pages
deployment configuration are ready and smoke-tested; templates are added next.

## License

[MIT](LICENSE) for this repository's code unless a template states otherwise. Attribution and third-party assets are documented per template.
