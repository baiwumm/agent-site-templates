<p align="center">
  <strong>English</strong> &middot; <a href="./README.md">简体中文</a>
</p>

<h1 align="center">Vibe Kit</h1>

<p align="center">
  Original UI templates, components, motion effects, and design styles — built with AI coding agents.<br />
  Every entry ships with the brief that produced it, the source code, structured metadata, and a live demo.
</p>

<p align="center">
  <a href="https://github.com/baiwumm/vibe-kit/actions/workflows/ci.yml"><img src="https://github.com/baiwumm/vibe-kit/actions/workflows/ci.yml/badge.svg?branch=main&style=flat-square" alt="Verify and deploy" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-15120f?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20.19-15120f?style=flat-square" alt="Node.js 20.19 or newer" />
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-15120f?style=flat-square" alt="Pull requests welcome" /></a>
</p>

<p align="center">
  🌐 <a href="https://vibe.baiwumm.com/">Vibe Kit Gallery</a> &middot;
  🧭 <a href="docs/workflow.md">Workflow</a> &middot;
  📐 <a href="docs/template-spec.md">Spec</a> &middot;
  ⚖️ <a href="docs/licensing.md">Licensing</a> &middot;
  🤖 <a href="AGENTS.md">Agent rules</a> &middot;
  💬 <a href="https://github.com/baiwumm/vibe-kit/issues/new/choose">Issues</a>
</p>

<!-- template-showcase:start -->
<p align="center">
  <a href="https://vibe.baiwumm.com/">
    <img src="docs/assets/site-hero.png" width="720" alt="The Vibe Kit gallery homepage" />
  </a>
  <br />
  <sub>
    10 templates · 4 components · 2 motion · 2 styles, live on EdgeOne Makers
  </sub>
</p>
<!-- template-showcase:end -->

## Why Vibe Kit

Most libraries publish one kind of thing: either full site templates, or isolated snippets. Vibe Kit organizes four complementary forms of UI work in one place and publishes **both halves of how each was built** — the reproducible brief (`prompt.md`) and the finished source, plus a live demo and structured metadata.

| Type (`type`) | Folder | Live URL | What it is |
| --- | --- | --- | --- |
| `templates` | `collections/templates/<slug>/` | `/templates/<slug>/` | Complete multi-section websites and interactive pages |
| `components` | `collections/components/<slug>/` | `/components/<slug>/` | Self-contained interactive cards, controls, and widgets |
| `motion` | `collections/motion/<slug>/` | `/motion/<slug>/` | WebGL shaders, kinetic typography, transitions, and visual effects |
| `styles` | `collections/styles/<slug>/` | `/styles/<slug>/` | Live style specimens plus `DESIGN.md` and `tokens.json` |

Three orthogonal metadata dimensions keep the taxonomy clean as it grows:

- **`type`** — delivery form (the folder under `collections/`, first URL segment, and card badge).
- **`category`** — sub-category *within* that type (templates keep scenario categories like `landing-page`; components use `cards`/`forms`/etc.; motion uses `shader`/`text`/etc.; `styles` can omit it).
- **`style`** — a shared visual-style slug (e.g. `swiss`, `minimal`, `warm-paper`) that aggregates a style's spec and related works on the `/styles/` page.

## How the site works

