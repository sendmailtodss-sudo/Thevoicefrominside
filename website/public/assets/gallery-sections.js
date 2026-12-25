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
  const editions = new Map([
    ['gjenbruk', ['book-r8/page-354.webp', 'Gjenbruk', 'Reuse', '再利用']],
    ['under-overflaten', ['book-r7/page-326.webp', 'Under overflaten', 'Below the Surface', '表面之下']],
    ['gjenbruk-ii', ['book-r7/page-328.webp', 'Gjenbruk II', 'Reuse II', '再利用 II']]
  ]);
  const url = new URL(location.href);
  const edition = editions.get(url.searchParams.get('motiv'));
  if (edition) {
    const lang = chinese ? 2 : location.pathname.startsWith('/en/') ? 1 : 0;
    const viewer = document.createElement('dialog');
    viewer.className = 'edition';
    viewer.translate = false;
    viewer.setAttribute('aria-labelledby', 'edition-title');
    viewer.innerHTML = '<div><strong id="edition-title"></strong><button autofocus></button></div><a target="_blank" rel="noopener"><img></a>';
    const title = edition[lang + 1];
    viewer.querySelector('strong').textContent = title + ' · ' + ['Innsatt', 'Inmate', '服刑人员'][lang] + ' 260146';
    viewer.querySelector('img').alt = title;
    viewer.querySelector('a').href = viewer.querySelector('img').src = '/design-assets/' + edition[0];
    viewer.querySelector('button').textContent = ['Lukk', 'Close', '关闭'][lang] + ' ×';
    viewer.querySelector('button').onclick = () => viewer.close();
    viewer.onclose = () => {
      url.searchParams.delete('motiv');
      history.replaceState(null, '', url);
      nav.querySelector('a').focus();
    };
    document.body.append(viewer);
    viewer.showModal();
  }
  const filters = document.querySelector('.art-options');
  const showFilters = () => {
    if (document.querySelector('#art-search').value || document.querySelector('[data-art-filter]:not([data-art-filter="all"])[aria-pressed="true"]')) filters.open = true;
  };
  addEventListener('pageshow', showFilters);
  showFilters();
  const heading = document.querySelector('#gallery-title');
  const galleryTitle = heading.textContent;
  const originalTitle = document.title;
  const communityTitle = chinese ? '互助社区' : location.pathname.startsWith('/en/') ? 'Community' : 'Fellesskapet';
  const refresh = () => {
    if (location.hash === '#samarbeid') return location.replace(support.href);
    if (location.hash === '#musikk') return location.replace(studio.href);
    const active = panels.find(panel => '#' + panel.id === location.hash);
    const community = active?.id === 'forum';
    heading.textContent = community ? communityTitle : galleryTitle;
    document.title = community ? communityTitle : originalTitle;
    nav.hidden = community;
    for (const panel of panels) panel.hidden = panel !== active;
    document.querySelector('.art-list').hidden = !!active;
    document.querySelector('.focus-bottom').hidden = !!active && active.id !== 'delta' && active.id !== 'shop';
    document.querySelector('.gallery-intro').hidden = !!active;
    document.querySelector('.focus-heading a').hidden = !!active;
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === (active ? location.hash : '#galleri')) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }

    if (active && !community) nav.scrollIntoView({block:'nearest'});
  };
  addEventListener('hashchange',refresh);
  refresh();
})();
