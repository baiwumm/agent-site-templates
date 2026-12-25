# Assets

| Asset | Source | Licence |
| --- | --- | --- |
| Space Grotesk 500/600/700 (headings, numerals) | `@fontsource/space-grotesk` (Fontsource, self-hosted Latin CSS imports) | OFL-1.1 (SIL Open Font License 1.1) |
| Inter 400/500/600 (body, explanations, notes) | `@fontsource/inter` (Fontsource, self-hosted Latin CSS imports) | OFL-1.1 (SIL Open Font License 1.1) |
| JetBrains Mono 400/500/600 (timers, P99/ms readouts, SLO %, counters) | `@fontsource/jetbrains-mono` (Fontsource, self-hosted Latin CSS imports) | OFL-1.1 (SIL Open Font License 1.1) |
| Interface icons | `lucide-react` 1.95 (chevrons, Grid, FileText, Maximize2, Minimize2, Printer, check-circle variants, Timer, Play, Pause, RotateCcw, Sliders/SlidersHorizontal, X, ArrowRight, Copy, Check, ShieldCheck, AlertTriangle, Zap, Activity, Layers, Database, KeyRound, Gauge, Globe, Download, Mail, Clock, Users, ListChecks, CircleX, Info, BookOpen, Wifi) | ISC |
| Brand monogram + favicon | Hand-written SVG (`src/components/ui.tsx` `BrandMark`, `public/favicon.svg`) — indigo rounded square with geometric S stroke and diagnostic emerald node | MIT (this repository) |
| API request lifecycle diagram | Hand-coded SVG in `src/components/slides/LifecycleSlide.tsx` (`<g role="button">` stages, retry boundary brackets, edge throttle branch) | MIT (this repository) |
| Naive Retry vs Idempotent Ledger sequence diagrams | Hand-coded SVG in `src/components/slides/IdempotencySlide.tsx` (actors, lifelines, message arrows, commit/duplicate branches) | MIT (this repository) |
| Reliability arc gauges, donut breakout ring, trace chart | Hand-coded SVG in `src/components/ui.tsx` (`ArcGauge`), `SimulatorSlide.tsx`, and `BreakoutSlide.tsx` (computed from deterministic functions in `src/content.ts`) | MIT (this repository) |
| SLO error-budget bar and sparklines | Hand-coded SVG (`GoldenSignalsSlide.tsx`, `Sparkline` in `ui.tsx`) | MIT (this repository) |
| Overview 4×3 mini-slide thumbnails | Hand-coded SVG per slide `kind` in `src/components/OverviewGrid.tsx` | MIT (this repository) |
| Preview image | Automated screenshot of the built demo at 1440×900 (`npm run screenshot`) | MIT (this repository) |

Everything visual on the slides is code-drawn SVG/CSS. Fonts ship locally via Fontsource npm
packages and interface icons bundle from `lucide-react`, so the built `dist/` makes zero external
network requests. There are no external images, videos, vendor logos, or remote scripts. Source
inspiration for the overall topic is credited in repository metadata (`meta.json` and `CREDITS.md`)
rather than on-slide watermarks, keeping classroom projection and printed handouts clean.
