const en = document.documentElement.lang === 'en';
const home = en ? '/en/' : '/';
const legacy = home + 'filmreisen/';
const query = new URLSearchParams(location.search);
if (query.get('lang')?.startsWith('zh') || ['#home-vision','#home-vision-title'].includes(location.hash)) {
  location.replace(legacy + location.search + location.hash);
}

const quick = document.querySelector('[data-quick-audio]');
const soundControl = () => document.querySelector('[data-home-room-audio] button');
const enableQuick = () => { if (soundControl()) quick.hidden = false; };
enableQuick();
window.addEventListener('DOMContentLoaded', enableQuick, {once:true});
quick.addEventListener('click', () => soundControl()?.click());
window.addEventListener('stemmen:home-audio', ({ detail }) => {
  quick.setAttribute('aria-pressed', String(detail.playing));
  quick.querySelector('[data-audio-label]').textContent = detail.loading ? (en ? 'Cancel loading' : 'Avbryt lasting') : detail.playing
    ? (en ? 'Pause sound' : 'Sett lyd på pause') : (en ? 'Enable sound' : 'Slå på lyd');
});
for (const link of document.querySelectorAll('[data-film-launch]')) {
  link.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    window.SJFilmPlayer?.openJourney(event, en ? 'en' : 'no', link);
    const film = document.querySelector('.sj-film-dialog[open] video');
    // This button explicitly starts the soundtrack as well as the picture.
    if (film) film.muted = false;
  });
}

const narrow = window.matchMedia('(max-width: 760px)');
const rooms = document.querySelector('.rooms');
const shortcuts = [...document.querySelectorAll('[data-room-link]')];
const panes = shortcuts.map(a => document.getElementById(a.dataset.roomLink));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let activePane = 0;
function sizeRoom() {
  rooms.style.height = narrow.matches ? Math.ceil(panes[activePane].getBoundingClientRect().height) + 'px' : '';
}
const roomSizes = new ResizeObserver(sizeRoom);
panes.forEach(pane => roomSizes.observe(pane));
function active(index) {
  activePane = index;
  sizeRoom();
  shortcuts.forEach((a, i) => a.setAttribute('aria-current', i === index ? 'true' : 'false'));
  panes.forEach((pane, i) => {pane.inert = narrow.matches && i !== index;});
}
function showRoom(index, smooth = false) {
  if (!narrow.matches) { active(index); return; }
  rooms.scrollTo({left:panes[index].offsetLeft - rooms.offsetLeft,behavior:smooth && !reduced.matches ? 'smooth':'instant'});
  active(index);
}
function restore() {
  rooms.classList.add('touch-rooms');
  showRoom(location.hash === '#gallery' || query.has('work') ? 1 : 0);
}
shortcuts.forEach((a, i) => a.addEventListener('click', event => {
  if (!narrow.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(history.state,'',a.hash);
  showRoom(i, true);
  window.dispatchEvent(new CustomEvent('stemmen:room-selected',{detail:{room:i?'gallery':'gate'}}));
}));
let scrolling;
rooms.addEventListener('scroll', () => {
  if (!narrow.matches) return;
  clearTimeout(scrolling);
  scrolling = setTimeout(() => {
    const index = Math.round(rooms.scrollLeft / rooms.clientWidth);
    active(index);
    window.dispatchEvent(new CustomEvent('stemmen:room-selected',{detail:{room:index?'gallery':'gate'}}));
  }, 90);
}, {passive:true});
window.addEventListener('hashchange',restore);
narrow.addEventListener('change',restore);
restore();

// Mobile snap panes scroll horizontally inside the page. Keep the publication
// shortcut reachable when vertical scrolling has taken its original offscreen.
const prison = document.querySelector('#prison');
const latestRail = document.createElement('button');
latestRail.className = 'latest-rail';
latestRail.hidden = true;
latestRail.type = 'button';
document.body.append(latestRail);
let railFrame = 0;
function updateLatestRail() {
  railFrame = 0;
  const anchor = prison.querySelector('[data-latest-published]');
  const gate = prison.getBoundingClientRect();
  const show = anchor && !prison.inert && anchor.getBoundingClientRect().bottom < 2 &&
    gate.bottom > 62 && !document.querySelector('dialog[open]');
  latestRail.hidden = !show;
  if (show) {
    const strip = anchor.closest('.prison-latest') || anchor;
    const label = strip.textContent.trim().replace(/\s+/g,' ');
    if (latestRail.textContent !== label) latestRail.textContent = label;
  }
}
function queueRail() { if (!railFrame) railFrame=requestAnimationFrame(updateLatestRail); }
window.addEventListener('scroll',queueRail,{passive:true});
window.addEventListener('resize',queueRail,{passive:true});
new MutationObserver(queueRail).observe(prison,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','hidden']});
latestRail.addEventListener('click', () => {
  prison.querySelector('[data-latest-published]')?.click();
  const daybook = document.getElementById('prison-daybook');
  if (daybook) {daybook.scrollIntoView({block:'start'}); daybook.querySelector('input[type=date]')?.focus({preventScroll:true});}
});
