// Forsiden, design B: karusellen, porten, filmen og språkvalget.
import { language, column, translate, startLanguage } from './sprak.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Filmen: diamanten og spill-knappen åpner sidens egen filmspiller. Uten skript virker lenken.
for (const link of document.querySelectorAll('[data-film]')) link.addEventListener('click', event => {
  if (window.SJFilmPlayer) window.SJFilmPlayer.openJourney(event, language(), link);
});

// Porten: seksjonene mørkner når de ruller inn under buen eller ned bak terskelen.
const door = document.querySelector('#door');
const roll = () => {
  if (still) return;
  const height = door.clientHeight, top = door.scrollTop;
  for (const post of door.querySelectorAll('.post')) {
    const y = post.offsetTop - top, h = post.offsetHeight;
    post.style.filter = y < 0 ? `brightness(${1 - Math.min(1, -y / h) * .55})` : y + h > height ? `brightness(${1 - Math.min(1, (y + h - height) / h) * .25})` : '';
  }
};
const size = () => { door.style.setProperty('--dh', door.clientHeight + 'px'); roll(); };
door.addEventListener('scroll', () => requestAnimationFrame(roll), { passive: true });
new ResizeObserver(size).observe(door);

// Tall fra Facebook vises bare når de er ekte tall. Ellers står streken.
fetch('/api/facebook').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(counts => {
  for (const link of door.querySelectorAll('[data-fb]')) {
    const { likes, comments } = counts[link.dataset.fb] || {};
    for (const [slot, value] of [['likes', likes], ['comments', comments]]) if (Number.isInteger(value)) {
      const node = link.querySelector(`[data-${slot}]`);
      node.textContent = value;
    }
  }
});

// Karusellen: verkene kommer rett mot deg på midtlinjen, stopper, svinger ut og går tilbake i en oval bue.
const WORKS = [
  { image: 'verk-gjenbruk.webp', title: 'GJENBRUK', key: 'gjenbruk' },
  { image: 'verk-under-overflaten.webp', title: 'UNDER OVERFLATEN', key: 'under-overflaten' },
  { image: 'verk-gjenbruk2.webp', title: 'GJENBRUK II', key: 'gjenbruk-ii' },
];
const COUNT = 9, belt = document.querySelector('#belt'), cap = document.querySelector('#cap'), hall = belt.parentElement;
let current = 0;
function caption() {
  const work = WORKS[current % WORKS.length], k = column();
  const page = (k === 0 ? '/en/creative-community/?' : k === 1 ? '/kunstfellesskap/?lang=zh-Hans&' : '/kunstfellesskap/?') + 'motiv=' + work.key;
  cap.querySelector('[data-title]').textContent = translate(work.title, k);
  cap.querySelector('small').textContent = translate('Innsatt 260146', k);
  cap.querySelector('.name').href = cap.querySelector('[data-work]').href = page;
  cap.querySelector('[data-share]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent('https://thevoicefrominside.dev' + page);
}
const cards = Array.from({ length: COUNT }, (_, i) => {
  const card = document.createElement('div'), image = new Image(675, 900);
  card.className = 'art'; image.alt = ''; image.src = '/assets/front/v4/' + WORKS[i % WORKS.length].image;
  card.append(image); return card;
});
belt.append(...cards);
const HORIZON = 55, SPREAD = 17, WIDTH = 38, NEAR = 1, FAR = 7;
const bezier = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const path = [];
for (let k = 0; k <= 140; k++) path.push([0, FAR + (NEAR - FAR) * k / 140]);
for (let k = 1; k <= 360; k++) path.push([bezier(k / 360, 0, 2.3, 2.3, 0), bezier(k / 360, NEAR, NEAR, FAR, FAR)]);
const lengths = [0];
for (let k = 1; k < path.length; k++) lengths.push(lengths[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
const total = lengths.at(-1), FRONT = lengths[140] / total;
const at = fraction => {
  const f = ((fraction % 1) + 1) % 1, d = f * total;
  let lo = 0, hi = lengths.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lengths[mid] < d) lo = mid; else hi = mid; }
  const r = (d - lengths[lo]) / ((lengths[hi] - lengths[lo]) || 1);
  return [path[lo][0] + (path[hi][0] - path[lo][0]) * r, path[lo][1] + (path[hi][1] - path[lo][1]) * r, f];
};
let offset = 0, held = false, clock = 0, last = 0;
const draw = now => {
  const w0 = belt.clientWidth, h0 = belt.clientHeight;
  cards.forEach((card, i) => {
    const [x, z, f] = at(FRONT + (offset - i) / COUNT), s = NEAR / z;
    const bob = still || held ? 0 : Math.sin(now / 900 + i) * .4 * s;
    const w = WIDTH / 100 * w0, h = w * 4 / 3 + 3.2 / 100 * w0;
    card.style.width = w + 'px';
    card.style.transform = `translate(${(50 + x * SPREAD * s) / 100 * w0 - w / 2}px,${(HORIZON - 2 * s + bob) / 100 * h0 - h / 2}px) scale(${s})`;
    card.style.zIndex = String(Math.round(400 - z * 60));
    card.style.opacity = Math.min(1, .2 + .88 * s) * (f > FRONT + .002 ? .55 : 1);
  });
};
hall.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') held = true; });
hall.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') held = false; });
hall.addEventListener('focusin', () => { held = true; });
hall.addEventListener('focusout', () => { held = hall.classList.contains('on'); });
// På telefon: trykk på verket for å stoppe og se valgene, trykk en gang til for å gå videre.
hall.addEventListener('click', event => { if (!event.target.closest('a') && matchMedia('(hover: none)').matches) held = hall.classList.toggle('on'); });
const STEP = 7, MOVE = 2.2, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const loop = now => {
  const passed = Math.min(.05, (now - last) / 1000); last = now;
  if (!held) { clock += passed; const k = Math.floor(clock / STEP), phase = clock - k * STEP; offset = k + (phase < MOVE ? ease(phase / MOVE) : 1); }
  const next = Math.round(offset) % COUNT;
  if (next !== current) { current = next; caption(); }
  draw(now); requestAnimationFrame(loop);
};
if (still) { draw(0); new ResizeObserver(() => draw(0)).observe(belt); } else requestAnimationFrame(loop);

startLanguage(caption);

const quick = document.querySelector('#quick');
document.querySelector('.quick-open').addEventListener('click', () => quick.showModal());
quick.addEventListener('click', event => {
  if (event.target.closest('a')) quick.close();
});
