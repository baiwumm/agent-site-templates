// The ticker shifts by exactly one label group per loop. Repeat the group until the
// track is wider than the viewport plus one group, otherwise a wide screen shows an
// empty bar at the end of every cycle.
const tickerTrack = document.querySelector('.ticker__track');
const tickerGroup = tickerTrack?.querySelector('.ticker__group');

if (tickerTrack && tickerGroup) {
  let tickerFrame = 0;

  const fillTicker = () => {
    const groupWidth = tickerGroup.getBoundingClientRect().width;

    if (groupWidth === 0) return;

    const needed = Math.ceil((window.innerWidth + groupWidth) / groupWidth);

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

const searchInput = document.querySelector('#template-search');
const filterButtons = [...document.querySelectorAll('.filter')];
const cards = [...document.querySelectorAll('.template-card')];
const status = document.querySelector('#gallery-status');
const emptyMessage = document.querySelector('#gallery-empty');
const clearButton = document.querySelector('#clear-filters');

if (searchInput && filterButtons.length > 0 && cards.length > 0) {
  let activeCategory = 'all';
  let query = '';
  const total = cards.length;
  const statusTemplate = status?.dataset.statusTemplate ?? 'Showing {visible} of {total} templates';

  const applyFilters = () => {
    const normalizedQuery = query.trim().toLowerCase();
    let visible = 0;

    for (const card of cards) {
      const matchesCategory =
        activeCategory === 'all' || card.dataset.category === activeCategory;
      const matchesQuery =
        !normalizedQuery || (card.dataset.search ?? '').includes(normalizedQuery);
      const show = matchesCategory && matchesQuery;

      card.hidden = !show;

      if (show) visible += 1;
    }

    if (status) {
      status.textContent = statusTemplate
        .replaceAll('{visible}', String(visible))
        .replaceAll('{total}', String(total));
    }

    if (emptyMessage) {
      emptyMessage.hidden = visible !== 0;
    }
  };

  const setActiveFilter = (activeButton) => {
    for (const button of filterButtons) {
      const isActive = button === activeButton;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  };

  const resetFilters = () => {
    query = '';
    activeCategory = 'all';
    searchInput.value = '';
    setActiveFilter(filterButtons.find((button) => button.dataset.filter === 'all'));
    applyFilters();
  };

  searchInput.addEventListener('input', (event) => {
    query = event.target.value;
    applyFilters();
  });

  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.filter ?? 'all';
      setActiveFilter(button);
      applyFilters();
    });
  }

  clearButton?.addEventListener('click', () => {
    resetFilters();
    searchInput.focus();
  });

  applyFilters();
}
