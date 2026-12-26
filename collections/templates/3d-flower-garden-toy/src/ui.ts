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
import { FLOWERS_PER_CLUMP, MAX_CLUMPS, type FlowerType, type GardenState } from './garden/instances';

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

function gearOutlinePath(cx: number, cy: number, rootRadius: number, tipRadius: number, teeth: number): string {
  const pitch = (Math.PI * 2) / teeth;
  const commands: string[] = [];
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const base = tooth * pitch;
    const stops: Array<[number, number]> = [
      [0, rootRadius],
      [0.18, tipRadius],
      [0.38, tipRadius],
      [0.56, rootRadius],
    ];
    for (const [fraction, radius] of stops) {
      const angle = base + fraction * pitch - Math.PI / 2;
      const x = (cx + Math.cos(angle) * radius).toFixed(2);
      const y = (cy + Math.sin(angle) * radius).toFixed(2);
      commands.push(`${tooth === 0 && fraction === 0 ? 'M' : 'L'}${x} ${y}`);
    }
  }
  return `${commands.join(' ')} Z`;
}

function atelierEmblem(className: string): string {
  return `
    <svg class="${className}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="${gearOutlinePath(20, 20, 13.2, 17.4, 12)}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="rgb(200 155 84 / 12%)"/>
      <circle cx="20" cy="20" r="10.2" stroke="currentColor" stroke-width="1.2"/>
      <path d="M20 9.8v6.4M20 23.8v6.4M9.8 20h6.4M23.8 20h6.4" stroke="currentColor" stroke-width="1.1" opacity="0.75"/>
      <circle cx="20" cy="20" r="3.6" fill="var(--ruby)" stroke="currentColor" stroke-width="1.2"/>
    </svg>`;
}

function flowerGlyph(flower: FlowerSpec, index: number): string {
  const familyAttr = `data-glyph="${flower.family}"`;
  if (index === 0) {
    return `
      <svg class="mechanism-glyph" ${familyAttr} viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="${gearOutlinePath(18, 15, 8.4, 11.2, 12)}"/>
        <circle cx="18" cy="15" r="6"/>
        <circle cx="18" cy="15" r="2.3" fill="var(--ruby)" stroke="none"/>
        <path d="M18 26.2v6.8M14.5 33h7"/>
      </svg>`;
  }
  if (index === 1) {
    return `
      <svg class="mechanism-glyph" ${familyAttr} viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15.5 6.5h5l1 2h-7l1-2Z"/>
        <path d="M6.5 23.5C7.5 14 12 8.5 18 8.5s10.5 5.5 11.5 15"/>
        <path d="M6.5 23.5c1.6 2.3 3.8 2.3 5.5 0 1.6 2.3 3.8 2.3 5.5 0 1.6 2.3 3.8 2.3 5.5 0 1.6 2.3 3.8 2.3 5.5 0" />
        <path d="M12.5 11.5c-1.4 3.6-2.1 7.6-2.3 12M23.5 11.5c1.4 3.6 2.1 7.6 2.3 12M18 8.8v15"/>
        <path d="M18 24.5v8.5M18 29c-2.6 0-4-1.4-3.4-2.8M18 29c2.6 0 4-1.4 3.4-2.8" opacity="0.85"/>
      </svg>`;
  }
  if (index === 2) {
    const blades = [0, 72, 144, 216, 288]
      .map((angle) => `<ellipse cx="23.5" cy="10.5" rx="4.6" ry="1.85" transform="rotate(${angle} 18 10.5)"/>`)
      .join('');
    return `
      <svg class="mechanism-glyph" ${familyAttr} viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11.5 33c-3.4-1.5 16.4-3.2 13-4.8-3.4-1.6-13 0-9.6-1.7 3.4-1.7 13-2.1 9.6-3.8-3.4-1.6-12-0.6-8.6-2.2"/>
        ${blades}
        <circle cx="18" cy="10.5" r="2" fill="var(--brass)" stroke="currentColor"/>
      </svg>`;
  }
  return `
    <svg class="mechanism-glyph" ${familyAttr} viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="18" cy="16.5" rx="11.2" ry="4.1" transform="rotate(-14 18 16.5)"/>
      <ellipse cx="18" cy="16.5" rx="9.6" ry="4" transform="rotate(54 18 16.5)"/>
      <ellipse cx="18" cy="16.5" rx="8.2" ry="3.3" transform="rotate(-52 18 16.5)"/>
      <path d="M15.5 4.5l5 24M18 29v3.5M14 32.5h8" opacity="0.85"/>
      <circle cx="18" cy="16.5" r="2.6" fill="var(--amber)" stroke="currentColor"/>
    </svg>`;
}

