const gridOverlay = document.getElementById('grid-overlay');
const gridToggle = document.getElementById('grid-toggle');
const demoSwitch = document.getElementById('demo-switch');
const toast = document.getElementById('toast');
const motionBox = document.getElementById('motion-box');
const motionPlay = document.getElementById('motion-play');
const motionStatus = document.getElementById('motion-status');

for (let i = 0; i < 12; i += 1) {
  gridOverlay.append(document.createElement('span'));
}

function setGridVisible(visible) {
  gridOverlay.classList.toggle('is-hidden', !visible);
  gridToggle.setAttribute('aria-pressed', String(visible));
  demoSwitch.checked = visible;
}

gridToggle.addEventListener('click', () => {
  setGridVisible(gridOverlay.classList.contains('is-hidden'));
});

demoSwitch.addEventListener('change', () => {
  setGridVisible(demoSwitch.checked);
});

document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (event.key.toLowerCase() === 'g' && !event.metaKey && !event.ctrlKey && !event.altKey) {
    setGridVisible(gridOverlay.classList.contains('is-hidden'));
  }
});

let toastTimer = null;

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement('input');
  input.value = text;
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.append(input);
  input.select();
  document.execCommand('copy');
  input.remove();
}

for (const card of document.querySelectorAll('.swatch-card')) {
  card.addEventListener('click', async () => {
    const hex = card.dataset.hex;
    try {
      await copyText(hex);
      toast.textContent = `Copied ${hex}`;
    } catch {
      toast.textContent = hex;
    }
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 1600);
  });
}

motionPlay.addEventListener('click', () => {
  const end = motionBox.classList.toggle('is-end');
  motionPlay.textContent = end ? 'Return to origin' : 'Play geometric slide';
  motionStatus.textContent = end ? 'State: translated to end column' : 'State: origin (0%)';
});
