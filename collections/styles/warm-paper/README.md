# Warm Paper Editorial — Tactile Print & Craft System

An original warm-paper editorial design system with an interactive specimen page, a full
`DESIGN.md` rulebook, and machine-readable `tokens.json`.

## What's included

- **Live specimen**: hero with rotated edition stamp, 5 click-to-copy pigment cards, a prose
  specimen with Narrow (52ch) / Wide (68ch) measure toggle, three card types (note card,
  pull-quote card, olive confirmation card), buttons, and a demo subscription form.
- **`DESIGN.md`**: color usage ratios, serif/sans/mono typographic rules, spacing, surface
  treatment, 2px radii, and restrained motion curves.
- **`tokens.json`**: hex colors, font stacks, spacing metrics, radii, and motion tokens.

## Run it

Static files only — open `index.html` or run `npm run build -- --slug styles/warm-paper` from
the repository root. Live demo: `https://vibe.baiwumm.com/styles/warm-paper/`.

## Assets and credit

All code, copy, design tokens, and DESIGN.md text are original Vibe Kit work under MIT.
Fonts are local system serif/sans/mono stacks — zero network requests.

## Known limits

Serif metrics depend on the host OS (Georgia vs. Iowan Old Style vs. Times New Roman). The
subscription form is a front-end demonstration and does not submit to any server.
