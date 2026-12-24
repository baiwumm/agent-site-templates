import type { CanvasTone, DampingMode, PlateDefinition } from './types/compare';

/**
 * Single source of truth for brand settings, palette, artwork pair metadata and
 * every visible UI string. Re-skin the studio or swap copy here without touching
 * component markup. No calendar years are rendered anywhere in the UI.
 */
export const content = {
  brand: 'Casa Meridiana',
  meta: {
    documentTitle: 'Casa Meridiana — Editorial Before & After Compare Slider',
    description:
      'A museum-framed 16:10 before/after comparison stage on warm alabaster with code-drawn architectural studies, spring-smoothed scrubbing, keyboard precision and soft vernier audio detents.',
  },

  initialSplit: 48,
  minSplit: 3,
  maxSplit: 97,
  homeSplit: 5,
  endSplit: 95,
  resetSplit: 50,
  detentStep: 5,

  palette: {
    alabaster: '#F4F2EC',
    mountIvory: '#FAF9F5',
    hairline: '#E1DCD0',
    espresso: '#1C1917',
    limestone: '#78716C',
    blueprintSlate: '#16202E',
    travertineOchre: '#C89B63',
    terracotta: '#B86B4B',
    twilightIndigo: '#1E2B48',
    glassWhite: '#FFFFFF',
  },

  canvasTones: [
    { id: 'alabaster', label: 'Alabaster', hex: '#F4F2EC', swatch: '#F4F2EC' },
    { id: 'linen', label: 'Warm Linen', hex: '#EAE5DA', swatch: '#EAE5DA' },
    { id: 'dark', label: 'Gallery Dark', hex: '#121210', swatch: '#121210' },
  ] satisfies Array<{ id: CanvasTone; label: string; hex: string; swatch: string }>,

  dampingModes: [
    { id: 'silky', label: 'Silky' },
    { id: 'snappy', label: 'Snappy' },
    { id: 'direct', label: 'Direct' },
  ] satisfies Array<{ id: DampingMode; label: string }>,

  plates: [
    {
      id: 'pavilion',
      index: '01',
      code: 'PL-01',
      title: 'Blueprint to Sunlit Pavilion',
      tabLabel: 'Pavilion',
      beforeLabel: 'CAD DRAFT',
      afterLabel: 'TRAVERINE',
      summary:
        'Orthographic slate-blue drafting plan beside a sun-washed travertine colonnade pavilion, cypress trees and reflecting pool.',
    },
    {
      id: 'beacon',
      index: '02',
      code: 'PL-02',
      title: 'Flat Log to Golden Print',
      tabLabel: 'Coast Grade',
      beforeLabel: 'LOG FLAT',
      afterLabel: 'FILM PRINT',
      summary:
        'Desaturated low-contrast log-curve coastal beacon and cliff bay beside a warm amber-ochre and Prussian cerulean film grade with fine grain.',
    },
    {
      id: 'ridge',
      index: '03',
      code: 'PL-03',
      title: 'Alpine Noon to Blue Hour',
      tabLabel: 'Ridge Light',
      beforeLabel: 'MIDDAY',
      afterLabel: 'TWILIGHT',
      summary:
        'Crisp midday alpine cedar-and-glass ridge house against clear azure sky beside an indigo blue-hour elevation with glowing tungsten interiors.',
    },
  ] satisfies PlateDefinition[],

  slider: {
    ariaLabel: 'Before and after comparison divider',
    keyboardHint: 'Fine scrub',
    resetAriaLabel: 'Center divider at fifty percent',
  },

  chrome: {
    soundOnLabel: 'Mute vernier ticks',
    soundOffLabel: 'Unmute vernier ticks',
    soundOnShort: 'Sound on',
    soundOffShort: 'Muted',
    controlsLabel: 'Controls',
    codeLabel: 'Code',
  },

  controls: {
    title: 'Stage controls',
    subtitle: 'Fine-tune scrub physics and gallery finish.',
    dampingLabel: 'Spring damping',
    pillsLabel: 'Readout pills',
    pillsShown: 'Shown',
    pillsHidden: 'Hidden',
    canvasLabel: 'Stage canvas',
    actionsLabel: 'Quick actions',
    autoSweep: 'Auto Sweep',
    autoSweepActive: 'Sweeping…',
    resetSplit: 'Reset 50%',
    creditPrefix: 'Concept inspired by',
    creditLabel: 'VibeFather',
    creditUrl: 'https://vibefather.ai/t/editorial-before-after-compare-slider',
  },

  codeDrawer: {
    eyebrow: 'EXPORT · REACT + TAILWIND',
    title: 'EditorialCompareSlider.tsx',
    description:
      'Self-contained TSX component with spring physics, pointer capture, keyboard scrubbing and vernier tick callbacks. No external imports beyond React.',
    copyLabel: 'Copy TSX',
    copiedLabel: 'Copied TSX',
    copyFailedLabel: 'Select & copy',
    closeLabel: 'Close code drawer',
    settingsPrefix: 'Includes current settings:',
    usageHeading: 'USAGE EXAMPLE',
    fileFooter: 'Drop this file into your components folder. Pass any two React nodes as before and after.',
  },
} as const;
