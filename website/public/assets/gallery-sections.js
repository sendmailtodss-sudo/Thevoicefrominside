(() => {
  const nav = document.querySelector('.gallery-links');
  const panels = [...document.querySelectorAll('.gallery-panel')];
  const players = [...document.querySelectorAll('[data-track]')];
  const chinese = new URLSearchParams(location.search).get('lang') === 'zh-Hans';
  if (chinese) {
    for (const node of document.querySelectorAll('[data-gallery-zh]')) node.textContent = node.dataset.galleryZh;
  }
  const refresh = () => {
    const active = panels.find(panel => '#' + panel.id === location.hash);
    for (const panel of panels) panel.hidden = panel !== active;
    document.querySelector('.art-list').hidden = !!active;
    document.querySelector('.focus-heading a').hidden = !!active;
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === (active ? location.hash : '#galleri')) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    if (active?.id !== 'musikk') players.forEach(player => player.pause());
    if (active) nav.scrollIntoView({block:'nearest'});
  };
  addEventListener('hashchange',refresh);
  refresh();
  for (const player of players) {
    player.addEventListener('play', () => {
      for (const other of players) if (other !== player) other.pause();
    });
  }
  // Only offer playback when the site actually serves the recordings.
  Promise.all(players.map(async player => {
    const path = '/audio/thenorway/' + player.dataset.track + '.mp3';
    const response = await fetch(path,{method:'HEAD'});
    if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/')) return;
    player.preload = 'metadata';
    player.src = path;
    player.closest('li').hidden = false;
    player.closest('.first-artist').hidden = false;
  })).catch(() => {});
})();
