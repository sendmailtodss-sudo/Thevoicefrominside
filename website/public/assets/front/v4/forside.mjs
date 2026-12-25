// Forsiden, design B: karusellen, porten, filmen og språkvalget.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const language = () => { const l = document.documentElement.lang; return l.startsWith('zh') ? 'zh' : l.startsWith('en') ? 'en' : 'no'; };

// Språk: originalteksten huskes, så man kan bytte fram og tilbake. [engelsk, kinesisk]
const WORDS = {
 "99 problemer": [
  "99 Problems",
  "99个问题"
 ],
 "Støtt prosjektet": [
  "Support us",
  "支持本项目"
 ],
 "Galleriet": [
  "The Gallery",
  "画廊"
 ],
 "Webshop": [
  "Web Shop",
  "网店"
 ],
 "Forumet": [
  "The Forum",
  "论坛"
 ],
 "Om oss": [
  "About us",
  "关于我们"
 ],
 "Kontakt": [
  "Contact",
  "联系"
 ],
 "Se på Facebook": [
  "View on Facebook",
  "在Facebook上查看"
 ],
 "Hit, men ikke lenger": [
  "This far, but no further",
  "到此为止"
 ],
 "På rastgården": [
  "In the exercise yard",
  "在放风场"
 ],
 "Alarmen!": [
  "The alarm!",
  "警报！"
 ],
 "Svaret mitt til regionen": [
  "My reply to the region",
  "我给大区的答复"
 ],
 "O-Dog": [
  "O-Dog",
  "O-Dog"
 ],
 "Vi krever svar!": [
  "We demand answers!",
  "我们要求答复！"
 ],
 "G.I. Joe": [
  "G.I. Joe",
  "G.I. Joe"
 ],
 "Fem minutter i skolegangen": [
  "Five minutes in the school corridor",
  "学校走廊里的五分钟"
 ],
 "Normalitetsprinsippet": [
  "The principle of normality",
  "正常化原则"
 ],
 "Kampsportutstyr · 500 fights": [
  "Martial arts gear · 500 fights",
  "格斗装备 · 500场比赛"
 ],
 "Når dørene til kunnskapen stenges": [
  "When the doors to knowledge close",
  "当知识之门关闭"
 ],
 "Skolebenken": [
  "The school bench",
  "课桌"
 ],
 "Treningsbeltet": [
  "The training belt",
  "训练腰带"
 ],
 "Fanger til gjenbruk": [
  "Prisoners for reuse",
  "可回收的囚犯"
 ],
 "LAR bak murene": [
  "Opioid treatment behind the walls",
  "高墙内的阿片类替代治疗"
 ],
 "GJENBRUK": [
  "REUSE",
  "再利用"
 ],
 "GJENBRUK II": [
  "REUSE II",
  "再利用 II"
 ],
 "UNDER OVERFLATEN": [
  "BELOW THE SURFACE",
  "表面之下"
 ],
 "Boken: 99 problemer og 1 ass. direktør": [
  "The book: 99 Problems and 1 Assistant Director",
  "书：99个问题和1个副所长"
 ],
 "Dagboken: nyeste innlegg øverst, rull for å se eldre innlegg": [
  "The diary: newest post at the top, scroll for older posts",
  "日记：最新文章在最上面，滚动查看更早的文章"
 ],
 "Fengselsporten med krone, skjold med diamant og stålbokstavene KriminalSorgen og Dagbok fra innsiden": [
  "The prison gate with a crown, a shield with a diamond and the steel letters KriminalSorgen and Diary from the inside",
  "监狱大门，有皇冠、带钻石的盾牌，以及钢制字母 KriminalSorgen 和“来自内部的日记”"
 ],
 "Galleriet fra filmen: en lys hvit hall med gullrammer, spørsmålstegn og en gyllen dør i enden": [
  "The gallery from the film: a bright white hall with gold frames, question marks and a golden door at the end",
  "电影中的画廊：明亮的白色大厅，金色画框、问号，尽头有一扇金门"
 ],
 "Fengselet: følg oss og mer": [
  "The prison: follow us and more",
  "监狱：关注我们及更多"
 ],
 "Galleriet: følg oss og mer": [
  "The gallery: follow us and more",
  "画廊：关注我们及更多"
 ],
 "Hovedmeny fengselet": [
  "Main menu, the prison",
  "主菜单：监狱"
 ],
 "Hovedmeny galleriet": [
  "Main menu, the gallery",
  "主菜单：画廊"
 ],
 "Kunstverk fra innsiden": [
  "Artworks from the inside",
  "来自内部的艺术作品"
 ],
 "Spill av filmen": [
  "Play the film",
  "播放影片"
 ],
 "Språk": [
  "Language",
  "语言"
 ],
 "Ikke lagt ut på Facebook ennå": [
  "Not on Facebook yet",
  "尚未发布到Facebook"
 ],
 "Liker:": [
  "Likes:",
  "点赞："
 ],
 "Kommentarer:": [
  "Comments:",
  "评论："
 ],
 "Se verket": [
  "See the work",
  "查看作品"
 ],
 "Kunstneren": [
  "The artist",
  "艺术家"
 ],
 "Del på Facebook": [
  "Share on Facebook",
  "分享到Facebook"
 ],
 "Diamanten: spill av filmen": [
  "The diamond: play the film",
  "钻石：播放影片"
 ],
 "Fengselet": [
  "The prison",
  "监狱"
 ],
 "Dagbok fra innsiden": [
  "Diary from the inside",
  "来自内部的日记"
 ],
 "Hopp til innholdet": [
  "Skip to content",
  "跳到内容"
 ]
};
const PATTERNS = [[/INNSATT/g, ['INMATE', '囚犯']], [/Innsatt/g, ['Inmate', '囚犯']], [/, kommer$/, [', coming', '，即将推出']]];
const column = () => ({ no: -1, en: 0, zh: 1 })[language()];
const translate = (text, k) => {
  if (k < 0) return text;
  const key = text.trim();
  if (WORDS[key]) return text.replace(key, () => WORDS[key][k]);
  return PATTERNS.reduce((out, [pattern, to]) => out.replace(pattern, to[k]), text);
};
const texts = new WeakMap(), attributes = new WeakMap();
function setLanguage(lang) {
  document.documentElement.lang = { zh: 'zh-Hans', en: 'en' }[lang] || 'nb';
  const k = column();
  const walk = document.createTreeWalker(document.querySelector('#main'), NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode());) {
    if (node.parentElement.closest('.lang, #cap .name')) continue;
    if (!texts.has(node)) texts.set(node, node.nodeValue);
    node.nodeValue = translate(texts.get(node), k);
  }
  for (const el of document.querySelectorAll('#main [aria-label], #main [alt], #main [title]')) {
    if (el.closest('.lang button')) continue;
    if (!attributes.has(el)) attributes.set(el, ['aria-label', 'alt', 'title'].filter(a => el.hasAttribute(a)).map(a => [a, el.getAttribute(a)]));
    for (const [name, value] of attributes.get(el)) el.setAttribute(name, translate(value, k));
  }
  // Engelsk tekst får engelske sider der de finnes. Kinesisk har ingen egne sider ennå.
  for (const el of document.querySelectorAll('[data-en]')) el.href = lang === 'en' ? el.dataset.en : el.dataset.no;
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.lang === lang));
  caption();
}
for (const button of document.querySelectorAll('.lang button')) button.addEventListener('click', () => {
  setLanguage(button.lang);
  try { localStorage.setItem('tvfi-lang', button.lang); } catch { /* Valget gjelder da bare nå. */ }
});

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
  { image: 'verk-gjenbruk.webp', title: 'GJENBRUK', page: '/kunstfellesskap/verk/gjenbruk/' },
  { image: 'verk-under-overflaten.webp', title: 'UNDER OVERFLATEN', page: '/kunstfellesskap/verk/book-page-352/' },
  { image: 'verk-gjenbruk2.webp', title: 'GJENBRUK II', page: '/kunstfellesskap/verk/gjenbruk/' },
];
const COUNT = 9, belt = document.querySelector('#belt'), cap = document.querySelector('#cap'), hall = belt.parentElement;
let current = 0;
function caption() {
  const work = WORKS[current % WORKS.length], k = column();
  cap.querySelector('[data-title]').textContent = translate(work.title, k);
  cap.querySelector('small').textContent = translate('Innsatt 260146', k);
  cap.querySelector('.name').href = cap.querySelector('[data-work]').href = work.page;
  cap.querySelector('[data-share]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent('https://thevoicefrominside.dev' + work.page);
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

document.querySelector('.lang').hidden = false;
let saved = 'nb';
try { saved = localStorage.getItem('tvfi-lang') || 'nb'; } catch { /* Norsk er standard. */ }
if (saved !== 'nb') setLanguage(saved);
