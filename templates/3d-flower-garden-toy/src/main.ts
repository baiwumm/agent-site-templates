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
  <canvas class="garden-canvas" tabindex="0" aria-label="${content.labels.garden}">${content.labels.fallback}</canvas>
  <div class="interface-root"></div>`;

const canvas = app.querySelector<HTMLCanvasElement>('canvas');
const interfaceRoot = app.querySelector<HTMLElement>('.interface-root');
if (!canvas || !interfaceRoot) throw new Error('Garden stage could not be created.');

const state: GardenState = {
  selectedFlower: 0,
  wind: 35,
  clumps: [],
  camera: { position: [10, 8.5, 12], target: [0, 0.7, 0] },
  helpOpen: false,
  resetOpen: false,
  toast: null,
};

let garden: Garden;
let interactions: GardenInteractions;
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
  garden.state.selectedFlower = type;
  ui.update();
}

async function handleSnapshot(): Promise<void> {
  if (savingSnapshot) return;
  savingSnapshot = true;
  const cursorWasVisible = interactions.hideCursorForSnapshot();
  try {
    await downloadGardenSnapshot(garden.renderer, snapshotFilename, () => garden.renderOnce());
    ui.showToast(content.toasts.saved);
  } catch {
    ui.showToast(content.toasts.saveFailed);
  } finally {
    interactions.restoreCursorAfterSnapshot(cursorWasVisible);
    savingSnapshot = false;
  }
}

const ui = new GardenUI(interfaceRoot, state, {
  onSelect: handleSelect,
  onWind: (wind) => {
    garden.setWind(wind);
    ui.update();
  },
  onSnapshot: handleSnapshot,
  onReset: () => {
    garden.reset();
    ui.update();
    ui.showToast(content.toasts.reset);
  },
});

try {
  garden = new Garden(canvas, state);
} catch {
  canvas.remove();
  const fallback = document.createElement('p');
  fallback.className = 'webgl-fallback';
  fallback.textContent = content.labels.fallback;
  app.prepend(fallback);
  throw new Error(content.labels.fallback);
}

interactions = new GardenInteractions(garden, canvas, {
  onPlant: handlePlant,
  onSelect: handleSelect,
});

ui.update();
garden.start();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    interactions.dispose();
    garden.dispose();
  });
}
