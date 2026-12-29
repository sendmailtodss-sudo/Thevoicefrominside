(() => {
  const nav = document.querySelector('.gallery-links');
  const panels = [...document.querySelectorAll('.gallery-panel')];
  const studio = nav.querySelector('[data-studio]');
  const support = nav.querySelector('[data-support]');
  const chinese = new URLSearchParams(location.search).get('lang') === 'zh-Hans';
  if (chinese) {
    support.href = '/rom/stott-galleriet/?lang=zh-Hans';
    studio.href = '/musikk/?lang=zh-Hans';
    for (const node of document.querySelectorAll('[data-gallery-zh]')) node.textContent = node.dataset.galleryZh;
  }
  // Show the exact edition from the carousel inside the existing gallery.
  const url = new URL(location.href);
  const key = url.searchParams.get('motiv');
  if (key) import('./front/v4/verk.mjs').then(({WORKS}) => {
    const edition = WORKS.find(work => work.key === key);
    if (!edition) return;
    const lang = chinese ? 2 : location.pathname.startsWith('/en/') ? 1 : 0;
    const viewer = document.createElement('dialog');
    viewer.className = 'edition';
    viewer.translate = false;
    viewer.setAttribute('aria-labelledby', 'edition-title');
    viewer.innerHTML = '<div><strong id="edition-title"></strong><button autofocus></button></div><a target="_blank" rel="noopener"><img></a>';
    const title = edition.titles[lang];
    viewer.querySelector('strong').textContent = title + ' · ' + ['Innsatt', 'Inmate', '服刑人员'][lang] + ' 260146';
    viewer.querySelector('img').alt = title;
    viewer.querySelector('a').href = viewer.querySelector('img').src = edition.full || edition.image;
    viewer.querySelector('button').textContent = ['Lukk', 'Close', '关闭'][lang] + ' ×';
    viewer.querySelector('button').onclick = () => viewer.close();
    viewer.onclose = () => {
      const returning = new URL(location.href);
      returning.searchParams.delete('motiv');
      history.replaceState(history.state, '', returning);
      const card = document.querySelector('[data-art-id="' + CSS.escape(key) + '"] a');
      (card || nav.querySelector('a')).focus();
    };
    document.body.append(viewer);
    viewer.showModal();
  });
  const filters = document.querySelector('.art-options');
  const showFilters = () => {
    if (document.querySelector('#art-search').value || document.querySelector('[data-art-filter]:not([data-art-filter="all"])[aria-pressed="true"]')) filters.open = true;
  };
  addEventListener('pageshow', showFilters);
  showFilters();
  const refresh = () => {
    if (location.hash === '#samarbeid') return location.replace(support.href);
    if (location.hash === '#musikk') return location.replace(studio.href);
    const active = panels.find(panel => '#' + panel.id === location.hash);
    for (const panel of panels) panel.hidden = panel !== active;
    const title = document.querySelector('#gallery-title');
    title.dataset.base ||= title.textContent;
    title.textContent = active ? active.querySelector('h2')?.textContent || title.dataset.base : title.dataset.base;
    if (active) active.querySelector('h2').hidden = true;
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
