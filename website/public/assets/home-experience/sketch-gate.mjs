// Keep the archive, author filters and permanent article URLs in the existing
// gate component. Read only published same-origin pages for the in-gate reader.
const prison = document.querySelector('#prison [data-home-prison]');
const english = document.documentElement.lang.startsWith('en');
const copy = english
  ? { choose: 'Read an entry', full: 'Open the full entry', reader: 'Diary extract' }
  : { choose: 'Velg innlegg', full: 'Åpne hele innlegget', reader: 'Fra dagboken' };
const cache = new Map();
let currentLinks = [];
let currentURL = '';
let reader;
let selector;
let readingText;
let fullLink;
let continueButton;
let pending;
let requestToken = 0;

function readParagraphs(html, maximum = 3) {
  // Parse inertly in a template: images, video and scripts from the article never load.
  const source = document.createElement('template');
  source.innerHTML = html;
  const root = source.content.querySelector('main article, main .reading, main');
  if (!root) return [];
  const heading = root.querySelector('h1');
  const authored = root.querySelector('.passage') ? '.passage p' :
    root.querySelector('div[lang] p') ? 'div[lang] p' : 'p';
  return Array.from(root.querySelectorAll(authored))
    .filter(p => !p.closest('figure, nav, footer, details, aside, .note, .metadata, .ppt-tools, .editorial-note'))
    .filter(p => !heading || Boolean(heading.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING))
    .filter(p => !p.querySelector('time, button, select'))
    .filter(p => p.textContent.trim().length >= 20 && !/^\d{1,2}[./]\d{1,2}[./]\d{4}/.test(p.textContent.trim()))
    .slice(0, maximum)
    .map(p => ({
      text: p.textContent.trim(),
      lang: p.closest('[lang]')?.lang || source.content.querySelector('html')?.lang || ''
    }));
}

// A letter can include megabytes of inline evidence below the text. Only
// download its opening for the gate; the article link opens the complete source.
async function loadOpening(url, signal) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { Range: 'bytes=0-65535' },
    signal
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html') ||
      new URL(response.url).origin !== location.origin) return [];
  if (!response.body) return readParagraphs(await response.text());
  const stream = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let html = '';
  try {
    while (bytes < 65536) {
      const { value, done } = await stream.read();
      if (done) break;
      const chunk = value.subarray(0, 65536 - bytes);
      html += decoder.decode(chunk, { stream: true });
      bytes += chunk.length;
    }
  } finally {
    await stream.cancel();
  }
  return readParagraphs(html + decoder.decode());
}

