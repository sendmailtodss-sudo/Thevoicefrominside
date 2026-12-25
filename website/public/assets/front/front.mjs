// The gate opens on arrival, and closes before the film starts.
const gate = document.querySelector('[data-gate]');
const toggle = document.querySelector('[data-gate-toggle]');
const gem = document.querySelector('.gem');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const set = open => {
  gate.classList.toggle('open', open);
  toggle.textContent = open ? 'Lukk porten' : 'Åpne porten';
  toggle.setAttribute('aria-pressed', String(open));
};
let auto = setTimeout(() => set(true), 900);
toggle.addEventListener('click', () => { clearTimeout(auto); set(!gate.classList.contains('open')); });
gem.addEventListener('click', event => {
  clearTimeout(auto);
  if (!window.SJFilmPlayer) return; // the plain link still plays the film
  event.preventDefault();
  const wait = gate.classList.contains('open') && !still ? 1700 : 0;
  set(false);
  setTimeout(() => window.SJFilmPlayer.openJourney({ preventDefault() {}, currentTarget: gem }, 'no', gem), wait);
});
// Paintings: tap shows the choices, a tap elsewhere or Escape hides them.
const works = [...document.querySelectorAll('.work')];
const show = chosen => works.forEach(work => {
  work.classList.toggle('on', work === chosen);
  work.querySelector('button').setAttribute('aria-expanded', String(work === chosen));
});
works.forEach(work => work.querySelector('button').addEventListener('click', event => {
  event.stopPropagation();
  show(work.classList.contains('on') ? null : work);
}));
addEventListener('click', event => { if (!event.target.closest('.actions')) show(null); });
addEventListener('keydown', event => { if (event.key === 'Escape') show(null); });
// The paintings float around the room. Each one rests in the middle before the next; they stop while you look at one.
const room = document.querySelector('[data-carousel]');
let turn = 0, elapsed = 0, last = 0, held = false;
room.addEventListener('pointerover', () => { held = true; });
room.addEventListener('pointerout', () => { held = false; });
const place = now => {
  const radius = room.clientWidth * .34;
  works.forEach((node, i) => {
    const angle = turn + i / works.length * Math.PI * 2;
    const depth = (Math.cos(angle) + 1) / 2;
    const lift = still ? 0 : Math.sin(now / 1100 + i * 1.7) * 6;
    node.style.transform = `translate(-50%,-50%) translate(${Math.sin(angle) * radius}px,${(depth - .5) * 50 + lift}px) scale(${.46 + depth * .62})`;
    node.style.zIndex = String(1 + Math.round(depth * 30));
  });
};
const REST = 2600, MOVE = 1400;
const tick = now => {
  if (!held && last && !works.some(work => work.matches('.on, :focus-within'))) elapsed += now - last;
  const part = Math.max(0, elapsed % (REST + MOVE) - REST) / MOVE;
  const eased = part * part * (3 - 2 * part);
  turn = (Math.floor(elapsed / (REST + MOVE)) + eased) * Math.PI * 2 / works.length;
  last = now; place(now); requestAnimationFrame(tick);
};
if (still) { place(0); addEventListener('resize', () => place(0)); } else requestAnimationFrame(tick);