function helpContent(): string {
  return `
    <div class="dialog-body">
      <button class="dialog-close icon-button" type="button" data-close-dialog aria-label="${content.help.closeLabel}"><i data-lucide="x"></i></button>
      <p class="dialog-kicker">COG &amp; BLOOM · FIELD NOTES</p>
      <h2 id="help-title">${content.help.title}</h2>
      <ol class="guide-list">
        ${content.help.items.map((item, index) => `
          <li>
            <span class="step-number" aria-hidden="true">0${index + 1}</span>
            <div><h3>${item.title}</h3><p>${item.body}</p></div>
          </li>`).join('')}
      </ol>
      <p class="keyboard-note"><i data-lucide="mouse-pointer-2"></i><span>${content.help.keyboard}</span></p>
      <button class="capture-button full-button" type="button" data-close-dialog>${content.help.close}</button>
    </div>`;
}

function resetContent(): string {
  return `
    <div class="dialog-body">
      <button class="dialog-close icon-button" type="button" data-close-dialog aria-label="${content.reset.closeLabel}"><i data-lucide="x"></i></button>
      <p class="dialog-kicker">INSTRUMENT RESET</p>
      <h2 id="reset-title">${content.reset.title}</h2>
      <p class="reset-copy">${content.reset.body}</p>
      <div class="dialog-actions">
        <button class="secondary-button" type="button" data-close-dialog>${content.reset.cancel}</button>
        <button class="copper-button" type="button" data-confirm-reset>${content.reset.confirm}</button>
      </div>
    </div>`;
}

export class GardenUI {
  private readonly counterNodes: HTMLElement[];
  private readonly statusCounters: HTMLElement[];
  private readonly statusText: HTMLElement;
  private readonly statusDot: HTMLElement;
  private readonly flowerButtons: HTMLButtonElement[];
  private readonly windInput: HTMLInputElement;
  private readonly windPercent: HTMLElement;
  private readonly windWord: HTMLElement;
  private readonly windTicks: HTMLElement[];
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
      <aside class="cabinet" aria-label="${content.labels.controls}">
        <span class="cabinet-corner corner-tl" aria-hidden="true"></span>
        <span class="cabinet-corner corner-tr" aria-hidden="true"></span>
        <span class="cabinet-corner corner-bl" aria-hidden="true"></span>
        <span class="cabinet-corner corner-br" aria-hidden="true"></span>
        <div class="cabinet-scroll">
          <header class="cabinet-masthead">
            <div class="brand-row">${atelierEmblem('brand-emblem')}<span class="brand-label">${content.brandUpper}</span><span class="brand-plate">NO. 04</span></div>
            <h1 class="exhibit-title">${content.exhibitName}</h1>
            <p class="workshop-intro">${content.instruction}</p>
          </header>

          <section class="cabinet-section mechanism-section" aria-label="${content.labels.mechanisms}">
            <div class="section-heading">
              <span class="section-kicker">${content.sectionMechanism}</span>
              <span class="section-counter" data-cabinet-counter>${content.labels.countPair(0)}</span>
            </div>
            <div class="mechanism-list" role="group" aria-label="${content.labels.mechanisms}">
              ${FLOWER_SET.map((spec, index) => `
                <button class="mechanism-row" type="button" data-flower="${index}" aria-pressed="${index === 0}" aria-label="${spec.name}, number ${index + 1}">
                  ${flowerGlyph(spec, index)}
                  <span class="mechanism-copy">
                    <span class="mechanism-name">${spec.name}</span>
                    <span class="mechanism-sub">${spec.subLabel}</span>
                  </span>
                  <span class="mechanism-short" aria-hidden="true">${spec.shortName}</span>
                  <span class="mechanism-right" aria-hidden="true">
                    <kbd class="mechanism-key">${index + 1}</kbd>
                    <span class="mechanism-indicator"></span>
                  </span>
                </button>`).join('')}
            </div>
          </section>

