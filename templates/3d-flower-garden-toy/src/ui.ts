import {
  Camera,
  Check,
  HelpCircle,
  MousePointer2,
  RotateCcw,
  Wind,
  X,
  createIcons,
} from 'lucide';
import { content, FLOWER_SET, type FlowerSpec } from './content';
import { MAX_CLUMPS, type FlowerType, type GardenState } from './garden/instances';

interface UiCallbacks {
  onSelect: (type: FlowerType) => void;
  onWind: (wind: number) => void;
  onSnapshot: () => void;
  onReset: () => void;
}

const lucideIcons = { Camera, Check, HelpCircle, MousePointer2, RotateCcw, Wind, X };

function refreshIcons(): void {
  createIcons({
    icons: lucideIcons,
    attrs: {
      'stroke-width': 1.75,
      'aria-hidden': 'true',
    },
  });
}

function wordmark(): string {
  return `
    <svg class="wordmark-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M19 18C10 18 7 13 10 8c3-5 8-2 9 10Z" fill="var(--sun)" stroke="currentColor" stroke-width="1.5"/>
      <path d="M22 19c0-9 5-12 10-9 5 3 2 8-10 9Z" fill="var(--coral)" stroke="currentColor" stroke-width="1.5"/>
      <path d="M21 22c9 0 12 5 9 10-3 5-8 2-9-10Z" fill="var(--lavender)" stroke="currentColor" stroke-width="1.5"/>
      <path d="M18 21c0 9-5 12-10 9-5-3-2-8 10-9Z" fill="var(--petal-blue)" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="20" cy="20" r="3.5" fill="var(--cream)" stroke="currentColor" stroke-width="1.5"/>
    </svg>`;
}

function flowerGlyph(flower: FlowerSpec, index: number): string {
  const petals: string[] = [];
  if (index === 2) {
    for (let bell = 0; bell < 3; bell += 1) {
      const x = 10 + bell * 7;
      const y = 15 + (bell % 2) * 3;
      petals.push(`<path d="M${x - 3} ${y}h6l1 7-4 3-4-3Z" fill="${flower.petal}" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>`);
    }
  } else {
    const count = index === 0 ? 8 : index === 1 ? 6 : 8;
    for (let petal = 0; petal < count; petal += 1) {
      const angle = (petal / count) * 360;
      const length = index === 1 ? 8 : 10;
      const width = index === 1 ? 4.5 : index === 0 ? 2.4 : 3.3;
      petals.push(`<path d="M17 16C${17 - width} ${16 - length * 0.45} ${17 - width * 0.65} ${16 - length} 17 ${16 - length}C${17 + width * 0.65} ${16 - length} ${17 + width} ${16 - length * 0.45} 17 16Z" transform="rotate(${angle} 17 17)" fill="${flower.petal}" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/>`);
    }
  }
  return `
    <svg class="flower-glyph" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <path d="M17 18v13M17 25l-6-4M17 28l6-4" stroke="var(--moss)" stroke-width="1.5" stroke-linecap="round"/>
      ${petals.join('')}
      ${index === 2 ? '<path d="M17 8v8m0-4-7 3m7-3 7 3" stroke="var(--moss)" stroke-width="1.4" stroke-linecap="round"/>' : `<circle cx="17" cy="17" r="3.2" fill="var(--sun)" stroke="currentColor" stroke-width="1.2"/>`}
    </svg>`;
}

function helpContent(): string {
  return `
    <div class="dialog-body">
      <button class="dialog-close icon-button" type="button" data-close-dialog aria-label="${content.help.closeLabel}"><i data-lucide="x"></i></button>
      <h2 id="help-title">${content.help.title}</h2>
      <ol class="guide-list">
        ${content.help.items.map((item, index) => `
          <li>
            <span class="step-number" aria-hidden="true">${index + 1}</span>
            <div><h3>${item.title}</h3><p>${item.body}</p></div>
          </li>`).join('')}
      </ol>
      <p class="keyboard-note"><i data-lucide="mouse-pointer-2"></i><span>${content.help.keyboard}</span></p>
      <button class="primary-button full-button" type="button" data-close-dialog>${content.help.close}</button>
      <div class="help-credit"><a href="${content.credit.href}" target="_blank" rel="noreferrer">${content.credit.label}</a></div>
    </div>`;
}

