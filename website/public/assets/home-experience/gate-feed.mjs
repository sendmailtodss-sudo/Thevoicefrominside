// Every diary entry inside the prison gate, newest first, each with its Facebook line.
const english = document.documentElement.lang.startsWith('en');
const index = english ? '/en/dagbok/' : '/dagbok/';
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
async function load() {
  const [html, facebook, counts] = await Promise.all([
    fetch(index).then(r => { if (!r.ok) throw Error('diary'); return r.text(); }),
    fetch('/assets/home-experience/facebook-posts.json').then(r => r.ok ? r.json() : {}).catch(() => ({})),
    fetch('/api/facebook').then(r => r.ok ? r.json() : {}).catch(() => ({})),
  ]);
  const page = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...page.querySelectorAll('[data-diary-entry-row]')].map(row => {
    const time = row.querySelector('time');
    const path = row.getAttribute('href');
    return {
      path, iso: time?.getAttribute('datetime') || '', date: time?.textContent.trim() || '',
      author: row.querySelector('.diary-author')?.textContent.split('·')[0].trim() || '',
      title: row.querySelector('.diary-entry-title')?.textContent.trim() || '',
      post: facebook[path] && { ...facebook[path], ...counts[facebook[path].url.split('/').pop()] },
    };
  });
  if (!rows.length) throw Error('diary');
  return rows.sort((a, b) => b.iso.localeCompare(a.iso));
}
function item(entry) {
  const row = make('li', 'gate-feed-item');
  const link = make('a', 'gate-feed-entry');
  // A published post opens straight on Facebook; the rest open on the site.
  const onFacebook = entry.post?.url?.startsWith('https://facebook.com/');
  link.href = onFacebook ? entry.post.url : entry.path;
  if (onFacebook) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  link.append(make('span', 'gate-feed-meta', [entry.date, entry.author].filter(Boolean).join(' · ')), make('strong', '', entry.title));
  row.append(link);
  // Counts are shown only when they are real numbers read from Facebook.
  if (entry.post?.url?.startsWith('https://facebook.com/')) {
    const line = make('a', 'gate-feed-facebook');
    line.href = entry.post.url; line.target = '_blank'; line.rel = 'noopener noreferrer';
    const { likes, comments } = entry.post;
    if (Number.isInteger(likes)) line.append(make('span', '', `👍 ${likes}`));
    if (Number.isInteger(comments)) line.append(make('span', '', `${comments} ${english ? 'comments' : 'kommentarer'}`));
    line.append(make('span', '', english ? 'Like and comment on Facebook' : 'Lik og kommenter på Facebook'));
    row.append(line);
  } else {
    row.append(make('p', 'gate-feed-facebook is-missing', english ? 'Not yet on Facebook' : 'Ikke lagt ut på Facebook ennå'));
  }
  return row;
}
async function mount(scene) {
  try {
    const rows = await load();
    const feed = make('section', 'gate-feed');
    feed.setAttribute('aria-label', english ? 'Diary from Inside' : 'Dagbok fra innsiden');
    const list = make('ol');
    list.append(...rows.map(item));
    feed.append(make('h3', '', english ? 'Diary from Inside' : 'Dagbok fra innsiden'), list);
    scene.append(feed);
    scene.classList.add('has-gate-feed');
  } catch { /* The existing latest-entry panel stays as the fallback. */ }
}
const host = document.querySelector('[data-home-prison]');
if (host) {
  const find = () => host.querySelector('.prison-scene');
  if (find()) mount(find());
  else new MutationObserver((_, observer) => { if (find()) { observer.disconnect(); mount(find()); } }).observe(host, { childList: true, subtree: true });
}
