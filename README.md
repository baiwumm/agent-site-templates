<p align="center">
  <strong>English</strong> &middot; <a href="./README.zh-CN.md">简体中文</a>
</p>

<h1 align="center">Agent Site Templates</h1>

<p align="center">
  Original website templates, designed and built with AI coding agents.<br />
  Every entry ships with the brief that produced it, the source code, structured metadata, and a live demo.
</p>

<p align="center">
  <a href="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/agent-site-templates/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="Verify and deploy" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-15120f?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20.19-15120f?style=flat-square" alt="Node.js 20.19 or newer" />
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-15120f?style=flat-square" alt="Pull requests welcome" /></a>
</p>

<p align="center">
  🌐 <a href="https://templates.baiwumm.com/">Gallery</a> &middot;
  🧭 <a href="docs/workflow.md">Workflow</a> &middot;
  📐 <a href="docs/template-spec.md">Spec</a> &middot;
  ⚖️ <a href="docs/licensing.md">Licensing</a> &middot;
  🤖 <a href="AGENTS.md">Agent rules</a> &middot;
  💬 <a href="https://github.com/baiwumm/agent-site-templates/issues/new/choose">Issues</a>
</p>

<!-- template-showcase:start -->
<p align="center">
  <a href="https://templates.baiwumm.com/">
    <img src="docs/assets/site-hero.png" width="720" alt="The template gallery homepage" />
  </a>
  <br />
  <sub>
    11 templates, live on GitHub Pages
  </sub>
</p>
<!-- template-showcase:end -->

## Why this exists

Most template libraries publish the finished result. Most prompt libraries publish a prompt.
This repository publishes both halves of the same build, for every entry:

- the **brief** that was handed to the agent, written in this repo;
- the **source code** the agent produced;
- the **metadata** that indexes the template;
- a **preview** taken from the real build;
- a **live demo** served from the same commit.

That combination makes three things possible: reuse a complete site, study how an agent got there,
and check the result yourself. Nothing here is a scraped or paid template — the
[source and licensing policy](docs/licensing.md) is part of review, not a suggestion.

## What each template ships

| File | Purpose |
| --- | --- |
| `meta.json` | Identity and build info: slug, category, tags, stack, license, entry, preview. Validated against [`schema/template.schema.json`](schema/template.schema.json). |
| `prompt.md` | The brief for the final accepted template — enough for another agent (or person) to reproduce it. Regenerated from the finished build and acceptance criteria after UI or interaction tweaks. |
| `README.md` | What the template is for, its sections and interactions, how to run it, asset credits, known limits. |
| `preview.<ext>` | A 1440×900 screenshot of the built page, not of a reference site (WebP preferred). |
| Source | The site itself: a static folder, or a project with `package.json` and a committed `package-lock.json`. |

Every template is also served at `https://templates.baiwumm.com/<slug>`.

## The library

