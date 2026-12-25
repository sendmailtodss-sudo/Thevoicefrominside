(() => {
  const nav = document.querySelector('.gallery-links');
  const panels = [...document.querySelectorAll('.gallery-panel')];
  const studio = nav.querySelector('[data-studio]');
  const chinese = new URLSearchParams(location.search).get('lang') === 'zh-Hans';
  if (chinese) {
    studio.href = '/musikk/?lang=zh-Hans';
    for (const node of document.querySelectorAll('[data-gallery-zh]')) node.textContent = node.dataset.galleryZh;
  }
  const filters = document.querySelector('.art-options');
  const showFilters = () => {
    if (document.querySelector('#art-search').value || document.querySelector('[data-art-filter]:not([data-art-filter="all"])[aria-pressed="true"]')) filters.open = true;
  };
  addEventListener('pageshow', showFilters);
  showFilters();
  const refresh = () => {
    if (location.hash === '#musikk') return location.replace(studio.href);
    const active = panels.find(panel => '#' + panel.id === location.hash);
    for (const panel of panels) panel.hidden = panel !== active;
    document.querySelector('.art-list').hidden = !!active;
    document.querySelector('.focus-bottom').hidden = !!active && active.id !== 'delta' && active.id !== 'shop';
    document.querySelector('.gallery-intro').hidden = !!active;
    document.querySelector('.focus-heading a').hidden = !!active;
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === (active ? location.hash : '#galleri')) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }

    if (active) nav.scrollIntoView({block:'nearest'});
  };
  addEventListener('hashchange',refresh);
  refresh();
})();
