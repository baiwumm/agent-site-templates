# Templates (`collections/templates/`)

Each subdirectory is one full website template. The slug is the folder name, and the live demo
is published at `https://vibe.baiwumm.com/templates/<slug>/` (list page at `/templates/`).

See [`collections/README.md`](../README.md) for shared layout rules, and
[`docs/template-spec.md`](../../docs/template-spec.md) for `meta.json` fields and the
`category` vocabulary available to templates.

Directories starting with `.` or `_` are ignored by the build.

## Required files

```text
collections/templates/<slug>/
├─ meta.json        # type: "templates", category from the templates list, style slug
├─ README.md        # purpose, sections, interactions, run steps, credits, limits
├─ prompt.md        # reproducible brief for the final accepted build
├─ preview.webp     # 1440×900 screenshot of the built page (script-generated)
├─ CREDITS.md       # required when meta.source.type is "adapted"
└─ source...
```

Local assets must be relative (`base: './'` for Vite) because demos live at `/templates/<slug>/`.

## Before opening a PR

```bash
npm run sync
npm run validate
npm run build -- --slug templates/<slug>
npm run screenshot -- --slug templates/<slug>
npm run preview   # open http://127.0.0.1:4173/templates/<slug>/
```
