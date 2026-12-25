# Build brief — Swiss International Style Specimen & Token Package

Build an original Swiss International Style design-system specimen page plus exportable
`DESIGN.md` and `tokens.json` files, delivered as static HTML/CSS/JS without a build step.

## Deliverables

Inside `collections/styles/swiss/`:
- `index.html`, `styles.css`, `app.js` — live interactive specimen.
- `DESIGN.md` — substantive original specification (color hex values and usage, typography
  families/weights/tracking, 8px spacing unit and grid rules, zero radius, flat elevation,
  motion curves and durations, reduced-motion rule). Write from scratch; never copy or
  paraphrase a third-party DESIGN.md.
- `tokens.json` — machine-readable tokens with color values, font stacks, spacing, radius,
  and motion easing/duration.

## Specimen sections and interactions

1. Sticky top bar with brand label (`Gridline / Swiss System`), section anchors (Color, Type,
   UI, Motion), a `Grid [G]` toggle button, and download buttons for `DESIGN.md` and
   `tokens.json` (relative links `./DESIGN.md` and `./tokens.json` with `download`).
2. Fixed 12-column overlay grid (`1px` red hairlines, ~8% red column tint) visible by default,
   toggleable by button, the checkbox switch in the UI section, or pressing `G` outside inputs.
3. Hero with metadata row, oversized stacked headline `Grid. / Type. / Clarity.` where only
   `Clarity.` is signal red (`#E62314`), a lead paragraph, and a key-value spec list.
4. Four clickable swatch cards (Paper `#FFFFFF`, Ink `#111111`, Signal Red `#E62314`, Grid
   Tint) that copy their hex/value to clipboard and show a brief status toast.
5. Type scale rows (Display, Heading, Body, Mono label) with mono spec labels.
6. UI primitives grid: button group (dark primary, outline secondary, red accent), text input
   plus checkbox switch controlling the grid overlay, and a black invert block.
7. Motion section with a red square sliding along a ruled track via `cubic-bezier(0.22, 1, 0.36, 1)`
   over 600ms, toggled by a Play/Return button with status text.

## Visual and technical constraints

- Pure paper `#FFFFFF` and ink `#111111`, single signal red `#E62314`, global `border-radius: 0`,
  no gradients, shadows, or rounded pills, Helvetica-class local font stack and mono labels.
- `meta.json` declares `type: "styles"`, `slug: "swiss"`, `style: "swiss"`, and omits `category`.
- Must render cleanly at 1440 / 768 / 390 px with zero horizontal overflow, no console errors,
  and respect `prefers-reduced-motion: reduce`.
