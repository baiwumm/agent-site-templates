# Templates

Each subdirectory is one template. The slug is the folder name and the demo URL:
`templates/<slug>/` becomes `https://templates.baiwumm.com/<slug>`.

Directories starting with `.` or `_` are ignored by the build. Adding a template happens through a
pull request; see [CONTRIBUTING.md](../CONTRIBUTING.md) and [docs/workflow.md](../docs/workflow.md).

## Required files

```text
templates/<slug>/
├─ meta.json        # metadata, validated against schema/template.schema.json
├─ README.md        # what it is for, sections, interactions, run steps, credits, limits
├─ prompt.md        # the reproducible brief for the final accepted build (regenerated after acceptance)
├─ preview.webp     # 1440×900 screenshot of the built page (png / jpg / jpeg / avif also allowed)
├─ CREDITS.md       # required when meta.source.type is "adapted"
└─ source...
```

A template is either:

- **static** — no `package.json`; the folder is the demo, and `meta.entry` points at an HTML file; or
- **a project** — `package.json` with a `build` script, a committed `package-lock.json`, and
  `meta.buildOutput` (default `dist`) containing `meta.entry`.

Either way, local assets must be referenced with relative paths: the demo is served from `/<slug>`,
not from the domain root. Vite templates set `base: './'`.

## Before opening a PR

```bash
npm run validate
npm run build
npm run preview   # then open http://127.0.0.1:4173/<slug>
```

The gallery showcase block in the root [`README.md`](../README.md) and
[`README.zh-CN.md`](../README.zh-CN.md) tracks the template count: run `npm run sync` after
adding or removing a template (`npm run add -- <slug>` does this automatically). Root READMEs do
not list individual templates — the live gallery is the catalog. Fill in the template checklist
in the pull request template; licensed, third-party, and adapted material is covered by
[docs/licensing.md](../docs/licensing.md).
