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

// Custom accessible style select (button trigger + listbox) replacing the native <select>.
function initStyleSelect(rootEl, onChange) {
  const trigger = rootEl.querySelector('.style-select__trigger');
  const valueEl = rootEl.querySelector('.style-select__value');
  const menu = rootEl.querySelector('.style-select__menu');
  const options = [...rootEl.querySelectorAll('[role="option"]')];
  const values = options.map((option) => option.dataset.value);
  let value = values[0] ?? 'all';
  let activeIndex = 0;
  let typeahead = '';
  let typeaheadTimer = 0;

  const isOpen = () => !menu.hidden;
  const optionLabel = (option) =>
    option.querySelector('.style-select__option-label')?.textContent ?? option.textContent.trim();

  const render = () => {
    const selectedIndex = Math.max(0, values.indexOf(value));
    valueEl.textContent = optionLabel(options[selectedIndex]);
    options.forEach((option, index) => {
      const selected = index === selectedIndex;
      option.classList.toggle('is-selected', selected);
      option.classList.toggle('is-active', isOpen() && index === activeIndex);
      option.setAttribute('aria-selected', String(selected));
    });
    rootEl.classList.toggle('is-open', isOpen());
    trigger.setAttribute('aria-expanded', String(isOpen()));
    if (isOpen() && options[activeIndex]) {
      trigger.setAttribute('aria-activedescendant', options[activeIndex].id);
    } else {
      trigger.removeAttribute('aria-activedescendant');
    }
  };

  const scrollActiveIntoView = () => options[activeIndex]?.scrollIntoView({ block: 'nearest' });

  const open = () => {
    if (isOpen()) return;
    activeIndex = Math.max(0, values.indexOf(value));
    menu.hidden = false;
    render();
    scrollActiveIntoView();
  };

  const close = ({ refocus = false } = {}) => {
    if (!isOpen()) return;
    menu.hidden = true;
    render();
    if (refocus) trigger.focus();
  };

  const setValue = (next) => {
    if (!values.includes(next)) return;
    value = next;
    activeIndex = Math.max(0, values.indexOf(value));
    render();
  };

  const choose = (index) => {
    const option = options[index];
    if (!option) return;
    const next = option.dataset.value;
    const changed = next !== value;
    value = next;
    activeIndex = index;
    render();
    close({ refocus: true });
    if (changed) onChange(value);
  };

  trigger.addEventListener('click', () => {
    if (isOpen()) close();
    else open();
  });

  trigger.addEventListener('keydown', (event) => {
    const { key } = event;

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen()) {
        open();
        return;
      }
      const delta = key === 'ArrowDown' ? 1 : -1;
      activeIndex = (activeIndex + delta + options.length) % options.length;
      render();
      scrollActiveIntoView();
      return;
    }

    if (key === 'Home' || key === 'End') {
      if (!isOpen()) return;
      event.preventDefault();
      activeIndex = key === 'Home' ? 0 : options.length - 1;
      render();
      scrollActiveIntoView();
      return;
    }

    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (isOpen()) choose(activeIndex);
      else open();
      return;
    }

    if (key === 'Escape') {
      if (isOpen()) {
        event.preventDefault();
        close({ refocus: true });
      }
      return;
    }

    if (key === 'Tab') {
      close();
      return;
    }

    if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      typeahead += key.toLowerCase();
      window.clearTimeout(typeaheadTimer);
      typeaheadTimer = window.setTimeout(() => {
        typeahead = '';
      }, 600);
      const start = isOpen() ? activeIndex : Math.max(0, values.indexOf(value));
      let match = -1;
      for (let offset = 0; offset < options.length; offset += 1) {
        const index = (start + offset) % options.length;
        if (optionLabel(options[index]).toLowerCase().startsWith(typeahead)) {
          match = index;
          break;
        }
      }
      if (match >= 0) {
        if (isOpen()) {
          activeIndex = match;
          render();
          scrollActiveIntoView();
        } else {
          choose(match);
        }
      }
    }
  });

  menu.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    if (!option) return;
    choose(options.indexOf(option));
  });

  document.addEventListener('pointerdown', (event) => {
    if (isOpen() && !rootEl.contains(event.target)) close();
  });

  render();

  return {
    setValue,
    hasValue: (candidate) => values.includes(candidate),
  };
}

