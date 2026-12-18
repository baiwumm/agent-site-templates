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
