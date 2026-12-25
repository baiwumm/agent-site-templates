import type { CanvasTone, DampingMode, PlateDefinition } from './types/compare';

/**
 * ProofPress — single source of truth for press branding, ink recipes, proof
 * metadata and UI strings. All artwork pairs are drawn from shared geometry in
 * PrintArtworks.tsx so Before and After align to the exact pixel.
 */
export const content = {
  brand: 'ProofPress',
  benchCode: 'PRESS BENCH 04',
  paperStock: '250 GSM COTTON RAG',
  meta: {
    documentTitle: 'ProofPress — Letterpress & Riso Plate Compare Slider',
    description:
      'A printmaker proofing bench comparing ink key blocks against spot-colour overprints: three code-drawn plate pairs, spring-smoothed scrubbing, ruler detents and procedural press ticks.',
  },

  initialSplit: 50,
  minSplit: 2,
  maxSplit: 98,
  homeSplit: 4,
  endSplit: 96,
  resetSplit: 50,
  detentStep: 5,

  canvasTones: [
    { id: 'walnut', label: 'Press Walnut', hex: '#211D19', swatch: '#211D19' },
    { id: 'charcoal', label: 'Inked Steel', hex: '#15171A', swatch: '#15171A' },
    { id: 'kraft', label: 'Kraft Board', hex: '#A88962', swatch: '#A88962' },
  ] satisfies Array<{ id: CanvasTone; label: string; hex: string; swatch: string }>,

  dampingModes: [
    { id: 'silky', label: 'Damped' },
    { id: 'snappy', label: 'Tight' },
    { id: 'direct', label: 'Direct' },
  ] satisfies Array<{ id: DampingMode; label: string }>,

  plates: [
    {
      id: 'fern',
      index: '01',
      code: 'PP-101',
      title: 'Key Block to Three-Ink Overprint',
      tabLabel: 'Shade Fern',
      beforeLabel: 'KEY BLOCK',
      afterLabel: '3-INK RISO',
      inks: ['#231F1B', '#2F6B4F', '#D84B2A'],
      coverageLeft: '#3B332A',
      coverageRight: '#2F6B4F',
      pressNote: 'Black key plate + moss, vermilion and ochre spot drums on unbleached cotton rag.',
      summary:
        'Engraved carbon-black botanical key block beside a three-colour risograph overprint of the same fern frond and lantern seedpods.',
    },
    {
      id: 'koi',
      index: '02',
      code: 'PP-102',
      title: 'Sumi Linework to Indigo Pond',
      tabLabel: 'Pond Koi',
      beforeLabel: 'SUMI KEY',
      afterLabel: 'INDIGO POND',
      inks: ['#1B1713', '#E4572E', '#2B5B8A'],
      coverageLeft: '#5B4F43',
      coverageRight: '#2B5B8A',
      pressNote: 'Sumi woodblock key lines over a flooded indigo ground with vermilion and uninked reserve.',
      summary:
        'Carved sumi-ink koi and concentric ripples on pale paper beside a flooded indigo pond with vermilion and ivory overprinted koi.',
    },
    {
      id: 'pass',
      index: '03',
      code: 'PP-103',
      title: 'Survey Plate to Ridge Overprint',
      tabLabel: 'Post Route',
      beforeLabel: 'SURVEY PLATE',
      afterLabel: 'RELIEF PRINT',
      inks: ['#231F1B', '#C95B38', '#5F7F62'],
      coverageLeft: '#3B332A',
      coverageRight: '#C95B38',
      pressNote: 'Copperplate contour survey + slate blue, pine, ochre and terracotta relief pass.',
      summary:
        'Engraved contour survey with switchback postal trail beside a flat spot-colour relief print of the same mountain pass.',
    },
  ] satisfies PlateDefinition[],

  slider: {
    ariaLabel: 'Ink registration divider',
    keyboardHint: 'Nudge registration',
    resetAriaLabel: 'Center registration rule at fifty percent',
  },

  chrome: {
    soundOnLabel: 'Mute press detents',
    soundOffLabel: 'Unmute press detents',
    soundOnShort: 'Press ticks on',
    soundOffShort: 'Muted',
    controlsLabel: 'Controls',
    codeLabel: 'Code',
  },

  controls: {
    title: 'Press settings',
    subtitle: 'Adjust carriage spring and docket display.',
    dampingLabel: 'Carriage spring',
    pillsLabel: 'Plate tags',
    pillsShown: 'Stamped',
    pillsHidden: 'Clean',
    canvasLabel: 'Bench surface',
    actionsLabel: 'Press bed actions',
    autoSweep: 'Pull proof',
    autoSweepActive: 'Pulling…',
    resetSplit: 'Register 50%',
    specLabel: 'Paper stock',
  },

  codeDrawer: {
    eyebrow: 'PRESS EXPORT · REACT + TAILWIND',
    title: 'RegistrationCompareSlider.tsx',
    description:
      'Self-contained TSX compare component with spring physics, pointer capture, keyboard nudge, vernier ruler and press-tick audio callbacks. Depends only on React.',
    copyLabel: 'Copy TSX',
    copiedLabel: 'Copied TSX',
    copyFailedLabel: 'Select & copy',
    closeLabel: 'Close code drawer',
    settingsPrefix: 'Includes current press settings:',
    usageHeading: 'PRESS BED WIRING',
    fileFooter: 'Drop into your components folder and pass any two aligned React nodes as before and after.',
  },
} as const;
