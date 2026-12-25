// Ticker fill: repeat the group until the track is wider than viewport + one group.
const tickerTrack = document.querySelector('.ticker__track');
const tickerGroup = tickerTrack?.querySelector('.ticker__group');

if (tickerTrack && tickerGroup) {
  let tickerFrame = 0;

  const fillTicker = () => {
    const groupWidth = tickerGroup.getBoundingClientRect().width;
    if (groupWidth === 0) return;
    const needed = Math.ceil((window.innerWidth + groupWidth) / groupWidth) + 1;
    while (tickerTrack.children.length < needed) {
      tickerTrack.append(tickerGroup.cloneNode(true));
    }
    tickerTrack.style.setProperty('--ticker-shift', `${-groupWidth}px`);
  };

  const scheduleTickerFill = () => {
    cancelAnimationFrame(tickerFrame);
    tickerFrame = requestAnimationFrame(fillTicker);
  };

  fillTicker();
  window.addEventListener('resize', scheduleTickerFill);
}

// Multi-instance gallery filtering (home, category pages, and the cross-type style index
// each have their own .js-gallery container).
function initGallery(root) {
  const cards = [...root.querySelectorAll('.template-card')];
  const filterButtons = [...root.querySelectorAll('.filter[data-filter]')];
  const searchInput = root.querySelector('.js-search');
  const styleSelect = root.querySelector('.js-style-select');
  const status = root.querySelector('.gallery-status');
  const emptyMessage = root.querySelector('.gallery-empty');
  const clearButton = root.querySelector('.js-clear-filters');

  const state = { type: 'all', category: 'all', style: 'all', query: '' };
  const total = cards.length;
  const statusTemplate = status?.dataset.statusTemplate ?? 'Showing {visible} of {total}';

  const syncButtons = () => {
    for (const button of filterButtons) {
      const kind = button.dataset.filterKind ?? 'category';
      const current = state[kind] ?? 'all';
      const isActive = button.dataset.filter === current;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
    if (styleSelect) styleSelect.value = state.style;
    if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
  };

  const applyFilters = () => {
    const normalizedQuery = state.query.trim().toLowerCase();
    let visible = 0;

    for (const card of cards) {
      const matchesType = state.type === 'all' || card.dataset.type === state.type;
      const matchesCategory = state.category === 'all' || card.dataset.category === state.category;
      const matchesStyle = state.style === 'all' || card.dataset.style === state.style;
      const matchesQuery = !normalizedQuery || (card.dataset.search ?? '').includes(normalizedQuery);
      const show = matchesType && matchesCategory && matchesStyle && matchesQuery;

      card.hidden = !show;
      if (!show) unloadCardPreview(card);
      if (show) visible += 1;
    }

    if (status) {
      status.textContent = statusTemplate
        .replaceAll('{visible}', String(visible))
        .replaceAll('{total}', String(total));
    }
    if (emptyMessage) emptyMessage.hidden = visible !== 0;
  };

  const update = () => {
    syncButtons();
    applyFilters();
  };

  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      const kind = button.dataset.filterKind ?? 'category';
      state[kind] = button.dataset.filter ?? 'all';
      update();
    });
  }

  searchInput?.addEventListener('input', (event) => {
    state.query = event.target.value;
    applyFilters();
  });

  styleSelect?.addEventListener('change', (event) => {
    state.style = event.target.value;
    update();
  });

  clearButton?.addEventListener('click', () => {
    state.type = 'all';
    state.category = 'all';
    state.style = 'all';
    state.query = '';
    update();
    searchInput?.focus();
  });

  // Deep links such as /styles/?style=swiss or /?type=components — only applied when
  // this gallery actually has a matching filter control.
  const params = new URLSearchParams(window.location.search);
  for (const key of ['type', 'category']) {
    const value = params.get(key);
    if (value && filterButtons.some((b) => (b.dataset.filterKind ?? 'category') === key && b.dataset.filter === value)) {
      state[key] = value;
    }
  }
  const styleParam = params.get('style');
  if (styleParam) {
    if (styleSelect && [...styleSelect.options].some((option) => option.value === styleParam)) {
      state.style = styleParam;
    } else if (filterButtons.some((b) => b.dataset.filterKind === 'style' && b.dataset.filter === styleParam)) {
      state.style = styleParam;
    }
  }
  const q = params.get('q');
  if (q) state.query = q;

  update();

  return {
    setFilter(kind, value) {
      state[kind] = value;
      update();
    },
  };
}

const galleries = new Map();
for (const root of document.querySelectorAll('.js-gallery')) {
  galleries.set(root.id, initGallery(root));
}

// Buttons that target a specific gallery's style filter (e.g. "Related works (N)" on a
// style card, or a style chip on the homepage).
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-target-gallery][data-set-style]');
  if (!trigger) return;
  const target = galleries.get(trigger.dataset.targetGallery);
  if (!target) return;
  target.setFilter('style', trigger.dataset.setStyle || 'all');
  document.getElementById(trigger.dataset.targetGallery)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Copy-to-clipboard buttons (prompt.md and DESIGN.md), with a non-secure-context fallback.
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  textarea.remove();
  if (!ok) throw new Error('copy failed');
}

const promptCache = new Map();

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy-url]');
  if (!button || button.disabled) return;

  const url = button.dataset.copyUrl;
  const defaultLabel = button.dataset.label ?? button.textContent;
  const copiedLabel = button.dataset.copiedLabel ?? 'Copied ✓';
  button.disabled = true;

  try {
    let text = promptCache.get(url);
    if (!text) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      text = await response.text();
      promptCache.set(url, text);
    }
    await copyText(text);
    button.textContent = copiedLabel;
    button.classList.add('is-copied');
  } catch {
    button.textContent = defaultLabel;
    window.open(url, '_blank', 'noopener');
  } finally {
    window.setTimeout(() => {
      button.textContent = defaultLabel;
      button.classList.remove('is-copied');
      button.disabled = false;
    }, 2000);
  }
});

// Hover live preview for components and motion cards: loads the iframe lazily after a
// short hover intent delay, and removes it on leave so WebGL/React demos never pile up.
const canHover =
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function unloadCardPreview(card) {
  const media = card.querySelector('.template-card__media');
  media?.querySelector('.template-card__iframe')?.remove();
}

if (canHover) {
  for (const card of document.querySelectorAll('.template-card[data-live-preview]')) {
    const media = card.querySelector('.template-card__media');
    if (!media) continue;
    let timer = null;

    card.addEventListener('pointerenter', () => {
      if (card.hidden || media.querySelector('.template-card__iframe')) return;
      timer = window.setTimeout(() => {
        if (!media.contains(document.activeElement) && !card.matches(':hover')) return;
        const iframe = document.createElement('iframe');
        iframe.className = 'template-card__iframe';
        iframe.src = card.dataset.livePreview;
        iframe.loading = 'eager';
        iframe.tabIndex = -1;
        iframe.setAttribute('aria-hidden', 'true');
        iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
        media.append(iframe);
      }, 420);
    });

    card.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      unloadCardPreview(card);
    });
  }
}
