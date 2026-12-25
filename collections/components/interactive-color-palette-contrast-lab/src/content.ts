// Every visible string, starter preset and link lives in this file, keyed by section,
// so the brand and the copy can be swapped without touching a component.
import type { Cvd } from './lib/color/cvd';
import type { RampParams } from './lib/color/ramp';

export const brand = {
  name: 'ChromaGrid',
  documentTitle: 'ChromaGrid — OKLCH Color Palette & WCAG Contrast Lab',
  homeLabel: 'ChromaGrid — jump to the ramp',
} as const;

export interface Preset extends RampParams {
  name: string;
}

/** Five curated starters. The first one is the ramp the page opens with. */
export const presets: readonly Preset[] = [
  { name: 'Studio Indigo', hue: 264, chroma: 0.2, spread: 0.76, shift: -6 },
  { name: 'Forest Sage', hue: 150, chroma: 0.1, spread: 0.68, shift: 10 },
  { name: 'Vermilion Ink', hue: 32, chroma: 0.17, spread: 0.7, shift: -10 },
  { name: 'Amber Terracotta', hue: 55, chroma: 0.13, spread: 0.7, shift: -14 },
  { name: 'Slate Cobalt', hue: 256, chroma: 0.13, spread: 0.7, shift: -4 },
];

/** Name used once the sliders leave every preset. */
export const customName = 'Custom ramp';

export const header = {
  presetsLabel: 'Starter presets',
  cvdLabel: 'Colour vision simulation',
  save: 'Save palette',
  saved: 'Saved',
  export: 'Export Tokens',
} as const;

export const cvdModes: readonly { id: Cvd; label: string; description: string }[] = [
  { id: 'normal', label: 'Normal', description: 'Trichromatic vision — no simulation' },
  { id: 'protanopia', label: 'Protanopia', description: 'No L cones: reds darken and blend into greens' },
  { id: 'deuteranopia', label: 'Deuteranopia', description: 'No M cones: reds and greens are confused' },
  { id: 'tritanopia', label: 'Tritanopia', description: 'No S cones: blues and greens are confused' },
  { id: 'mono', label: 'Mono', description: 'Lightness only — no hue information' },
];

export const ramp = {
  copyHint: 'Click any swatch to copy HEX',
  onWhite: 'W',
  onBlack: 'B',
} as const;

export const sliderCopy = {
  title: 'Curve controls',
  scaleName: 'Scale name',
  reset: 'Reset',
  hue: { label: 'Base hue', hint: 'Hue of step 500' },
  chroma: { label: 'Peak chroma', hint: 'Chroma at step 500' },
  spread: { label: 'Lightness contrast spread', hint: 'Lightness distance, step 50 → 950' },
  shift: { label: 'Warm / cool hue shift', hint: 'Hue drift, step 50 → 950' },
} as const;

export const curveCopy = {
  title: 'Lightness × chroma',
  slice: 'sRGB gamut at',
  lightness: 'Lightness',
  chroma: 'Chroma',
} as const;

export type MatrixFilter = 'all' | 'aa' | 'aaa';

export const matrixCopy = {
  title: 'Contrast matrix',
  axis: 'Rows are the foreground, columns the background',
  formula: 'W3C relative luminance · (L1 + 0.05) / (L2 + 0.05)',
  self: 'same colour',
  legend: [
    { id: 'aaa', label: 'AAA ≥ 7' },
    { id: 'aa', label: 'AA ≥ 4.5' },
    { id: 'fail', label: 'Fail' },
  ],
  filters: [
    { id: 'all', label: 'Show All' },
    { id: 'aa', label: 'Passing AA ≥ 4.5' },
    { id: 'aaa', label: 'Passing AAA ≥ 7.0' },
  ] as const satisfies readonly { id: MatrixFilter; label: string }[],
} as const;

export type CheckId = 'normal' | 'large' | 'ui';

export const inspectorCopy = {
  title: 'Pair inspector',
  swap: 'Swap FG / BG',
  foreground: 'Foreground',
  background: 'Background',
  hint: 'Click any matrix cell to pin that pair here.',
  on: 'on',
  checks: [
    { id: 'normal', label: 'Normal 16px', detail: 'AA 4.5 · AAA 7.0' },
    { id: 'large', label: 'Bold 18px', detail: 'large text 3:1' },
    { id: 'ui', label: 'UI border', detail: '3:1' },
  ] as const satisfies readonly { id: CheckId; label: string; detail: string }[],
  pass: 'Pass',
  fail: 'Fail',
  previewLabel: 'Live preview',
  preview: {
    heading: 'Notes sync across devices',
    body: 'Fieldnote saves as you type and syncs to the workspace, so the draft you left at your desk is the one you open on the train.',
    control: 'Review changes',
  },
  simulated: 'As seen under',
} as const;

export const specimen = {
  product: 'Fieldnote UI',
  title: 'Live specimen',
  buttons: { group: 'Buttons', primary: 'New note', secondary: 'Duplicate', ghost: 'Archive' },
  alert: {
    title: 'All changes saved',
    body: 'Your notes synced to the workspace a moment ago.',
    action: 'Undo',
  },
  stat: {
    label: 'Weekly active notes',
    value: '12,480',
    delta: '+8.2%',
    caption: 'vs. previous week',
    legend: ['Personal', 'Shared', 'Archived'],
    action: 'View report',
  },
  input: { label: 'Workspace name', value: 'Studio North', hint: 'Shown on every shared note.' },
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
  note: 'Exports always write the true palette — the colour-vision preview only changes what is displayed.',
  saved: {
    title: 'Saved palettes',
    empty: 'Nothing saved yet. Use “Save palette” in the toolbar to keep a ramp in this browser.',
    limit: 'Kept in localStorage on this device, up to 12 palettes.',
    load: 'Load',
    remove: 'Delete',
    active: 'Active',
    on: 'on',
  },
} as const;

export const footer = {
  note: 'Ramps, WCAG ratios and colour-vision previews are computed locally in your browser.',
  credit: {
    label: 'Template by VibeFather',
    href: 'https://vibefather.ai/t/interactive-color-palette-contrast-lab',
  },
} as const;