The gallery is generated from template metadata, so a new folder appears in it after the next
deploy. This table is the human-readable index; the live gallery at
[templates.baiwumm.com](https://templates.baiwumm.com/) is authoritative and supports search and
category filters.

<!-- template-table:start -->
| Template | Category | Stack | Demo | Source |
| --- | --- | --- | --- | --- |
| **SystemsGuild — Interactive Engineering Workshop Deck** | Presentation | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/workshop-training-course-slide-deck) | [`templates/workshop-training-course-slide-deck/`](templates/workshop-training-course-slide-deck/) |
| **3D Flower Garden Toy** | 3D / WebGL | Vite · TypeScript · Three.js · CSS | [Live](https://templates.baiwumm.com/3d-flower-garden-toy) | [`templates/3d-flower-garden-toy/`](templates/3d-flower-garden-toy/) |
| **ChromaGrid — Interactive Color Palette Contrast Lab** | Interactive | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/interactive-color-palette-contrast-lab) | [`templates/interactive-color-palette-contrast-lab/`](templates/interactive-color-palette-contrast-lab/) |
| **Sales & Growth Leader Resume — Dual-Mode Executive CV** | Resume | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/sales-growth-leader-resume) | [`templates/sales-growth-leader-resume/`](templates/sales-growth-leader-resume/) |
| **Service Status Page** | SaaS | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/service-status-page) | [`templates/service-status-page/`](templates/service-status-page/) |
| **Trending Topics Microblog — Local-First Sample Community** | Blog | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/trending-topics-microblog) | [`templates/trending-topics-microblog/`](templates/trending-topics-microblog/) |
| **Aurora Coming Soon — Ferrywheel Launch Page** | Landing page | Vite · React · TypeScript · Tailwind CSS · Motion | [Live](https://templates.baiwumm.com/aurora-coming-soon) | [`templates/aurora-coming-soon/`](templates/aurora-coming-soon/) |
| **Minimal Developer Portfolio** | Portfolio | Vite · React · TypeScript · Tailwind CSS · Motion | [Live](https://templates.baiwumm.com/minimal-developer-portfolio) | [`templates/minimal-developer-portfolio/`](templates/minimal-developer-portfolio/) |
| **Kettle Launch — Kanban Project Board** | Dashboard | Vite · React · TypeScript · Tailwind CSS · Motion | [Live](https://templates.baiwumm.com/kanban-project-board-app) | [`templates/kanban-project-board-app/`](templates/kanban-project-board-app/) |
| **Tactile Bento Personal Card** | Portfolio | Vite · React · TypeScript · Tailwind CSS | [Live](https://templates.baiwumm.com/tactile-bento-personal-card) | [`templates/tactile-bento-personal-card/`](templates/tactile-bento-personal-card/) |
| **Open Source Project Homepage** | Landing page | Vite · React · TypeScript · Tailwind CSS · Motion | [Live](https://templates.baiwumm.com/open-source-project-homepage) | [`templates/open-source-project-homepage/`](templates/open-source-project-homepage/) |
<!-- template-table:end -->

A machine-readable version is published as `templates.json` next to the gallery, with demo, source,
prompt and preview links for every entry.

## Quick start

Requirements: Node.js 20.19+ or 22.12+ (Vite 8 requires `^20.19.0 || >=22.12.0`) and npm. The
validator, tests, and build scripts use only Node's standard library. The single root
devDependency, `playwright-core`, powers the screenshot command and drives a Chrome or Edge you
already have; run `npm install` once at the root to use it.

```bash
# Add a template end to end: meta.json scaffold, README rows, build, preview, validation, PR
npm run add -- <slug>

# Regenerate the README template rows from meta.json (after renaming or removing)
npm run sync

# Unit tests for the validator and build helpers (when scripts/ or schema/ change)
npm test

# Validate every template's metadata and required files
npm run validate

# Build the gallery and all template demos into _site/
npm run build

# Capture the 1440×900 previews from the built demos (needs npm install and Chrome or Edge)
npm run screenshot -- --slug <slug>   # one template; use --all after a full build

# Verify a demo renders at 1440 / 768 / 390 without errors or overflow (writes nothing)
npm run screenshot -- --slug <slug> --check

# Preview the generated site at http://127.0.0.1:4173
npm run preview
```

When you only changed one template, `npm run build -- --slug <slug>` builds just that one; the gallery then lists only it.

Individual templates declare their own dependencies. A project template builds with `npm ci` and
its own `build` script; a static template is copied as-is.

## How the gallery is built

- **Validation** ([`scripts/validate.mjs`](scripts/validate.mjs)) checks the schema, required files,
  slug/category rules, reserved slugs, symlinks, license and source declarations, preview format,
  size and 1440×900 dimensions, a LICENSE file for non-MIT templates, and that both root READMEs
  list every template without stale rows. It also fails on secrets, local absolute paths, and
  `.env` files inside a template. Errors fail the run; a preview between 1 MB and 2 MB is a warning,
  above 2 MB is an error.
- **Build** ([`scripts/build-site.mjs`](scripts/build-site.mjs)) copies or builds each template into
  `_site/<slug>/`, copies previews to `_site/previews/`, renders the gallery from `meta.json`, and
  writes `_site/templates.json`. It also emits `sitemap.xml`, `robots.txt`, and a branded
  `404.html` for GitHub Pages.
- **Screenshots** ([`scripts/screenshot.mjs`](scripts/screenshot.mjs)): the screenshot script serves
  `_site/`, opens `/<slug>` in headless Chrome or Edge at 1440×900 with reduced motion, fails on
  page errors or failed resources, and writes `meta.preview` (WebP is re-encoded at a lower quality
  if it tops 1 MB). Run the build first; `--slug <slug>` captures one template and `--all` captures
  every template in the built site.
- **Demo paths are relative.** The site is published on a sub-path (`/<slug>`), so a template that
  uses a bundled absolute path such as `/assets/app.js` breaks once deployed. Vite templates set
  `base: './'`; other frameworks need the equivalent.
- **CI and deploy.** `.github/workflows/ci.yml` ("Verify and deploy") is one gated pipeline: the
  tests and validation run, then build and render checks — pull requests cover only the templates
  they touch, pushes to `main` build the whole gallery and render-check every demo at 1440/768/390
  before the deploy job publishes `_site/` to GitHub Pages. `.github/workflows/automerge.yml`
  enables auto-merge for Dependabot's dependency pull requests; template PRs always merge manually.

The first deployment needs one manual step: **Settings → Pages → Source → GitHub Actions**
(`configure-pages` cannot enable Pages without a personal access token). After that, every push to
`main` publishes the gallery.

## Add a template

One template = one folder under `templates/<slug>/` + one branch + one pull request.

1. Read [`docs/workflow.md`](docs/workflow.md), [`docs/template-spec.md`](docs/template-spec.md),
   and [`docs/licensing.md`](docs/licensing.md).
2. Write an original brief in your own words: concept, audience, sections, interactions, visual
   direction, and scope.
3. Open a **Template idea** issue if you want the direction agreed on before building
   ([issue form](https://github.com/baiwumm/agent-site-templates/issues/new?template=template-idea.yml)).
4. Build it yourself, or hand [`docs/agent-workflow.md`](docs/agent-workflow.md) to a coding agent
   (Claude Code, Codex, Cursor, and so on).
5. Run `npm run validate`, `npm run build`, and `npm run preview`, then check the demo under
   `http://127.0.0.1:4173/<slug>`. Generate the preview image with
   `npm run screenshot -- --slug <slug>` — do not crop it by hand.
6. Open a PR with the checklist filled in. Merging to `main` publishes the demo.

If you are an agent, read [`AGENTS.md`](AGENTS.md) first. Do not ask an agent to generate several
templates in one task: one branch and one PR per template is a review rule, not a preference.

## Repository layout

```text
.
├─ AGENTS.md                 # rules for coding agents working in this repo
├─ CODE_OF_CONDUCT.md        # Contributor Covenant 2.1
├─ CONTRIBUTING.md           # how to contribute, review expectations
├─ SECURITY.md               # how to report a vulnerability privately
├─ LICENSE                   # MIT (repository code)
├─ docs/
│  ├─ workflow.md            # proposal → build → review → deploy
│  ├─ template-spec.md       # folder layout and meta.json schema
│  ├─ agent-workflow.md      # copy-paste brief for agents + review checklist
│  └─ licensing.md           # source, asset, and attribution policy
├─ schema/
│  └─ template.schema.json   # JSON Schema for a template's meta.json
├─ templates/                # one folder per template
│  └─ README.md              # what a template folder contains
├─ site/                     # gallery page source (HTML/CSS/JS)
├─ scripts/                  # validation, tests, build, screenshots, local preview server
├─ test/                     # Node test suite for validator and build helpers
├─ .agents/                  # project skills, including ai-commit-trailer for commit trailers
└─ .github/                  # CI, Pages, issue forms, PR template, Dependabot
```

## Documentation

| Document | Contents |
| --- | --- |
| [`docs/workflow.md`](docs/workflow.md) | The end-to-end process: idea → branch → build → self-check → PR → CI → deploy |
| [`docs/template-spec.md`](docs/template-spec.md) | Required files, every `meta.json` field, categories, licenses, preview rules |
| [`docs/agent-workflow.md`](docs/agent-workflow.md) | Ready-to-paste task brief for agents, the review checklist, common failures |
| [`docs/licensing.md`](docs/licensing.md) | What may be built on, what must never enter the repo, `CREDITS.md` format |
| [`AGENTS.md`](AGENTS.md) | Hard constraints for coding agents: commands, scope, source policy |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Contribution types, environment, commit conventions, review process |
| [`SECURITY.md`](SECURITY.md) | Reporting a vulnerability and what is in scope |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Community standards and enforcement |
| [`.github/CONFIGURATION.md`](.github/CONFIGURATION.md) | What each GitHub configuration file does |

The repository documentation is written in Chinese; this README and the contribution documents are
bilingual or English-first. Every document states the rule, not just the preference.

## FAQ

### Are the templates really built by AI?

They are built by people working with coding agents. The agent writes the implementation; a person
writes or approves the brief, reviews the diff, checks the demo, and confirms that no restricted
material was copied. The tool used is disclosed in the pull request, and in `prompt.md` when it
shaped the build.

### Can I use a template commercially?

Repository code is MIT. Each template declares its own `license` in `meta.json` (most are MIT), and
third-party parts — fonts, icons, libraries, marks — are credited in the template's `README.md` or
`CREDITS.md`. Read those before shipping. Framework and product marks drawn inside a template remain
trademarks of their owners; a demo does not grant a trademark license.

### Do I need a build tool?

No. Static HTML/CSS/JS templates are the default and the preferred starting point. A build step is
only there when an interaction genuinely needs it; those templates commit `package-lock.json` and
build with npm.

### Why ship the prompt instead of just the site?

A finished page shows the output, not the decisions behind it. With the brief included you can
change the audience, sections, or visual direction and rebuild coherently, instead of editing
someone else's markup. The shipped `prompt.md` describes the final accepted template: when UI or
interactions are tuned after the first prompt, it is regenerated from the finished build and
acceptance criteria, so the brief and the result stay aligned and reviewable.

### Is this a paid template library or a scrape?

No. Paid prompts, source, build kits, screenshots and brand assets are not allowed in this
repository, and "inspired-by" entries must be rebuilt from an original brief. The rules and the
reasoning are in [`docs/licensing.md`](docs/licensing.md); violations are removed on report.

### Something in a demo is broken. Where do I report it?

Open a [bug report](https://github.com/baiwumm/agent-site-templates/issues/new?template=bug-report.yml)
with the template slug and the demo URL. Security problems go through
[private reporting](https://github.com/baiwumm/agent-site-templates/security/advisories/new), never a
public issue.

### How do I get a new template added?

Open a **Template idea** issue, or send a PR with the folder and checklist. Small, focused PRs land
much faster than a batch of templates.

## Contributing

Contributions are welcome: new templates, fixes to the gallery or build scripts, documentation, and
well-scoped issues. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md), then open an issue or a pull
request. All participants agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

Review expectations, since this is a small project:

- CI must be green (`npm run validate` and `npm run build` are the same gate).
- One logical change per PR, one template per PR.
- Review focuses on originality, accessibility, responsiveness, and whether the prompt matches the
  result — not on personal taste.
- Reports and PRs are handled best-effort; there is no guaranteed response time.

## Security

Template code runs in a browser and, for project templates, installs dependencies during the build.
If you find a vulnerability in the gallery, the build scripts, the CI workflows, or a template's
code, report it privately — see [`SECURITY.md`](SECURITY.md).

## Status

The scaffold, validator, gallery build, and GitHub Pages deployment are stable. The library grows
one reviewed pull request at a time; the live gallery is the current state, and `main` is what ships.

## License

[MIT](LICENSE) for this repository's code, unless a template states otherwise. Each template's
license, asset credits, and third-party notices live inside its own folder.
