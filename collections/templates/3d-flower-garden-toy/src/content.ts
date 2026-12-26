export const BRAND = 'Cog & Bloom';
export const MAKER = 'Cog & Bloom Atelier';
export const EXHIBIT_NAME = 'The Escapement Conservatory';

export interface FlowerSpec {
  readonly name: string;
  readonly shortName: string;
  readonly subLabel: string;
  readonly family: 'gear' | 'dome' | 'helix' | 'armillary';
  readonly petal: string;
  readonly accent: string;
  readonly stem: string;
}

export const FLOWER_SET: readonly [FlowerSpec, FlowerSpec, FlowerSpec, FlowerSpec] = [
  {
    name: 'Escapement Wheel',
    shortName: 'Gear',
    subLabel: '12-tooth brass · ruby pivot',
    family: 'gear',
    petal: '#C89B54',
    accent: '#C84B31',
    stem: '#4E6E8C',
  },
  {
    name: 'Porcelain Regulator',
    shortName: 'Bell',
    subLabel: 'Fluted glaze · wire stem',
    family: 'dome',
    petal: '#F3ECE0',
    accent: '#C89B54',
    stem: '#C46F45',
  },
  {
    name: 'Mainspring Coil',
    shortName: 'Coil',
    subLabel: '7-turn helix · 5-paddle fan',
    family: 'helix',
    petal: '#C46F45',
    accent: '#E3BE78',
    stem: '#C46F45',
  },
  {
    name: 'Orrery Armillary',
    shortName: 'Orrery',
    subLabel: 'Triple rings · amber core',
    family: 'armillary',
    petal: '#D8AE64',
    accent: '#E0913A',
    stem: '#8C6A34',
  },
];

export const palette = {
  espresso: '#171310',
  panel: '#211A15',
  panelRaised: '#2B221B',
  brass: '#C89B54',
  brassBright: '#E3BE78',
  copper: '#C46F45',
  porcelain: '#F3ECE0',
  bluedSteel: '#4E6E8C',
  ink: '#F1E7D6',
  muted: '#A8967F',
  hairline: '#473929',
  signal: '#D96B43',
  okLamp: '#C89B54',
  walnut: '#2B1F16',
  darkBronze: '#5E462A',
  ruby: '#C84B31',
  amber: '#E0913A',
} as const;

export const content = {
  pageTitle: `${BRAND} — The Escapement Conservatory`,
  brand: BRAND,
  brandUpper: 'COG & BLOOM',
  maker: MAKER,
  exhibitName: EXHIBIT_NAME,
  provenance: `${MAKER} · Procedural study`,
  instruction: 'Select a mechanism below, then click open dial space to mount a six-bloom cluster on the brass plinth.',
  sectionMechanism: '01 · MECHANISM',
  sectionDraft: '02 · WORKSHOP DRAFT',
  labels: {
    controls: 'Clockwork instrument cabinet',
    mechanisms: 'Choose a mechanism',
    help: 'Guide',
    reset: 'Reset',
    snapshot: 'Capture plate',
    draft: 'Draft',
    statusReady: 'Ready to assemble',
    statusFull: 'Plinth at capacity',
    hintChip: 'Drag to orbit · Scroll to zoom',
    countPair: (count: number) => `${String(count).padStart(2, '0')} / 720`,
    countMechanisms: (count: number) => `${count} / 720 mechanisms`,
    garden: 'Clockwork conservatory plinth. Use arrow keys to move the brass reticle ring, Enter or Space to assemble a cluster, and number keys 1 through 4 to select a mechanism.',
    fallbackTitle: 'Inspection lamp unlit',
    fallback: 'This clockwork conservatory needs WebGL. Enable hardware acceleration in a current browser to inspect the brass dial and mechanical blooms.',
  },
  wind: {
    ticks: ['Calm', 'Low', 'Cross', 'High'],
    activeIndex: (wind: number) => (wind === 0 ? 0 : wind < 35 ? 1 : wind < 70 ? 2 : 3),
    word: (wind: number) => {
      const words = ['Calm', 'Low draft', 'Cross-draft', 'High draft'];
      return words[wind === 0 ? 0 : wind < 35 ? 1 : wind < 70 ? 2 : 3];
    },
    percent: (wind: number) => `${wind}%`,
    value: (wind: number) => {
      const word = wind === 0 ? 'Calm' : wind < 35 ? 'Low draft' : wind < 70 ? 'Cross-draft' : 'High draft';
      return `${word} · ${wind}%`;
    },
  },
  toasts: {
    planted: 'Six mechanisms mounted on the dial.',
    invalid: 'Choose open dial space clear of other clusters.',
    full: 'Plinth at capacity. Reset to begin a fresh study.',
    saved: 'Specimen plate saved as a clean PNG.',
    saveFailed: 'Plate export failed. Please try again.',
    reset: 'Exhibit study restored to its original arrangement.',
  },
  help: {
    title: 'Horologist’s field guide',
    closeLabel: 'Close workshop guide',
    items: [
      { title: 'Pick a mechanism', body: 'Choose one of the four species in section 01, or press number keys 1–4.' },
      { title: 'Mount a cluster', body: 'Click or tap open space on the inner brass dial to place six blooms. Drag to orbit; scroll or pinch to zoom.' },
      { title: 'Adjust workshop draft', body: 'Slide Draft from Calm to High draft to set stems, coils, and brass rings swaying together.' },
      { title: 'Capture a specimen plate', body: 'Capture plate downloads a clean PNG of the 3D instrument only, without panels or reticle rings.' },
    ],
    keyboard: 'Keyboard: focus the dial canvas, then 1–4 select species, arrow keys move the brass reticle, and Enter or Space assembles.',
    close: 'Return to the workbench',
  },
  reset: {
    title: 'Clear the dial back to study one?',
    closeLabel: 'Close reset confirmation',
    body: `Your added clusters will be removed and ${EXHIBIT_NAME} will return to its original 15-cluster arrangement. Downloaded PNG plates remain on your device.`,
    cancel: 'Keep assembling',
    confirm: 'Reset dial',
  },
} as const;

export const snapshotFilename = 'cog-and-bloom-conservatory.png';