async function selectArticle(url) {
  pending?.abort();
  const token = ++requestToken;
  currentURL = url;
  const selected = currentLinks.find(link => link.href === url);
  if (!selected) return;
  for (const link of currentLinks) {
    link.closest('li').toggleAttribute('data-sketch-selected', link === selected);
  }
  const list = selected.closest('ul');
  const item = selected.closest('li');
  if (list && item && list.scrollHeight > list.clientHeight) {
    list.scrollTop += item.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }
  selector.value = url;
  fullLink.href = url;
  continueButton.hidden = true;
  readingText.replaceChildren();
  reader.scrollTop = 0;
  const parsedURL = new URL(url);
  if (parsedURL.origin !== location.origin || !/^\/(?:en\/)?(?:dagbok|boken)\//.test(parsedURL.pathname)) return;
  try {
    let paragraphs = cache.get(url);
    if (!paragraphs) {
      pending = new AbortController();
      paragraphs = await loadOpening(url, pending.signal);
      cache.set(url, paragraphs);
    }
    if (token !== requestToken || !reader.isConnected) return;
    const fragment = document.createDocumentFragment();
    for (const paragraph of paragraphs) {
      const p = document.createElement('p');
      p.textContent = paragraph.text;
      if (paragraph.lang) p.lang = paragraph.lang;
      fragment.append(p);
    }
    readingText.replaceChildren(fragment);
    continueButton.hidden = paragraphs.length < 3;
  } catch {
    // The permanent article link remains available even if the preview fails.
  }
}

function syncArchive() {
  const scene = prison.querySelector('.prison-archive');
  if (!scene) return;
  if (!scene.querySelector('.sketch-tally')) {
    const marks = document.createElement('span');
    marks.className = 'sketch-tally';
    marks.setAttribute('aria-hidden', 'true');
    marks.textContent = 'IIII';
    scene.append(marks);
  }
  const book = scene.querySelector('.prison-daybook');
  const links = Array.from(book?.querySelectorAll('.prison-entry-list a.prison-action') || []);
  if (!links.length) {
    currentLinks = [];
    if (currentURL) {
      currentURL = '';
      ++requestToken;
      pending?.abort();
    }
    reader?.remove();
    return;
  }
  if (!reader || !book.contains(reader)) {
    reader = document.createElement('section');
    reader.className = 'sketch-letter';
    reader.tabIndex = 0;
    reader.setAttribute('aria-label', copy.reader);
    selector = document.createElement('select');
    selector.className = 'sketch-letter-choice';
    selector.setAttribute('aria-label', copy.choose);
    selector.addEventListener('change', () => {
      const url = selector.value;
      window.dispatchEvent(new CustomEvent('stemmen:gate-turn', {
        detail: { atClosed: () => selectArticle(url) }
      }));
    });
    readingText = document.createElement('div');
    readingText.className = 'sketch-letter-text';
    fullLink = document.createElement('a');
    fullLink.className = 'sketch-letter-full';
    fullLink.textContent = copy.full;
    continueButton = document.createElement('button');
    continueButton.type = 'button';
    continueButton.className = 'sketch-letter-continue';
    continueButton.textContent = english ? 'Keep reading inside the gate' : 'Les videre i porten';
    continueButton.addEventListener('click', async () => {
      const url = currentURL;
      const token = requestToken;
      continueButton.disabled = true;
      try {
        pending = new AbortController();
        const response = await fetch(url, { credentials: 'same-origin', signal: pending.signal });
        if (!response.ok || !response.headers.get('content-type')?.includes('text/html') ||
            new URL(response.url).origin !== location.origin) return;
        const all = readParagraphs(await response.text(), Infinity);
        if (token !== requestToken || !reader.isConnected) return;
        const fragment = document.createDocumentFragment();
        for (const row of all.slice(readingText.children.length)) {
          const p = document.createElement('p');
          p.textContent = row.text;
          if (row.lang) p.lang = row.lang;
          fragment.append(p);
        }
        const next = fragment.firstElementChild;
        readingText.append(fragment);
        continueButton.hidden = true;
        if (next) {
          next.tabIndex = -1;
          next.focus({ preventScroll: true });
          reader.scrollTop += next.getBoundingClientRect().top - reader.getBoundingClientRect().top;
        } else fullLink.focus({ preventScroll: true });
      } catch {
        if (token === requestToken) fullLink.focus({ preventScroll: true });
      } finally {
        continueButton.disabled = false;
      }
    });
    reader.append(selector, readingText, continueButton, fullLink);
    book.append(reader);
    currentLinks = [];
    currentURL = '';
  }
  if (links.length === currentLinks.length &&
    links.every((link, i) => link === currentLinks[i] && selector.options[i]?.value === link.href)) return;
  currentLinks = links;
  selector.replaceChildren(...links.map(link => {
    const author = link.closest('li')?.querySelector('.prison-entry-meta')?.textContent || '';
    return new Option(link.textContent + ' · ' + author, link.href);
  }));
  selector.hidden = links.length < 2;
  book.toggleAttribute('data-sketch-multiple', links.length > 1);
  selectArticle(links[0].href);
}

if (prison) {
  new MutationObserver(syncArchive).observe(prison, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['href', 'hidden']
  });
  syncArchive();
}
