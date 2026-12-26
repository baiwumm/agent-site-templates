import './fonts';
import './style.css';
import { content, snapshotFilename } from './content';
import { Garden, type PlantResult } from './garden/Garden';
import { GardenInteractions } from './garden/interactions';
import { downloadGardenSnapshot } from './garden/snapshot';
import type { FlowerType, GardenState } from './garden/instances';
import { GardenUI } from './ui';

document.title = content.pageTitle;

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Application root is missing.');

app.innerHTML = `
  <canvas class="garden-canvas" tabindex="0" aria-label="${content.labels.garden}"></canvas>
  <div class="interface-root"></div>`;

const canvas = app.querySelector<HTMLCanvasElement>('canvas');
const interfaceRoot = app.querySelector<HTMLElement>('.interface-root');
if (!canvas || !interfaceRoot) throw new Error('Instrument stage could not be created.');

const state: GardenState = {
  selectedFlower: 0,
  wind: 25,
  clumps: [],
  camera: { position: [11, 15, 18], target: [0, 0.55, 0] },
  helpOpen: false,
  resetOpen: false,
  toast: null,
};

let garden: Garden | null = null;
let interactions: GardenInteractions | null = null;
let savingSnapshot = false;

function handlePlant(result: PlantResult): void {
  if (result === 'planted') {
    ui.update();
    ui.showToast(content.toasts.planted);
  } else if (result === 'full') {
    ui.showToast(content.toasts.full);
  } else {
    ui.showToast(content.toasts.invalid);
  }
}

function handleSelect(type: FlowerType): void {
  state.selectedFlower = type;
  ui.update();
}

async function handleSnapshot(): Promise<void> {
  const activeGarden = garden;
  const activeInteractions = interactions;
  if (!activeGarden || !activeInteractions || savingSnapshot) return;
  savingSnapshot = true;
  const cursorWasVisible = activeInteractions.hideCursorForSnapshot();
  try {
    await downloadGardenSnapshot(
      activeGarden.renderer,
      snapshotFilename,
      () => activeGarden.renderCaptureFrame(),
      () => activeGarden.restoreLiveFrame(),
    );
    ui.showToast(content.toasts.saved);
  } catch {
    ui.showToast(content.toasts.saveFailed);
  } finally {
    activeInteractions.restoreCursorAfterSnapshot(cursorWasVisible);
    savingSnapshot = false;
  }
}

const ui = new GardenUI(interfaceRoot, state, {
  onSelect: handleSelect,
  onWind: (wind) => {
    garden?.setWind(wind);
    ui.update();
  },
  onSnapshot: () => {
    void handleSnapshot();
  },
  onReset: () => {
    if (!garden) return;
    garden.reset();
    ui.update();
    ui.showToast(content.toasts.reset);
  },
});

try {
  garden = new Garden(canvas, state);
} catch {
  garden = null;
  canvas.remove();
  const fallback = document.createElement('section');
  fallback.className = 'webgl-fallback';
  fallback.setAttribute('role', 'status');
  fallback.innerHTML = `
    <svg class="fallback-emblem" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
      <circle cx="32" cy="32" r="19"/>
      <circle cx="32" cy="32" r="7" fill="var(--ruby)"/>
      <path d="M32 7v7M32 50v7M7 32h7M50 32h7M14.3 14.3l5 5M44.7 44.7l5 5M49.7 14.3l-5 5M19.3 44.7l-5 5"/>
    </svg>
    <p class="fallback-kicker">COG &amp; BLOOM · WEBGL REQUIRED</p>
    <h2>${content.labels.fallbackTitle}</h2>
    <p>${content.labels.fallback}</p>`;
  app.prepend(fallback);
}

if (garden) {
  interactions = new GardenInteractions(garden, canvas, {
    onPlant: handlePlant,
    onSelect: handleSelect,
  });
  garden.start();
}

ui.update();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    interactions?.dispose();
    garden?.dispose();
  });
}
