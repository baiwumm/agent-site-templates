const toast = document.getElementById('toast');
const prose = document.getElementById('type-article');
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

for (const card of document.querySelectorAll('.color-card')) {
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

for (const button of document.querySelectorAll('[data-measure]')) {
  button.addEventListener('click', () => {
    const wide = button.dataset.measure === 'wide';
    prose.classList.toggle('is-wide', wide);
    for (const other of document.querySelectorAll('[data-measure]')) {
      const active = other === button;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    }
  });
}

const confirmButton = document.getElementById('demo-confirm');
confirmButton.addEventListener('click', () => {
  const confirmed = confirmButton.dataset.confirmed === 'true';
  confirmButton.dataset.confirmed = String(!confirmed);
  confirmButton.textContent = confirmed ? 'Confirm reading' : 'Confirmed ✓';
});

document.getElementById('demo-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('form-message').textContent = 'Added to the reading list (demo only).';
});
