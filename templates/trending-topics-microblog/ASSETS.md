# Assets

| Asset | Source | Licence |
| --- | --- | --- |
| Bricolage Grotesque Variable (display: H1s, hashtags, panel titles) | `@fontsource-variable/bricolage-grotesque` (Fontsource, self-hosted) — Latin subset, weights 600–800 | SIL Open Font License 1.1 |
| Inter Variable (interface: post bodies, controls, labels) | `@fontsource-variable/inter` (Fontsource, self-hosted) — Latin subset, weights 400–700 | SIL Open Font License 1.1 |
| IBM Plex Mono (heat scores, counts, timestamps, rank numerals) | `@fontsource/ibm-plex-mono` (Fontsource, self-hosted) — Latin subset, weights 500 and 600 | SIL Open Font License 1.1 |
| Interface icons | `lucide-react` (Home, TrendingUp, Search, Bookmark, PenLine, ImagePlus, X, Heart, Repeat2, MessageCircle, Share2, ArrowUpRight, ArrowLeft, Flame, Sparkles, Check, Plus, Send, RefreshCw), stroke ~2, `currentColor` | ISC |
| Wordmark + favicon | Hand-written SVG (`src/components/ui.tsx`, `public/favicon.svg`) — a speech bubble with three culture bubbles rising inside | MIT (this repository) |
| Four editorial illustrations (starter shelf, oven map, night bake, fermentation crock) | Hand-written SVG components in `src/components/artwork/`, flat geometric shapes with 2px ink outlines; topic-page detail crops reuse the same scenes through viewBox shifts | MIT (this repository) |
| Geometric avatars | `src/components/artwork/AbstractAvatar.tsx` — deterministic circles, arcs and offset blocks from account seeds; no portraits, no initials-only circles | MIT (this repository) |
| Community pulse sparkline | `src/components/artwork/CommunityPulse.tsx` — plotted from the fixed series in `src/content.ts` | MIT (this repository) |
| Preview image | Screenshot of the built demo at 1440×900 | MIT (this repository) |

There are no photographs, portraits, real maps or third-party logos anywhere in the template:
every visual is code-drawn and every font ships inside the bundle through Fontsource, so nothing
is loaded from a CDN. The VibeFather gallery page that inspired the template is credited with a
footer link only — nothing from it (prompt, source, copy, assets) is bundled.
