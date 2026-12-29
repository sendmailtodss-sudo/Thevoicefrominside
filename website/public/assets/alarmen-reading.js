(() => {
  'use strict';
  function enhance() {
    const article = document.querySelector('[data-alarmen-reading] article.reading');
    const heading = article?.querySelector('.diary-reader-heading');
    const tools = article?.querySelector('.diary-read-tools');
    if (!heading || !tools || article.querySelector('.alarmen-options')) return;
    const english = document.documentElement.lang === 'en';
    const indexPath = english ? '/en/dagbok/' : '/dagbok/';
    const details = document.createElement('details');
    details.className = 'alarmen-options';
    const summary = document.createElement('summary');
    summary.textContent = english ? 'Reading tools' : 'Leseverktøy';
    details.append(summary);
    article.querySelector('.alarmen-next').before(details);
    details.append(tools);
    const directShare = article.querySelector('[data-share-title-control]');
    if (directShare) tools.append(directShare);
    for (const paragraph of article.querySelectorAll(':scope > p')) {
      const duplicateLink = paragraph.firstElementChild?.getAttribute('href') === indexPath;
      const duplicateDate = paragraph.querySelector('time[datetime="2026-11-16"]');
      if (duplicateLink || duplicateDate) paragraph.classList.add('alarmen-duplicate');
    }
    const section = document.createElement('a');
    section.className = 'alarmen-section';
    section.href = tools.querySelector('.diary-return').href;
    section.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      tools.querySelector('.diary-return').click();
    });
    section.textContent = english ? 'Diary from Inside' : 'Dagbok fra innsiden';
    const row = document.createElement('p');
    row.className = 'alarmen-meta';
    const date = heading.querySelector('time').cloneNode(true);
    row.append(english ? 'Published ' : 'Publisert ', date, document.createElement('br'), heading.querySelector('.diary-author').textContent);
    heading.prepend(section);
    heading.querySelector('h1').before(row);
    const narrow = matchMedia('(max-width: 600px)');
    const banner = document.querySelector('.sfi-header');
    article.classList.add('alarmen-ready');
    if (banner.hasAttribute('data-compact-navigation')) return;
    const drawer = document.createElement('details');
    drawer.className = 'alarmen-menu';
    const toggle = document.createElement('summary');
    toggle.textContent = english ? 'Menu' : 'Meny';
    drawer.append(toggle);
    const nav = banner.querySelector('.sfi-navigation');
    const quick = banner.querySelector('.sfi-quick');
    function fitMenu() {
      if (narrow.matches && !drawer.isConnected) {
        banner.append(drawer);
        if (quick) drawer.append(quick);
        drawer.append(nav);
      } else if (!narrow.matches && drawer.isConnected) {
        if (quick) banner.querySelector('.sfi-top').append(quick);
        banner.append(nav);
        drawer.remove();
      }
    }
    fitMenu();
    narrow.addEventListener('change', fitMenu);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance, {once:true});
  else enhance();
})();