// Multi-instance gallery filtering (home, category pages, and the cross-type style index
// each have their own .js-gallery container).
function initGallery(root) {
  const cards = [...root.querySelectorAll('.template-card')];
  const filterButtons = [...root.querySelectorAll('.filter[data-filter]')];
  const searchInput = root.querySelector('.js-search');
  const styleSelectEl = root.querySelector('[data-style-select]');
  const status = root.querySelector('.gallery-status');
  const emptyMessage = root.querySelector('.gallery-empty');
  const clearButton = root.querySelector('.js-clear-filters');

  const state = { type: 'all', category: 'all', style: 'all', query: '' };
  const total = cards.length;
  const statusTemplate = status?.dataset.statusTemplate ?? 'Showing {visible} of {total}';
  const urlControlKeys = new Set();
  if (filterButtons.some((b) => (b.dataset.filterKind ?? 'category') === 'type')) urlControlKeys.add('type');
  if (filterButtons.some((b) => (b.dataset.filterKind ?? 'category') === 'category')) urlControlKeys.add('category');
  if (styleSelectEl || filterButtons.some((b) => b.dataset.filterKind === 'style')) urlControlKeys.add('style');
  if (searchInput) urlControlKeys.add('q');
  const styleSelect = styleSelectEl
    ? initStyleSelect(styleSelectEl, (value) => {
        state.style = value;
        update();
      })
    : null;

  const syncButtons = () => {
    for (const button of filterButtons) {
      const kind = button.dataset.filterKind ?? 'category';
      const current = state[kind] ?? 'all';
      const isActive = button.dataset.filter === current;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
    if (styleSelect) styleSelect.setValue(state.style);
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

  const syncUrl = () => {
    const params = new URLSearchParams(window.location.search);
    for (const key of urlControlKeys) {
      const value = state[key];
      if (value && value !== 'all') params.set(key, value);
      else params.delete(key);
    }
    const nextSearch = params.toString() ? `?${params.toString()}` : '';
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(null, '', nextUrl);
    }
  };

  const update = ({ syncUrl: shouldSyncUrl = true } = {}) => {
    syncButtons();
    applyFilters();
    if (shouldSyncUrl) syncUrl();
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
    syncUrl();
  });

  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.query) {
      event.preventDefault();
      state.query = '';
      applyFilters();
      syncUrl();
    }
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
    if (styleSelect?.hasValue(styleParam)) {
      state.style = styleParam;
    } else if (filterButtons.some((b) => b.dataset.filterKind === 'style' && b.dataset.filter === styleParam)) {
      state.style = styleParam;
    }
  }
  const q = params.get('q');
  if (q) state.query = q;

  update({ syncUrl: false });

  return {
    setFilter(kind, value) {
      state[kind] = value;
      update();
    },
  };
}

// Press "/" outside text fields to focus the primary gallery search box.
document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
  const target = event.target;
  if (target instanceof Element && (target.closest('input, textarea, select, [contenteditable="true"]'))) return;
  const search = document.querySelector('.js-search');
  if (search && !search.closest('[hidden]')) {
    event.preventDefault();
    search.focus();
    search.select?.();
  }
});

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
  const previousFocus = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  textarea.remove();
  previousFocus?.focus?.();
  if (!ok) throw new Error('copy failed');
}

const promptCache = new Map();
const copyBusy = new WeakSet();
const copyTimers = new WeakMap();
let copyLiveRegion = null;

function announceCopy(message) {
  if (!copyLiveRegion) {
    copyLiveRegion = document.createElement('div');
    copyLiveRegion.className = 'sr-only';
    copyLiveRegion.setAttribute('role', 'status');
    copyLiveRegion.setAttribute('aria-live', 'polite');
    copyLiveRegion.setAttribute('aria-atomic', 'true');
    document.body.append(copyLiveRegion);
  }
  copyLiveRegion.textContent = '';
  window.setTimeout(() => {
    copyLiveRegion.textContent = message;
  }, 20);
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy-url]');
  if (!button || copyBusy.has(button)) return;

  const url = button.dataset.copyUrl;
  const defaultLabel = button.dataset.label ?? button.textContent;
  const copiedLabel = button.dataset.copiedLabel ?? 'Copied ✓';
  const errorLabel = button.dataset.errorLabel ?? 'Copy failed, retry';

  window.clearTimeout(copyTimers.get(button));
  copyBusy.add(button);
  button.setAttribute('aria-busy', 'true');
  button.classList.remove('is-copied', 'is-error');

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
    announceCopy(copiedLabel);
  } catch {
    button.textContent = errorLabel;
    button.classList.add('is-error');
    announceCopy(errorLabel);
  } finally {
    copyBusy.delete(button);
    button.removeAttribute('aria-busy');
    copyTimers.set(
      button,
      window.setTimeout(() => {
        button.textContent = defaultLabel;
        button.classList.remove('is-copied', 'is-error');
      }, 2200),
    );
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
  const hoverTimers = new WeakMap();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        const card = entry.target;
        window.clearTimeout(hoverTimers.get(card));
        unloadCardPreview(card);
      }
    }
  });

  for (const card of document.querySelectorAll('.template-card[data-live-preview]')) {
    const media = card.querySelector('.template-card__media');
    if (!media) continue;
    observer.observe(card);

    card.addEventListener('pointerenter', () => {
      if (card.hidden || media.querySelector('.template-card__iframe')) return;
      const timer = window.setTimeout(() => {
        if (!card.matches(':hover') || !card.getClientRects().length) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const iframe = document.createElement('iframe');
        iframe.className = 'template-card__iframe';
        iframe.src = card.dataset.livePreview;
        iframe.loading = 'eager';
        iframe.tabIndex = -1;
        iframe.setAttribute('aria-hidden', 'true');
        // allow-scripts WITHOUT allow-same-origin: opaque origin prevents the demo
        // from reading or mutating parent gallery DOM.
        iframe.setAttribute('sandbox', 'allow-scripts');
        media.append(iframe);
      }, 420);
      hoverTimers.set(card, timer);
    });

    card.addEventListener('pointerleave', () => {
      window.clearTimeout(hoverTimers.get(card));
      unloadCardPreview(card);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    for (const card of document.querySelectorAll('.template-card[data-live-preview]')) {
      window.clearTimeout(hoverTimers.get(card));
      unloadCardPreview(card);
    }
  });
}