function resetContent(): string {
  return `
    <div class="dialog-body">
      <button class="dialog-close icon-button" type="button" data-close-dialog aria-label="${content.reset.closeLabel}"><i data-lucide="x"></i></button>
      <h2 id="reset-title">${content.reset.title}</h2>
      <p class="reset-copy">${content.reset.body}</p>
      <div class="dialog-actions">
        <button class="secondary-button" type="button" data-close-dialog>${content.reset.cancel}</button>
        <button class="sun-button" type="button" data-confirm-reset>${content.reset.confirm}</button>
      </div>
    </div>`;
}

export class GardenUI {
  private readonly bloomCounter: HTMLElement;
  private readonly bloomStatus: HTMLElement;
  private readonly flowerButtons: HTMLButtonElement[];
  private readonly windInput: HTMLInputElement;
  private readonly windOutput: HTMLOutputElement;
  private readonly helpDialog: HTMLDialogElement;
  private readonly resetDialog: HTMLDialogElement;
  private readonly toastElement: HTMLElement;
  private readonly toastText: HTMLElement;
  private opener: HTMLElement | null = null;
  private toastTimer = 0;
  private toastHideTimer = 0;
  private toastId = 0;

  constructor(
    root: HTMLElement,
    private readonly state: GardenState,
    private readonly callbacks: UiCallbacks,
  ) {
    root.innerHTML = `
      <header class="topbar">
        <div class="wordmark">${wordmark()}<span>${content.brand}</span></div>
        <div class="top-actions">
          <div class="bloom-counter"><span class="bloom-status" data-bloom-status role="img"></span><span data-blooms></span></div>
          <button class="top-control" type="button" data-open-help aria-label="${content.labels.help}" title="${content.labels.help}"><i data-lucide="help-circle"></i><span class="top-button-label">${content.labels.help}</span></button>
          <button class="top-control" type="button" data-open-reset aria-label="${content.labels.reset}" title="${content.labels.reset}"><i data-lucide="rotate-ccw"></i><span class="top-button-label">${content.labels.reset}</span></button>
        </div>
      </header>
      <section class="intro" aria-labelledby="garden-headline">
        <p class="eyebrow">${content.gardenName}</p>
        <h1 id="garden-headline">${content.headline}</h1>
        <p class="intro-copy">${content.intro}</p>
      </section>
      <section class="dock" aria-label="${content.labels.controls}">
        <div class="flower-selectors" role="group" aria-label="${content.labels.flowers}">
          ${FLOWER_SET.map((flower, index) => `
            <button class="flower-button" type="button" data-flower="${index}" aria-pressed="${index === 0}" aria-label="${flower.name}, number ${index + 1}">
              ${flowerGlyph(flower, index)}
              <span class="flower-name">${flower.name}</span>
              <kbd aria-hidden="true">${index + 1}</kbd>
            </button>`).join('')}
        </div>
        <div class="wind-group">
          <label class="wind-label" for="garden-wind"><span>${content.labels.wind}</span><output data-wind-output for="garden-wind"></output></label>
          <div class="wind-input-row"><i data-lucide="wind"></i><input id="garden-wind" type="range" min="0" max="100" step="1" value="35" /></div>
        </div>
        <button class="snapshot-button" type="button" data-snapshot aria-label="${content.labels.snapshot}"><i data-lucide="camera"></i><span>${content.labels.snapshot}</span></button>
      </section>
      <a class="quiet-credit" href="${content.credit.href}" target="_blank" rel="noreferrer">${content.credit.label}</a>
      <div class="toast-region" aria-live="polite" aria-atomic="true">
        <div class="toast" hidden><span data-toast-icon><i data-lucide="check"></i></span><span data-toast-text></span></div>
      </div>
      <dialog class="garden-dialog help-dialog" data-help-dialog aria-labelledby="help-title">${helpContent()}</dialog>
      <dialog class="garden-dialog reset-dialog" data-reset-dialog aria-labelledby="reset-title">${resetContent()}</dialog>`;

    this.bloomCounter = root.querySelector('[data-blooms]') as HTMLElement;
    this.bloomStatus = root.querySelector('[data-bloom-status]') as HTMLElement;
    this.flowerButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-flower]'));
    this.windInput = root.querySelector('#garden-wind') as HTMLInputElement;
    this.windOutput = root.querySelector('[data-wind-output]') as HTMLOutputElement;
    this.helpDialog = root.querySelector('[data-help-dialog]') as HTMLDialogElement;
    this.resetDialog = root.querySelector('[data-reset-dialog]') as HTMLDialogElement;
    this.toastElement = root.querySelector('.toast') as HTMLElement;
    this.toastText = root.querySelector('[data-toast-text]') as HTMLElement;

