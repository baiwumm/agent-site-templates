const PRESET_COPY = {
  launch: 'Make the interface\nfeel inevitable.',
  quote: 'Restraint is the\nloudest signal.',
  studio: 'Designed in lines.\nBuilt to move.',
};

const CURVES = {
  silk: 'cubic-bezier(0.16, 1, 0.3, 1)',
  snap: 'cubic-bezier(0.22, 1.25, 0.36, 1)',
  'linear-soft': 'cubic-bezier(0.33, 1, 0.68, 1)',
};

const linesContainer = document.getElementById('headline-lines');
const revealStage = linesContainer.closest('.stage__center') ?? linesContainer;
const customLinesInput = document.getElementById('custom-lines');
const staggerInput = document.getElementById('stagger-range');
const durationInput = document.getElementById('duration-range');
const staggerValue = document.getElementById('stagger-value');
const durationValue = document.getElementById('duration-value');
const replayButton = document.getElementById('replay-button');
const statusReadout = document.getElementById('status-readout');
const gridToggle = document.getElementById('grid-toggle');
const gridOverlay = document.getElementById('grid-overlay');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

for (let i = 0; i < 12; i += 1) {
  const col = document.createElement('span');
  col.className = 'grid-cols-fill';
  gridOverlay.append(col);
}

const state = {
  copy: PRESET_COPY.launch,
  stagger: Number(staggerInput.value),
  duration: Number(durationInput.value),
  curve: 'silk',
};

function currentLines() {
  return customLinesInput.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function buildLines() {
  const lines = currentLines();
  linesContainer.replaceChildren();
  for (const text of lines.length > 0 ? lines : ['Empty headline']) {
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    const inner = document.createElement('span');
    inner.className = 'line-inner';
    inner.textContent = text;
    mask.append(inner);
    linesContainer.append(mask);
  }
}

function applyTiming() {
  document.documentElement.style.setProperty('--duration', `${state.duration}ms`);
  document.documentElement.style.setProperty('--ease', CURVES[state.curve]);
  const inners = [...linesContainer.querySelectorAll('.line-inner')];
  inners.forEach((inner, index) => {
    inner.style.transitionDelay = reducedMotionQuery.matches ? '0ms' : `${index * state.stagger}ms`;
  });
}

function reveal() {
  revealStage.classList.remove('is-revealed');
  statusReadout.textContent = reducedMotionQuery.matches ? 'Reduced motion' : 'Revealing…';
  if (reducedMotionQuery.matches) {
    applyTiming();
    revealStage.classList.add('is-revealed');
    statusReadout.textContent = 'Reduced motion';
    return;
  }
  // Force reflow so restarting mid-transition reliably starts from the masked state.
  void revealStage.offsetWidth;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      revealStage.classList.add('is-revealed');
      window.setTimeout(() => {
        statusReadout.textContent = 'Revealed';
      }, state.duration + state.stagger * 4);
    });
  });
}

for (const button of document.querySelectorAll('[data-copy-preset]')) {
  button.addEventListener('click', () => {
    state.copy = PRESET_COPY[button.dataset.copyPreset];
    customLinesInput.value = state.copy;
    for (const other of document.querySelectorAll('[data-copy-preset]')) {
      const active = other === button;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    }
    buildLines();
    reveal();
  });
}

for (const button of document.querySelectorAll('[data-curve]')) {
  button.addEventListener('click', () => {
    state.curve = button.dataset.curve;
    for (const other of document.querySelectorAll('[data-curve]')) {
      const active = other === button;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    }
    applyTiming();
    reveal();
  });
}

customLinesInput.addEventListener('input', () => {
  buildLines();
  reveal();
});

staggerInput.addEventListener('input', () => {
  state.stagger = Number(staggerInput.value);
  staggerValue.textContent = `${state.stagger}ms`;
  applyTiming();
});

durationInput.addEventListener('input', () => {
  state.duration = Number(durationInput.value);
  durationValue.textContent = `${state.duration}ms`;
  applyTiming();
});

replayButton.addEventListener('click', reveal);

gridToggle.addEventListener('click', () => {
  const visible = gridOverlay.classList.toggle('is-visible');
  gridToggle.setAttribute('aria-pressed', String(visible));
});

reducedMotionQuery.addEventListener('change', () => {
  applyTiming();
  revealStage.classList.add('is-revealed');
  statusReadout.textContent = reducedMotionQuery.matches ? 'Reduced motion' : 'Revealed';
});

customLinesInput.value = state.copy;
buildLines();
applyTiming();
reveal();
