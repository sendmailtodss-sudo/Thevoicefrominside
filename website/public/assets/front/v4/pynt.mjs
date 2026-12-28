// Kortene i porten og «Følg oss» på tre språk.
// Ingen oppdiktede tall og ingen knapper uten virkning: «Les» åpner innlegget, «Del» åpner Facebook.
import { language } from './sprak.mjs';

const TEXT = {
  no: { folg: 'Følg oss', les: 'Les innlegget', del: '↗ Del', ikke: 'Ikke delt på Facebook ennå', nav: ['Følg dagboken', 'Følg galleriet'] },
  en: { folg: 'Follow us', les: 'Read the entry', del: '↗ Share', ikke: 'Not shared on Facebook yet', nav: ['Follow the diary', 'Follow the gallery'] },
  zh: { folg: '关注我们', les: '阅读全文', del: '↗ 分享', ikke: '尚未在 Facebook 发布', nav: ['关注日记', '关注画廊'] },
};

const cards = [...document.querySelectorAll('.door .post')].map(post => {
  const title = post.querySelector('.tt');
  const row = document.createElement('div');
  row.className = 'handling';
  row.innerHTML = '<span></span><a data-les></a><a data-del target="_blank" rel="noopener noreferrer"></a>';
  post.append(row);
  return { title, row };
});

const update = () => {
  const text = TEXT[language()];
  for (const { title, row } of cards) {
    const [note, read, share] = row.children;
    const url = new URL(title.getAttribute('href'), 'https://thevoicefrominside.dev/').href;
    note.textContent = text.ikke;
    read.textContent = text.les;
    read.href = title.getAttribute('href');
    share.textContent = text.del;
    share.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  }
  for (const label of document.querySelectorAll('[data-folg]')) label.textContent = text.folg;
  document.querySelectorAll('.kanaler').forEach((nav, i) => nav.setAttribute('aria-label', text.nav[i]));
};
new MutationObserver(() => requestAnimationFrame(update)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
update();
