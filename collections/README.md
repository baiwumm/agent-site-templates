# Collections

All content types live under this single top-level `collections/` directory to keep the repository root clean:

```text
collections/
├─ templates/<slug>/     # full website templates → https://vibe.baiwumm.com/templates/<slug>/
├─ components/<slug>/    # UI components → https://vibe.baiwumm.com/components/<slug>/
├─ motion/<slug>/        # motion effects & shaders → https://vibe.baiwumm.com/motion/<slug>/
└─ styles/<slug>/        # style specimens + DESIGN.md + tokens.json → https://vibe.baiwumm.com/styles/<slug>/
```

Rules that apply everywhere here:

- `<type>` must be one of `ITEM_TYPES` in `scripts/lib/constants.mjs` and `meta.type` must match it.
- `<slug>` is lowercase kebab-case, equals the folder name, and is **globally unique across all types**.
- Relative asset paths inside demos (`base: './'` for Vite); no redirect pages for old URLs.
- Add an item with `npm run add -- <type>/<slug>` or scaffold manually, then run `npm run sync`
  (updates README showcase counts and `.github/dependabot.yml`).

Full rules: [`docs/template-spec.md`](../docs/template-spec.md) and [`docs/workflow.md`](../docs/workflow.md).
