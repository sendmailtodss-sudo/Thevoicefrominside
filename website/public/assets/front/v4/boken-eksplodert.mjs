// Boken går fra hverandre i ark og samles igjen mens man blar. Bare ekte innlegg fra dagboken.
const T = {
  no: ['Boken, ark for ark', 'Bla nedover. Dette er innlegg fra dagboken så langt. Får vi en bokavtale, velger en kurator 99.', '<i>99</i> problemer', 'og 1 ass. direktør', 'Din historie', 'Det neste arket kan være ditt', 'Innsatt', 'Bak murene'],
  en: ['The book, page by page', 'Scroll down. These are diary entries so far. If we get a book deal, a curator will choose 99.', '<i>99</i> problems', 'and 1 asst. director', 'Your story', 'The next page could be yours', 'Inmate', 'Behind the walls'],
  zh: ['这本书，一页一页', '向下滚动。这些是日记中已有的文章。如果签下出版合同，将由一位编选者挑选99篇。', '<i>99</i>个问题', '和1位助理监狱长', '你的故事', '下一页可以是你的', '囚犯', '高墙之内']
};
const ARK = [
  ['Alarmen!', '250418', '/dagbok/alarmen/'],
  ['På rastgården', '260294', '/dagbok/pa-rastgarden/'],
  ['Fem minutter i skolegangen', '250418', '/dagbok/fem-minutter-i-skolegangen/'],
  ['O-Dog', '260146', '/dagbok/2026-11-11-o-dog/'],
  ['Vi krever svar!', '260146', '/dagbok/2026-11-09-vi-krever-svar/'],
  ['G.I. Joe', '260146', '/dagbok/2026-11-07-gi-joe/'],
  ['500 fights', '260146', '/dagbok/trening/'],
  ['LAR bak murene', '260146', '/dagbok/lar-bak-murene/']
];
const lang = () => { const l = document.documentElement.lang; return l.startsWith('zh') ? 'zh' : l.startsWith('en') ? 'en' : 'no'; };
const host = document.querySelector('.xb');
const stack = host.querySelector('.xb-stack');
const el = (tag, cls, html) => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };
function draw() {
  const t = T[lang()];
  host.querySelector('h2').textContent = t[0];
  host.querySelector(':scope>p').textContent = t[1];
  const layers = [el('div', 'xb-ark xb-omslag', `<b>${t[2]}</b><span>${t[3]}</span>`)];
  for (const [title, nr, href] of ARK) {
    const a = el('a', 'xb-ark', `<b lang="nb">${title}</b><span>${t[6]} ${nr}</span>`);
    a.href = lang() === 'en' ? '/en' + href : lang() === 'zh' ? href + '?lang=zh-Hans' : href;
    layers.push(a);
  }
  const din = el('a', 'xb-ark xb-din', `<b>${t[4]}</b><span>${t[5]}</span>`);
  din.href = 'mailto:kontakt@thevoicefrominside.dev?subject=Min%20historie%20til%20Dagbok%20fra%20innsiden';
  layers.push(din, el('div', 'xb-ark xb-bak', `<span>${t[7]}</span>`));
  const mid = (layers.length - 1) / 2;
  layers.forEach((n, i) => { n.style.setProperty('--o', i - mid); n.style.setProperty('--i', i - mid); n.style.setProperty('--z', layers.length - i); });
  stack.replaceChildren(...layers);
}
function move() {
  let e = document.elementFromPoint(innerWidth / 2, 2), top = 0;
  for (; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position) && !e.closest('.xb')) { top = Math.max(0, e.getBoundingClientRect().bottom); break; }
  if (top < innerHeight / 3) host.style.setProperty('--top', top + 'px');
  const r = host.querySelector('.xb-track').getBoundingClientRect();
  const s = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  // 0–35 %: går fra hverandre. 35–70 %: ligger åpen. 70–100 %: samles.
  const x = s < .35 ? s / .35 : s > .7 ? (1 - s) / .3 : 1;
  const p = x * x * (3 - 2 * x);
  stack.style.setProperty('--p', p.toFixed(3));
  stack.dataset.open = p > .5 ? '1' : '0';
}
draw(); move();
addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
addEventListener('resize', move);
new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
