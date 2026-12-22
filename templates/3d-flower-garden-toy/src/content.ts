export const BRAND = 'Meadowmint';
export const GARDEN_NAME = 'Wanderlight Meadow';
export const HEADLINE = 'Plant a little joy.';

export interface FlowerSpec {
  readonly name: string;
  readonly family: 'radial' | 'cup' | 'bell' | 'star';
  readonly petal: string;
  readonly center: string;
}

export const FLOWER_SET: readonly [FlowerSpec, FlowerSpec, FlowerSpec, FlowerSpec] = [
  { name: 'Daisy', family: 'radial', petal: '#FFFDF4', center: '#F2C14E' },
  { name: 'Tulip', family: 'cup', petal: '#E78072', center: '#F2C14E' },
  { name: 'Bluebell', family: 'bell', petal: '#9B8AC4', center: '#F2C14E' },
  { name: 'Cosmos', family: 'star', petal: '#82B6C9', center: '#F2C14E' },
];

export const palette = {
  sky: '#DDEDE6',
  cream: '#FFFDF4',
  ink: '#1F342B',
  moss: '#526C59',
  meadow: '#84A96B',
  soil: '#8A6A4F',
  sun: '#F2C14E',
} as const;

export const content = {
  pageTitle: `${BRAND} — an interactive flower garden`,
  brand: BRAND,
  gardenName: GARDEN_NAME,
  headline: HEADLINE,
  intro: `Pick a flower, then click or tap the grass to grow your own little corner of ${GARDEN_NAME}.`,
  labels: {
    controls: 'Garden controls',
    flowers: 'Choose a flower',
    help: 'How to play',
    reset: 'Reset meadow',
    snapshot: 'Snapshot',
    wind: 'Wind',
    blooms: (count: number) => `${count} blooms`,
    gardenOpen: 'Open for planting',
    gardenFull: 'Meadow full',
    garden: 'Interactive flower garden. Use arrow keys to move the planting ring, Enter or Space to plant, and number keys 1 through 4 to choose a flower.',
    fallback: 'This garden needs WebGL. Try a current browser with hardware acceleration enabled.',
  },
  wind: {
    words: ['Still', 'Light', 'Breezy', 'Gusty'],
    value: (wind: number) => {
      const word = wind === 0 ? 'Still' : wind < 35 ? 'Light' : wind < 70 ? 'Breezy' : 'Gusty';
      return `${word} · ${wind}%`;
    },
  },
  toasts: {
    planted: 'Six new blooms, just for you.',
    invalid: 'Plant on an open patch of grass.',
    full: 'Your meadow is full. Reset to begin again.',
    saved: 'Garden saved as a PNG.',
    saveFailed: 'The snapshot could not be saved. Try again.',
    reset: 'A fresh meadow is ready.',
  },
  help: {
    title: 'A field guide',
    closeLabel: 'Close field guide',
    items: [
      { title: 'Choose a bloom', body: 'Pick one of the four flowers in the garden dock.' },
      { title: 'Plant a clump', body: 'Click or tap open grass. Drag to orbit; scroll or pinch to zoom.' },
      { title: 'Change the weather', body: 'Move Wind from Still to Gusty. Your flowers lean together.' },
      { title: 'Keep a postcard', body: 'Snapshot downloads only the garden, without the controls.' },
    ],
    keyboard: 'Keyboard: 1–4 choose flowers, arrow keys move the planting ring, Enter plants.',
    close: 'Back to the meadow',
  },
  reset: {
    title: 'Start this meadow over?',
    closeLabel: 'Close reset confirmation',
    body: `Your planted clumps will be replaced by the original ${GARDEN_NAME}. Downloaded snapshots stay on your device.`,
    cancel: 'Keep gardening',
    confirm: 'Reset meadow',
  },
  credit: {
    label: 'Template by VibeFather',
    href: 'https://vibefather.ai/t/3d-flower-garden-toy',
  },
} as const;

export const snapshotFilename = `${BRAND.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-garden.png`;
