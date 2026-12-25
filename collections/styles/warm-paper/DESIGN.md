---
name: "Warm Paper Editorial System"
rounded: "2px"
colors:
  paper: "#F6F3EC"
  sheet: "#FBF9F3"
  ink: "#1E1B16"
  soft_ink: "#5F574E"
  terracotta: "#C24D2E"
  olive: "#5E6B48"
typography:
  display: { family: "Georgia / Iowan Old Style serif", weights: [400, 600, 700] }
  body: { family: "Inter / system-ui sans", weights: [400, 600] }
  label: { family: "SFMono-Regular / Consolas mono", weights: [400] }
spacing: "8px base unit; section block padding 48px–64px; 24px card gutters; 32px card internal padding."
radius: "2px"
---

# Warm Paper Editorial Design System

## Overview

A calm, print-inspired design language for reading-heavy products: FAQs, journals,
documentation, portfolios, and studio marketing sites. Surfaces resemble uncoated warm paper
rather than pure digital white, and hierarchy is built from serif scale and whitespace rather
than heavy chrome. This specification is original Vibe Kit work, written for MIT redistribution.

## Color rules

- **Warm Paper `#F6F3EC`** — default page canvas. Avoid pure `#FFFFFF` full-page backgrounds.
- **Sheet `#FBF9F3`** — card and form panel fill; pair with a `1px` border of `rgba(30,27,22,0.16)`.
- **Ink `#1E1B16`** — primary headings and body text; **Soft Ink `#5F574E`** for secondary copy.
- **Terracotta `#C24D2E`** — primary action buttons, links on hover, focus outlines, small accent
  labels, and one italic emphasis per headline. White text on terracotta passes contrast.
- **Olive `#5E6B48`** — positive confirmation, calm status badges, and secondary accents.

## Typography

- Display and headings: literary serif (`Georgia`, `"Iowan Old Style"`, serif) at weight 400–600,
  tracking `-0.02em` to `-0.035em`, line-height `1.02`–`1.2`. Italics carry editorial emphasis.
- Body copy: clean sans (`Inter`, `system-ui`, sans-serif) at `15px`–`18px`, line-height `1.6`–`1.7`,
  maximum measure `52ch` by default (`68ch` for wide reading layouts).
- Labels and metadata: monospace at `11px`–`12px`, uppercase with `0.08em`–`0.12em` letter spacing.

## Spacing, surfaces, and shape

- 8px spacing unit with generous section rhythm (`48px`–`64px` vertical padding on desktop,
  `32px`–`40px` on mobile). Card internal padding `22px`–`32px`.
- Radius is restrained to `2px` on cards, buttons, and inputs; circular stamps are the only round shape.
- Elevation is soft and diffuse (`0 10px 24px rgba(30,27,22,0.08)`) and appears on hover lift (`-4px`
  to `-5px` translateY), never at rest on flat sections.

## Motion

- Use `cubic-bezier(0.22, 1, 0.36, 1)` at `250ms`–`400ms` for card lifts, measure changes, and toasts.
- Color changes transition over `200ms` ease. Never bounce or overshoot in calm reading surfaces.
- Under `prefers-reduced-motion: reduce`, disable transforms and smooth scrolling and show states instantly.
