// Kortene i porten og «Følg oss» på tre språk.
// Ingen oppdiktede tall og ingen knapper uten virkning: «Les» åpner innlegget, «Del» åpner Facebook.
import { language } from './sprak.mjs';

const TEXT = {
  no: { folg: 'Følg oss', liker: '👍 Liker', kommenter: '💬 Kommenter', del: '↗ Del', knapp: 'Del', sted: 'Bergen fengsel', ikke: 'Ikke delt på Facebook ennå', nav: ['Følg dagboken', 'Følg galleriet'] },
  en: { folg: 'Follow us', liker: '👍 Like', kommenter: '💬 Comment', del: '↗ Share', knapp: 'Share', sted: 'Bergen Prison', ikke: 'Not shared on Facebook yet', nav: ['Follow the diary', 'Follow the gallery'] },
  zh: { folg: '关注我们', liker: '👍 赞', kommenter: '💬 评论', del: '↗ 分享', knapp: '分享', sted: '卑尔根监狱', ikke: '尚未在 Facebook 发布', nav: ['关注日记', '关注画廊'] },
};

// Daniel 28.12: alle innleggene er fra Bergen fengsel.
// Til innlegget er delt, går «Liker» og «Kommenter» til dagbokens Facebook-side. data-fb på kortet gir lenken til selve innlegget.
const PAGE = 'https://www.facebook.com/profile.php?id=61598232475500';

const cards = [...document.querySelectorAll('.door .post')].map(post => {
  const title = post.querySelector('.tt');
  const row = document.createElement('div');
  row.className = 'handling';
  row.innerHTML = '<span></span><a data-liker target="_blank" rel="noopener noreferrer"></a><a data-kommenter target="_blank" rel="noopener noreferrer"></a><a data-del target="_blank" rel="noopener noreferrer"></a>';
  post.append(row);
  let place = null;
  if (post.querySelector('.meta time')) {
    place = document.createElement('span');
    post.querySelector('.meta time').after(place);
  }
  return { post, title, row, place };
});

// Én «Del»-plate på hver side nederst
const shares = [...document.querySelectorAll('.foot-group')].map(group => {
  const gallery = group.classList.contains('gallery-foot');
  const url = 'https://thevoicefrominside.dev/' + (gallery ? 'kunstfellesskap/#galleri' : '');
  const link = document.createElement('a');
  link.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.addEventListener('click', event => {
    if (!navigator.share) return;
    event.preventDefault();
    navigator.share({ url }).catch(() => {});
  });
  group.querySelector('.five-social')?.remove();
  group.append(link);
  return link;
});

// Venstre betongsøyle, lik de tre andre
const left = document.createElement('i');
left.className = 'soyle-bv';
left.setAttribute('aria-hidden', 'true');
document.querySelector('.page').append(left);

const prisonRail = document.querySelector('.kanaler-fengsel'), galleryRail = document.querySelector('.kanaler-galleri');
const channel = (rail, host) => rail.querySelector('a[href*="' + host + '"]');
const tiktok = channel(prisonRail, 'tiktok'), substack = channel(prisonRail, 'substack');
if (tiktok && substack) {
  const gap = tiktok.cloneNode(true);
  gap.removeAttribute('href');
  gap.removeAttribute('aria-label');
  gap.setAttribute('aria-hidden', 'true');
  gap.style.visibility = 'hidden';
  channel(galleryRail, 'youtube').after(gap);
  galleryRail.append(substack.cloneNode(true));
}

// Skjoldet i fengselet er samme merke som i galleriet, boltet på veggen
const bolted = document.createElement('i');
bolted.className = 'skjold boltet';
bolted.setAttribute('aria-hidden', 'true');
bolted.innerHTML = '<b></b><b></b><b></b><b></b>';
document.querySelector('.half.prison').append(bolted);

// Skjoldet midt over galleriet
const crest = document.createElement('i');
crest.className = 'skjold';
crest.setAttribute('aria-hidden', 'true');
document.querySelector('.half.gallery').append(crest);

const update = () => {
  const text = TEXT[language()];
  for (const { post, title, row, place } of cards) {
    const [note, like, comment, share] = row.children;
    const url = new URL(title.getAttribute('href'), 'https://thevoicefrominside.dev/').href;
    note.textContent = post.dataset.fb ? '' : text.ikke;
    like.textContent = text.liker;
    comment.textContent = text.kommenter;
    like.href = comment.href = post.dataset.fb || PAGE;
    share.textContent = text.del;
    share.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    if (place) place.textContent = ' · ' + text.sted;
  }
  for (const link of shares) link.textContent = text.knapp;
  for (const label of document.querySelectorAll('[data-folg]')) label.textContent = text.folg;
  document.querySelectorAll('.kanaler').forEach((nav, i) => nav.setAttribute('aria-label', text.nav[i]));
};
new MutationObserver(() => requestAnimationFrame(update)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
update();

// Søylene og porten er tegnet for 1440 punkter. På PC skaleres hele forsiden som ett bilde,
// så rillene, søylene og menyene står likt i alle vindusstørrelser.
const page = document.querySelector('.page');
const pc = matchMedia('(min-width:961px)');
// Reglene for smale PC-vinduer trengs ikke når siden skaleres; de ville flyttet på ting.
const narrow = [];
for (const sheet of document.styleSheets) {
  if (!/\/(forside|pynt)\.css/.test(sheet.href || '')) continue;
  for (const rule of sheet.cssRules) {
    if (rule.media && /min-width:\s*961px\) and \(max-width/.test(rule.media.mediaText)) narrow.push([rule.media, rule.media.mediaText]);
  }
}
const fit = () => {
  for (const [media, text] of narrow) media.mediaText = pc.matches ? 'not all' : text;
  const root = document.documentElement;
  root.classList.toggle('skalert', pc.matches);
  if (!pc.matches) { page.style.width = page.style.maxWidth = page.style.zoom = ''; return; }
  const wanted = Math.min(root.clientWidth, Math.max(1440, (root.clientHeight - 100) * 1.97));
  page.style.width = page.style.maxWidth = '1440px';
  page.style.zoom = wanted / 1440;
};
addEventListener('resize', fit);
fit();