          <section class="cabinet-section draft-section" aria-label="${content.labels.draft}">
            <label class="draft-label" for="workshop-draft"><span class="kicker-full">${content.sectionDraft}</span><span class="kicker-compact">${content.labels.draft}</span></label>
            <output class="draft-output" data-wind-output for="workshop-draft"><span class="draft-percent" data-wind-percent>25%</span><span class="draft-word" data-wind-word>Low draft</span></output>
            <div class="draft-slider-wrap">
              <div class="draft-slider-row"><i data-lucide="wind" aria-hidden="true"></i><input id="workshop-draft" type="range" min="0" max="100" step="1" value="25" /></div>
              <div class="draft-ticks" aria-hidden="true">
                ${content.wind.ticks.map((tick, index) => `<span data-draft-tick="${index}">${tick}</span>`).join('')}
              </div>
            </div>
          </section>

          <div class="cabinet-actions">
            <button class="capture-button" type="button" data-snapshot aria-label="${content.labels.snapshot}"><i data-lucide="camera"></i><span>${content.labels.snapshot}</span></button>
            <div class="secondary-actions">
              <button class="secondary-button" type="button" data-open-reset aria-label="${content.labels.reset}" title="${content.labels.reset}"><i data-lucide="rotate-ccw"></i><span>${content.labels.reset}</span></button>
              <button class="secondary-button" type="button" data-open-help aria-label="${content.labels.help}" title="${content.labels.help}"><i data-lucide="help-circle"></i><span>${content.labels.help}</span></button>
            </div>
          </div>
        </div>
        <footer class="cabinet-footer">
          <span class="provenance">${content.provenance}</span>
          <span class="key-legend" aria-hidden="true">KEYS 1–4 · ARROWS · ENTER</span>
        </footer>
      </aside>

      <div class="mobile-topbar">
        <div class="mobile-title-chip">
          ${atelierEmblem('mobile-chip-emblem')}
          <span class="mobile-chip-text">
            <span class="mobile-chip-brand">${content.brandUpper}</span>
            <span class="mobile-chip-counter" data-mobile-counter>${content.labels.countPair(0)}</span>
          </span>
        </div>
        <button class="mobile-guide-button secondary-button" type="button" data-open-help aria-label="${content.labels.help}" title="${content.labels.help}"><i data-lucide="help-circle"></i><span>${content.labels.help}</span></button>
      </div>

      <div class="stage-status" role="status" aria-live="polite">
        <span class="status-dot" data-status-dot aria-hidden="true"></span>
        <span class="status-text" data-status-text>${content.labels.statusReady}</span>
        <span class="status-divider" aria-hidden="true"></span>
        <span class="status-counter" data-status-counter>${content.labels.countMechanisms(0)}</span>
        <span class="hint-chip">${content.labels.hintChip}</span>
      </div>