- **Home** (`/` in Chinese, `/en/` in English): four type portals, featured & latest mixed gallery, and a style-palette explorer.
- **Category list pages** (`/templates/`, `/components/`, `/motion/`, `/styles/`, plus `/en/...`): dedicated sub-category and style filters, search, model badges, and **one-click Copy Prompt** on every card.
- **Prompt preview drawer**: clicking a card's `Prompt` button opens a right-side drawer with a formatted reading view and raw Markdown view, line/character counts, copy-all, and `prompt.md` download (`Esc` to close, focus trapped and restored on close).
- **Hover & live-play previews**: hovering a component or motion card loads a non-interactive sandboxed iframe preview that unloads on pointer leave. Clicking the bottom-left **Live play** pill pins an interactive live preview inside the card (works with keyboard and touch, `Esc` exits, at most one pinned at a time, auto-unloads off-screen or when the tab is hidden, always `sandbox="allow-scripts"` without `allow-same-origin`).
- **Style directory** (`/styles/`): copy `DESIGN.md`, download `tokens.json`, and filter matching templates, components, and motion across the library.
- **Machine-readable catalog**: [`catalog.json`](https://vibe.baiwumm.com/catalog.json) (`templates.json` is kept as a compatibility alias carrying the same entries with their `type` field).

## What each entry ships

| File | Purpose |
| --- | --- |
| `meta.json` | `type`, `slug`, `category` (per type), `style`, tags, stack, optional initial `models`, license, source, entry, preview. Checked by `scripts/validate.mjs` and kept aligned with [`schema/template.schema.json`](schema/template.schema.json) by consistency tests. |
| `prompt.md` | Reproducible brief for the **final accepted** build — also exposed to the gallery's Copy Prompt button. |
| `README.md` | Purpose, structure and interactions, local run steps, asset credits, known limits. |
| `DESIGN.md` + `tokens.json` | **Required for `styles` only** — original design specification and machine-readable tokens. |
| `preview.<ext>` | 1440×900 screenshot of the built demo, captured by script (WebP preferred). |
| Source | Static folder (preferred when possible) or project with `package.json` and `package-lock.json`. |

## Quick start

Requirements: Node.js 20.19+ or 22.12+ and npm. The validator, tests, and build scripts use only Node's standard library. The root devDependency `playwright-core` powers screenshots using a locally installed Chrome or Edge (`npm install` once at root). Items never depend on root packages.

```bash
# Two-stage friendly pipeline: first run branches and writes scaffold files, stopping cleanly until source exists;
# rerun after implementation to build, screenshot, validate, test, review, and open PR (--no-pr checks without committing).
npm run add -- <type>/<slug>

# Sync README showcase counts and .github/dependabot.yml from collections/<type>/<slug>/
npm run sync

npm test
npm run validate
npm run build

# Build or screenshot selected items (--slug can be repeated; bare unique <slug> also works).
# --slug builds update only those demo folders while gallery pages/catalog stay complete for all items.
npm run build -- --slug components/spring-faq-accordion
npm run screenshot -- --slug components/spring-faq-accordion
npm run screenshot -- --slug motion/aurora-mesh-shader-bg --check --verify-preview
npm run check:gallery   # read-only browser smoke checks on built gallery pages and interactions

# Serve the full built site at http://127.0.0.1:4173
npm run preview
```

## How the gallery is built

- **Validation** (`scripts/validate.mjs`) checks `type`/`slug` match with `collections/<type>/<slug>`, global slug uniqueness, per-type `category` enums, `style` rules (optional for `styles`, defaulting to slug), DTCG-shaped `tokens.json` whose color values also appear in `DESIGN.md` for styles, readable 1440×900 previews under 2 MB, no unfilled scaffold TODO markers, secrets/local paths/`.env`, symlinks, substantive licenses, README showcase freshness, and `.github/dependabot.yml` freshness. Render checks also reject any external network requests.
- **Build** (`scripts/build-site.mjs`) builds each item into `_site/<type>/<slug>/` (copying `DESIGN.md` and `tokens.json` for styles), writes card previews to `_site/previews/<type>/` and copyable prompts to `_site/prompts/<type>/`, and renders bilingual home and category list pages plus `catalog.json`, `sitemap.xml`, and `404.html`. Full builds (`npm run build`) clean `_site`; `--slug` builds preserve other already-built demo folders locally and relax pre-sync README/preview checks, while `--pages-only` renders pages and static metadata without building any item demos. It does **not** emit legacy `/<slug>` redirect pages.
- **Demo asset paths are relative and self-contained.** Demos live two levels deep at `/<type>/<slug>/`, so Vite items use `base: './'`, never root-absolute `/assets/...` references, and never load third-party fonts, images, or scripts.
- **CI and deploy** (`.github/workflows/ci.yml`) runs tests, commit trailer format checks, and validation, then on PRs runs one multi-`--slug` build of changed items (or `--pages-only` for docs/removal-only changes), read-only `screenshot --check --verify-preview` (CI never overwrites committed previews), and `npm run check:gallery`. `main` builds everything and checks all demos and preview freshness before uploading `_site/` to EdgeOne Makers (direct upload, no platform build). Dependabot PRs auto-merge; content PRs merge manually.

## Repository layout

```text
.
├─ AGENTS.md                 # hard constraints for coding agents
├─ CONTRIBUTING.md           # contribution & review rules
├─ collections/              # ALL content types live here (keeps repo root clean)
│  ├─ templates/<slug>/      # full site templates
│  ├─ components/<slug>/     # UI components
│  ├─ motion/<slug>/         # motion effects & shaders
│  └─ styles/<slug>/         # style specimens + DESIGN.md + tokens.json
├─ docs/                     # workflow, spec, agent brief, licensing
├─ schema/template.schema.json
├─ site/                     # gallery shell, styles, client JS, locales, static assets
├─ scripts/                  # validate, build, screenshot, add, sync, changed-items
├─ test/                     # Node test suite
└─ .github/                  # CI, Dependabot (generated), issue forms, PR template
```

## Adding a new category later

New delivery forms are shared changes — follow the full checklist in [`docs/workflow.md`](docs/workflow.md) §6: `ITEM_TYPES` (`scripts/lib/constants.mjs`), `CATEGORIES_BY_TYPE` / `CATEGORY_LABELS` (`scripts/lib/repo.mjs`), schema enums and `allOf`, per-type count labels in `scripts/lib/readme-index.mjs`, locale `typeLabels` / `messages.types` / `nav` plus shell nav tokens, `build-site.mjs` filter/preview branches, `site/404.html`, the `type` dropdown in `template-idea.yml`, docs, and test expectations. Adding only a sub-category to an existing type is a smaller change to that type's category vocabulary, schema enum, locale labels, docs, and tests. Scans, builds, Dependabot generation, and `changed-templates.mjs` all read `ITEM_TYPES`.

When a brief or prompt does not state a type or category, apply the classification rules in [`docs/workflow.md`](docs/workflow.md) §1: decide by delivery form, ask the requester if still ambiguous, and never treat `npm run add` defaults as the decision.

## FAQ

### Can I use an item commercially?

Repository code is MIT; each entry declares its own `license` in `meta.json` (most are MIT) and credits third-party parts in its `README.md` or `CREDITS.md`. Nothing here includes VibeFather or other paid/CC BY-NC prompts or DESIGN.md files.

### Do I need a build tool?

No. Static HTML/CSS/JS is preferred for components, motion, and styles; existing Vite templates keep their `package.json` build.

### Where do I report a bug or propose an entry?

Use the [Item idea](https://github.com/baiwumm/vibe-kit/issues/new?template=template-idea.yml) or [Bug report](https://github.com/baiwumm/vibe-kit/issues/new?template=bug-report.yml) forms. Security issues go through [private reporting](https://github.com/baiwumm/vibe-kit/security/advisories/new) — see [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE) for this repository's code, unless an entry declares otherwise inside its own folder.
