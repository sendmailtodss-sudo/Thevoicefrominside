// Kortene i porten og «Følg oss» på tre språk.
// «Les» åpner nettartikkelen. «Del» deler nettartikkelen på Facebook.
import { language } from './sprak.mjs';

const TEXT = {
  no: { folg: 'Følg oss', liker: '👍 Liker', kommenter: '💬 Kommenter', del: '↗ Del', knapp: 'Del', sted: 'Bergen fengsel', ikke: 'Ikke delt på Facebook ennå', nav: ['Følg dagboken', 'Følg galleriet'] },
  en: { folg: 'Follow us', liker: '👍 Like', kommenter: '💬 Comment', del: '↗ Share', knapp: 'Share', sted: 'Bergen Prison', ikke: 'Not shared on Facebook yet', nav: ['Follow the diary', 'Follow the gallery'] },
  zh: { folg: '关注我们', liker: '👍 赞', kommenter: '💬 评论', del: '↗ 分享', knapp: '分享', sted: '卑尔根监狱', ikke: '尚未在 Facebook 发布', nav: ['关注日记', '关注画廊'] },
};

// Daniel 28.12: alle innleggene er fra Bergen fengsel.
const PAGE = 'https://www.facebook.com/profile.php?id=61598232475500';
const READ = { no: 'Les', en: 'Read', zh: '阅读' };

// Legg bare til likes når antallet er bekreftet for dette innlegget.
const facebookPosts = {
  '/dagbok/lar-bak-murene/': { id: 'pfbid02f3HRJd7j6XEnwN7j6nJ8rQP125pbYSdscdBqbRoKBfWhroDHFMRDNagwPuAvb7gol' },
  '/dagbok/skoleplassen/': { id: 'pfbid0K99oJ3ydWzobbEi5RG1z14ARh8PPxiB37k6nBnzEsmi2rEnaPtMLhz6vuxT4GHF1l' },
  '/dagbok/treningsbeltet/': { id: 'pfbid0349wtcaF3mDmzzWuJAC7KmVQDEcBUSv5W5cV9V978VCp4pXLyF77EQtTsX4Kf5ZESl' },
  '/dagbok/nar-dorene-til-kunnskapen-stenges/': { id: 'pfbid0ChevyQ4cB7aiyntqYZJuVmdvtJARg6oYdZjxiACj85U6iiw5jXPDbX3H5F9DxWMhl' },
  '/dagbok/trening/': { id: 'pfbid0k1ASiYn1PY3mBq6kd9iAtq3LG4xK5sXFMAGVHC7enETGeYmbqZnMstXCEzuLVcFQl' },
};

const cards = [...document.querySelectorAll('.door .post')].map(post => {
  const title = post.querySelector('.tt');
  const row = document.createElement('div');
  row.className = 'handling';
  row.innerHTML = '<span></span><a data-liker target="_blank" rel="noopener noreferrer"></a><a data-kommenter target="_blank" rel="noopener noreferrer"></a><a data-del target="_blank" rel="noopener noreferrer"></a>';
  post.append(row);
  const facebook = facebookPosts[title.dataset.no];
  let article = title;
  if (facebook) {
    // Språkbytte skal bare oppdatere nettartikkelen, ikke Facebook-lenken.
    article = title.cloneNode(false);
    article.removeAttribute('class');
    article.tabIndex = 0;
    row.firstElementChild.after(article);
    for (const key of ['no', 'en', 'zh']) delete title.dataset[key];
    post.dataset.fb = 'https://www.facebook.com/permalink.php?story_fbid=' + facebook.id + '&id=61598232475500';
    title.href = post.dataset.fb;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
  }
  let place = null;
  if (post.querySelector('.meta time')) {
    place = document.createElement('span');
    post.querySelector('.meta time').after(place);
  }
  return { post, article, facebook, row, place };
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

const prisonRail = document.querySelector('.kanaler-fengsel'), galleryRail = document.querySelector('.kanaler-galleri');
const channel = (rail, host) => rail.querySelector('a[href*="' + host + '"]');
const substack = channel(prisonRail, 'substack');
if (substack) {
  galleryRail.append(substack.cloneNode(true));
}

// Fire søyler i full høyde og samme mål: betong, betong speilet, marmor, marmor speilet
for (const nr of [1, 2, 3, 4]) {
  const pillar = document.createElement('i');
  pillar.className = 'lik lik-' + nr;
  pillar.setAttribute('aria-hidden', 'true');
  document.querySelector('.page').append(pillar);
}

// Skjoldet midt over galleriet
const crest = document.createElement('i');
crest.className = 'skjold';
crest.setAttribute('aria-hidden', 'true');
document.querySelector('.half.gallery').append(crest);

const update = () => {
  const text = TEXT[language()];
  for (const { post, article, facebook, row, place } of cards) {
    const [note, like, comment, share] = row.querySelectorAll('span, [data-liker], [data-kommenter], [data-del]');
    const url = 'https://thevoicefrominside.dev' + article.pathname + article.search;
    if (facebook) article.textContent = READ[language()];
    note.textContent = post.dataset.fb ? 'Facebook' : text.ikke;
    like.textContent = text.liker;
    if (Number.isSafeInteger(facebook?.likes) && facebook.likes >= 0) {
      like.textContent += ' ' + facebook.likes.toLocaleString(document.documentElement.lang);
    }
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

// Refresh while the gate is visible, and once on return to the tab.
let refreshTimer;
let loading = false;
async function refreshLikes() {
  clearTimeout(refreshTimer);
  if (document.hidden || loading) return;
  loading = true;
  let likes;
  try {
    const response = await fetch('/api/facebook', { signal: AbortSignal.timeout(8000) });
    const result = response.ok ? await response.json() : null;
    if (result?.status === 'ok') likes = result.likes;
  } catch {
    // Keep the links usable even if Meta is temporarily unavailable.
  } finally {
    loading = false;
    for (const { facebook } of cards) {
      if (!facebook) continue;
      const count = likes?.[facebook.id];
      facebook.likes = Number.isSafeInteger(count) && count >= 0 ? count : undefined;
    }
    update();
    if (!document.hidden) refreshTimer = setTimeout(refreshLikes, 60_000);
  }
}
document.addEventListener('visibilitychange', refreshLikes);
refreshLikes();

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
