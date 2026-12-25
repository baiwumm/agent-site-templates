# Build brief — Warm Paper Editorial Specimen & Token Package

Create an original warm-paper editorial design language specimen plus exportable `DESIGN.md`
and `tokens.json`, using static HTML/CSS/JS with no dependencies.

## Deliverables

In `collections/styles/warm-paper/`:
- `index.html`, `styles.css`, `app.js` — interactive design specimen.
- `DESIGN.md` — original, substantive design-system specification (palette hex values and
  roles, serif/sans/mono typography rules, spacing, radii, surfaces/elevation, motion and
  reduced-motion). Must not copy or closely paraphrase any commercial site's DESIGN.md.
- `tokens.json` — JSON object with hex `color` values, font stacks, spacing, radius, and motion.

## Specimen sections and behavior

1. Header masthead with serif brand ("Vellum & Ink"), section anchor links (Palette,
   Typography, Surfaces, Controls), and download links to `./DESIGN.md` and `./tokens.json`.
2. Hero with terracotta mono eyebrow, large serif headline with an italic terracotta phrase
   ("and room to read."), lead paragraph, and a rotated circular terracotta stamp badge.
3. Palette grid of 5 clickable cards (Warm Paper `#F6F3EC`, Sheet `#FBF9F3`, Ink `#1E1B16`,
   Terracotta `#C24D2E`, Olive `#5E6B48`); clicking copies the hex and shows a status toast.
4. Typography section with a segmented Narrow (52ch) / Wide (68ch) toggle (`aria-pressed`)
   that switches a bordered prose article's max-width smoothly.
5. Three surface specimens side by side on desktop (field-note card with link, italic
   pull-quote card on a deeper tint background, olive status card with a button that toggles
   between "Confirm reading" and "Confirmed ✓").
6. Controls section with primary/secondary/ghost buttons and a demo email form that prevents
   submission and writes a polite status confirmation into a `role="status"` paragraph.

## Visual and technical constraints

- Palette: cream canvas, slightly brighter sheet cards, warm dark ink, terracotta action,
  olive status; serif headings at weight 400 with tight tracking, 2px card radii, 1px low-alpha
  hairlines, soft diffuse hover shadows, `cubic-bezier(0.22, 1, 0.36, 1)` motion curves.
- `meta.json` uses `type: "styles"`, `slug: "warm-paper"`, `style: "warm-paper"` and omits `category`.
- All assets relative, no external requests or fonts, visible keyboard focus, responsive with
  zero horizontal overflow at 1440 / 768 / 390 px, and `prefers-reduced-motion` support.