    this.flowerButtons.forEach((button) => {
      button.addEventListener('click', () => {
        this.callbacks.onSelect(Number(button.dataset.flower) as FlowerType);
      });
    });
    this.windInput.addEventListener('input', () => this.callbacks.onWind(Number(this.windInput.value)));
    root.querySelector('[data-snapshot]')?.addEventListener('click', () => this.callbacks.onSnapshot());
    root.querySelector('[data-open-help]')?.addEventListener('click', (event) => {
      this.opener = event.currentTarget as HTMLElement;
      this.openDialog(this.helpDialog, 'help');
    });
    root.querySelector('[data-open-reset]')?.addEventListener('click', (event) => {
      this.opener = event.currentTarget as HTMLElement;
      this.openDialog(this.resetDialog, 'reset');
    });
    root.querySelector('[data-confirm-reset]')?.addEventListener('click', () => {
      this.callbacks.onReset();
      this.requestClose(this.resetDialog);
    });
    root.querySelectorAll<HTMLElement>('[data-close-dialog]').forEach((button) => {
      button.addEventListener('click', () => this.requestClose(button.closest('dialog') as HTMLDialogElement));
    });
    for (const dialog of [this.helpDialog, this.resetDialog]) {
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        this.requestClose(dialog);
      });
      dialog.addEventListener('close', () => this.onDialogClosed(dialog));
    }
    this.helpDialog.addEventListener('click', (event) => {
      if (event.target !== this.helpDialog) return;
      const bounds = this.helpDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
        this.requestClose(this.helpDialog);
      }
    });

    refreshIcons();
    this.update();
  }

  update(): void {
    this.bloomCounter.textContent = content.labels.blooms(this.state.clumps.length * 6);
    const isFull = this.state.clumps.length >= MAX_CLUMPS;
    const statusText = isFull ? content.labels.gardenFull : content.labels.gardenOpen;
    this.bloomStatus.dataset.full = String(isFull);
    this.bloomStatus.setAttribute('aria-label', statusText);
    this.bloomStatus.title = statusText;
    this.flowerButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === this.state.selectedFlower));
    });
    const windText = content.wind.value(this.state.wind);
    this.windOutput.value = windText;
    this.windInput.value = String(this.state.wind);
    this.windInput.setAttribute('aria-valuetext', windText);
    this.windInput.style.setProperty('--wind-progress', `${this.state.wind}%`);
  }

  showToast(message: string): void {
    window.clearTimeout(this.toastTimer);
    window.clearTimeout(this.toastHideTimer);
    this.toastId += 1;
    this.state.toast = { message, id: this.toastId };
    this.toastText.textContent = message;
    const isWarning = message === content.toasts.invalid || message === content.toasts.full || message === content.toasts.saveFailed;
    const iconHost = this.toastElement.querySelector('[data-toast-icon]') as HTMLElement;
    iconHost.innerHTML = `<i data-lucide="${isWarning ? 'mouse-pointer-2' : 'check'}"></i>`;
    refreshIcons();
    this.toastElement.hidden = false;
    this.toastElement.classList.remove('is-visible');
    requestAnimationFrame(() => this.toastElement.classList.add('is-visible'));
    this.toastTimer = window.setTimeout(() => {
      this.toastElement.classList.remove('is-visible');
      this.toastHideTimer = window.setTimeout(() => {
        this.toastElement.hidden = true;
        this.state.toast = null;
      }, 180);
    }, 2400);
  }

  private openDialog(dialog: HTMLDialogElement, kind: 'help' | 'reset'): void {
    if (dialog.open) return;
    dialog.classList.remove('is-closing');
    this.state[kind === 'help' ? 'helpOpen' : 'resetOpen'] = true;
    dialog.showModal();
  }

  private requestClose(dialog: HTMLDialogElement): void {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 160;
    window.setTimeout(() => {
      if (dialog.open) dialog.close();
      dialog.classList.remove('is-closing');
    }, delay);
  }

  private onDialogClosed(dialog: HTMLDialogElement): void {
    if (dialog === this.helpDialog) this.state.helpOpen = false;
    if (dialog === this.resetDialog) this.state.resetOpen = false;
    this.opener?.focus({ preventScroll: true });
  }
}
