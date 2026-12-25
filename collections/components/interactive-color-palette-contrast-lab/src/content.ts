// Every visible string and starter preset lives in this file, keyed by section,
// so the brand and copy can be swapped without touching a component.
import type { Cvd } from './lib/color/cvd';
import type { RampParams } from './lib/color/ramp';

export const brand = {
  name: 'Nightshift',
  tag: 'Dark-UI palette bench',
  documentTitle: 'Nightshift — Dark-UI Palette & WCAG Contrast Bench',
  homeLabel: 'Nightshift — jump to the tone scale',
} as const;

export interface Preset extends RampParams {
  name: string;
}

/** Five night-signal starter ramps. The first one opens by default. */
export const presets: readonly Preset[] = [
  { name: 'Beacon Cyan', hue: 205, chroma: 0.15, spread: 0.74, shift: 10 },
  { name: 'Lantern Amber', hue: 72, chroma: 0.15, spread: 0.68, shift: -8 },
  { name: 'Signal Coral', hue: 28, chroma: 0.18, spread: 0.7, shift: -10 },
  { name: 'Aurora Mint', hue: 162, chroma: 0.13, spread: 0.7, shift: 12 },
  { name: 'Deep Iris', hue: 285, chroma: 0.16, spread: 0.72, shift: -8 },
];

/** Name used once the sliders leave every preset. */
export const customName = 'Custom mix';

export const railCopy = {
  presetsTitle: 'Signal presets',
  presetsHint: 'Load a starter curve, then refine it in the mixer below.',
  activeScale: 'On the bench',
} as const;

export type BenchView = 'matrix' | 'gamut' | 'tokens';

export const benchViews: readonly { id: BenchView; label: string }[] = [
  { id: 'matrix', label: 'Matrix & pairs' },
  { id: 'gamut', label: 'Gamut curve' },
  { id: 'tokens', label: 'Specimen & tokens' },
];

export const header = {
  cvdLabel: 'Colour vision simulation',
  save: 'Save mix',
  saved: 'Saved',
  export: 'Export tokens',
} as const;

export const cvdModes: readonly { id: Cvd; label: string; description: string }[] = [
  { id: 'normal', label: 'Normal', description: 'Trichromatic vision — no simulation' },
  { id: 'protanopia', label: 'Protan', description: 'Protanopia: no L cones; reds darken and blend into greens' },
  { id: 'deuteranopia', label: 'Deutan', description: 'Deuteranopia: no M cones; reds and greens are confused' },
  { id: 'tritanopia', label: 'Tritan', description: 'Tritanopia: no S cones; blues and greens are confused' },
  { id: 'mono', label: 'Mono', description: 'Monochromacy: lightness only — no hue information' },
];

export const ramp = {
  title: '11-step OKLCH tone scale',
  copyHint: 'Click a swatch to copy its hex',
  onWhite: 'W',
  onBlack: 'B',
} as const;

export const sliderCopy = {
  title: 'Ramp mixer',
  scaleName: 'Scale name',
  reset: 'Reset mix',
  hue: { label: 'Base hue', hint: 'Step 500' },
  chroma: { label: 'Peak chroma', hint: 'Step 500' },
  spread: { label: 'Lightness spread', hint: '50 → 950' },
  shift: { label: 'Hue drift', hint: '50 → 950' },
} as const;

export const curveCopy = {
  title: 'Lightness × chroma slice',
  slice: 'sRGB gamut at',
  lightness: 'Lightness',
  chroma: 'Chroma',
} as const;

export type MatrixFilter = 'all' | 'aa' | 'aaa';

export const matrixCopy = {
  title: 'WCAG contrast matrix',
  axis: 'Rows are the foreground, columns the background',
  formula: 'W3C relative luminance · (L1 + 0.05) / (L2 + 0.05)',
  self: 'same colour',
  legend: [
    { id: 'aaa', label: 'AAA ≥ 7' },
    { id: 'aa', label: 'AA ≥ 4.5' },
    { id: 'fail', label: 'Fail' },
  ],
  filters: [
    { id: 'all', label: 'All pairs' },
    { id: 'aa', label: 'AA ≥ 4.5' },
    { id: 'aaa', label: 'AAA ≥ 7.0' },
  ] as const satisfies readonly { id: MatrixFilter; label: string }[],
} as const;

export type CheckId = 'normal' | 'large' | 'ui';

export const inspectorCopy = {
  title: 'Pinned pair check',
  swap: 'Flip FG / BG',
  foreground: 'Foreground',
  background: 'Background',
  hint: 'Select any cell in the matrix to pin that pair here.',
  on: 'on',
  checks: [
    { id: 'normal', label: 'Normal 16px', detail: 'AA 4.5 · AAA 7.0' },
    { id: 'large', label: 'Bold 18px', detail: 'large text 3:1' },
    { id: 'ui', label: 'UI border', detail: '3:1' },
  ] as const satisfies readonly { id: CheckId; label: string; detail: string }[],
  pass: 'Pass',
  fail: 'Fail',
  previewLabel: 'Preview',
  preview: {
    heading: 'Concourse lighting on night curve',
    body: 'Low-glare shift mode holds screen brightness and contrast steady from 22:00 to 05:00.',
    control: 'Apply profile',
  },
  simulated: 'Under simulation',
} as const;

export const specimen = {
  product: 'Beacon Ops UI',
  title: 'Night console specimen',
  buttons: { group: 'Controls', primary: 'Log shift note', secondary: 'Filter alerts', ghost: 'Snooze' },
  alert: {
    title: 'Shift log synced',
    body: 'Watch notes reached all operator consoles a moment ago.',
    action: 'Undo',
  },
  stat: {
    label: 'Open watch items',
    value: '184',
    delta: '+12%',
    caption: 'vs. last shift',
    legend: ['Routine', 'Watch', 'Escalated'],
    action: 'Open board',
  },
  input: { label: 'Sector callsign', value: 'Watch East-04', hint: 'Shown on every logged entry.' },
} as const;

export type TokenTab = 'css' | 'tailwind' | 'json';

export const exportCopy = {
  title: 'Export tokens',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download',
  tabs: [
    { id: 'css', label: 'CSS Variables', note: ':root custom properties' },
    { id: 'tailwind', label: 'Tailwind Config', note: 'Tailwind CSS 4 @theme block' },
    { id: 'json', label: 'Design Tokens JSON', note: 'Design Tokens (DTCG) module' },
  ] as const satisfies readonly { id: TokenTab; label: string; note: string }[],
  note: 'Exports always write the true ramp — colour-vision previews only change what is shown on screen.',
  saved: {
    title: 'Saved mixes',
    empty: 'No saved mixes yet. Use “Save mix” in the toolbar to keep a ramp in this browser.',
    limit: 'Stored in localStorage on this device, up to 12 mixes.',
    load: 'Load',
    remove: 'Delete',
    active: 'Active',
    on: 'on',
  },
} as const;

export const footer = {
  note: 'Ramps, WCAG ratios and colour-vision previews are computed locally in your browser. No account, no tracking.',
} as const;