      <div class="toast-region" aria-live="polite" aria-atomic="true">
        <div class="toast" hidden><span class="toast-icon" data-toast-icon><i data-lucide="check"></i></span><span data-toast-text></span></div>
      </div>
      <dialog class="garden-dialog help-dialog" data-help-dialog aria-labelledby="help-title">${helpContent()}</dialog>
      <dialog class="garden-dialog reset-dialog" data-reset-dialog aria-labelledby="reset-title">${resetContent()}</dialog>`;

    this.counterNodes = [
      ...Array.from(root.querySelectorAll<HTMLElement>('[data-cabinet-counter]')),
      ...Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-counter]')),
    ];
    this.statusCounters = Array.from(root.querySelectorAll<HTMLElement>('[data-status-counter]'));
    this.statusText = root.querySelector('[data-status-text]') as HTMLElement;
    this.statusDot = root.querySelector('[data-status-dot]') as HTMLElement;
    this.flowerButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-flower]'));
    this.windInput = root.querySelector('#workshop-draft') as HTMLInputElement;
    this.windPercent = root.querySelector('[data-wind-percent]') as HTMLElement;
    this.windWord = root.querySelector('[data-wind-word]') as HTMLElement;
    this.windTicks = Array.from(root.querySelectorAll<HTMLElement>('[data-draft-tick]'));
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
    root.querySelectorAll('[data-snapshot]').forEach((button) => {
      button.addEventListener('click', () => this.callbacks.onSnapshot());
    });
    root.querySelectorAll('[data-open-help]').forEach((button) => {
      button.addEventListener('click', (event) => {
        this.opener = event.currentTarget as HTMLElement;
        this.openDialog(this.helpDialog, 'help');
      });
    });
    root.querySelectorAll('[data-open-reset]').forEach((button) => {
      button.addEventListener('click', (event) => {
        this.opener = event.currentTarget as HTMLElement;
        this.openDialog(this.resetDialog, 'reset');
      });
    });
    root.querySelector('[data-confirm-reset]')?.addEventListener('click', () => {
      this.callbacks.onReset();
      this.requestClose(this.resetDialog);
    });
    root.querySelectorAll<HTMLElement>('[data-close-dialog]').forEach((button) => {
      button.addEventListener('click', () => this.requestClose(button.closest('dialog') as HTMLDialogElement));
    });
    for (const dialog of [this.helpDialog, this.resetDialog]) {
      dialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
        ).filter((element) => !element.hasAttribute('disabled'));
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey && (active === first || !active || !dialog.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !active || !dialog.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      });
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        this.requestClose(dialog);
      });
      dialog.addEventListener('close', () => this.onDialogClosed(dialog));
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          this.requestClose(dialog);
        }
      });
    }

    refreshIcons();
    this.update();
  }

  update(): void {
    const bloomCount = this.state.clumps.length * FLOWERS_PER_CLUMP;
    const isFull = this.state.clumps.length >= MAX_CLUMPS;
    const statusText = isFull ? content.labels.statusFull : content.labels.statusReady;
    for (const node of this.counterNodes) node.textContent = content.labels.countPair(bloomCount);
    for (const node of this.statusCounters) node.textContent = content.labels.countMechanisms(bloomCount);
    this.statusText.textContent = statusText;
    this.statusDot.dataset.full = String(isFull);
    this.statusDot.title = statusText;

    this.flowerButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === this.state.selectedFlower));
    });

    const wind = this.state.wind;
    const ariaValue = content.wind.value(wind);
    this.windPercent.textContent = content.wind.percent(wind);
    this.windWord.textContent = content.wind.word(wind);
    this.windInput.value = String(wind);
    this.windInput.setAttribute('aria-valuetext', ariaValue);
    this.windInput.style.setProperty('--draft-progress', `${wind}%`);
    const activeTick = content.wind.activeIndex(wind);
    this.windTicks.forEach((tick, index) => {
      tick.dataset.active = String(index === activeTick);
    });
  }

  showToast(message: string): void {
    window.clearTimeout(this.toastTimer);
    window.clearTimeout(this.toastHideTimer);
    this.toastId += 1;
    this.state.toast = { message, id: this.toastId };
    this.toastText.textContent = message;
    const isWarning = message === content.toasts.invalid || message === content.toasts.full || message === content.toasts.saveFailed;
    this.toastElement.dataset.tone = isWarning ? 'warning' : 'ok';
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
    }, 2500);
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      if (dialog.open) dialog.close();
      dialog.classList.remove('is-closing');
    }, reduced ? 20 : 140);
  }

  private onDialogClosed(dialog: HTMLDialogElement): void {
    if (dialog === this.helpDialog) this.state.helpOpen = false;
    if (dialog === this.resetDialog) this.state.resetOpen = false;
    this.opener?.focus({ preventScroll: true });
  }
}
