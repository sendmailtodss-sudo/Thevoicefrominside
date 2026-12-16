const illustrations = '/design-assets/approved-illustrations/';
const art = (id, titles, image) => ({
  id, titles, image: illustrations + image, type: 'art',
  links: ['/kunstfellesskap/verk/' + id + '/', '/en/creative-community/art/' + id + '/'],
});

const editorial = [
  art('fri-presse', ['Fri presse', 'Free press'], 'fri-presse-c2082aa9b1401973757fc9f9520dada4c4e36ac98651a99a03fe2059e0c37a58.webp'),
  art('lar-bak-murene', ['LAR bak murene', 'LAR behind the walls'], 'lar-bak-murene-80643262351fb9d6e4de954d72707ed2fb72610c7d8a3e6296027439d3b07136.webp'),
  {
    id: 'filmreisen', titles: ['Filmreisen', 'The film journey'], type: 'film',
    image: '/assets/journey/finished/opening-filmreisen-27d8a6a7c090.webp',
    links: ['/#film', '/en/#film'],
  },
  {
    id: 'dna', titles: ['DNA-skulpturen', 'DNA sculpture'], type: 'sculpture',
    image: '/assets/journey/dna.webp', model: '/design-assets/dna-sculpture-trellis2.glb',
    links: ['/galleri-3d/', '/en/galleri-3d/'],
  },
  {
    id: 'romlyd', titles: ['Musikk fra innsiden', 'Music from inside'], type: 'music',
    image: '/assets/journey/finished/music-send-keys-ece802c057c8ad9c.webp',
    links: ['/musikk/', '/en/music/'], audio: '/assets/romlyd/tro.wav',
  },
  art('gjenbruk', ['Gjenbruk', 'Reuse'], 'gjenbruk-c38d5fda603e9bb4f7d6e6bfd6c946aaf7a6db749ae47aadf1e6f38ac39bd797.webp'),
  {
    ...art('fem-minutter-i-skolegangen', ['Fem minutter i skolegangen', 'Five minutes in the school corridor'], ''),
    image: '/design-assets/new-works/fem-minutter-i-skolegangen.webp',
  },
];

const labels = {
  no: {
    heading: 'Galleriet', collection: 'Redaksjonelt utvalg', carousel: 'karusell',
    previous: 'Forrige verk', next: 'Neste verk', pause: 'Hold bildet', resume: 'Fortsett visningen',
    listen: 'Lytt til utdraget', sample: 'Lydprøve · 26 sekunder', soundError: 'Lydprøven kunne ikke spilles.',
    gallery: 'Se hele kunstgalleriet', place: (n) => n + ' av 7', ranked: 'Mest viste verk',
    share: 'Del verket', contact: 'Kontakt om verket', original: 'Se pris og reserver originalen',
    attribution: 'Kreditering', rotate: 'Drei skulpturen', model: 'Se skulpturen i 3D',
    modelError: '3D-visningen kunne ikke åpnes. Stillbildet vises fortsatt.',
    type: {
      art: ['KI-assistert illustrasjon · Innsatt 2601-46', 'Se verket'],
      film: ['Film · Stemmen fra innsiden', 'Åpne filmvisningen'],
      poem: ['Dikt', 'Les diktet'],
      sculpture: ['KI-generert skulptur · Microsoft TRELLIS.2', 'Åpne 3D-galleriet'],
      music: ['Lydprøve · Stemmen fra innsiden', 'Til musikkrommet'],
    },
  },
  en: {
    heading: 'The gallery', collection: 'Editorial selection', carousel: 'carousel',
    previous: 'Previous work', next: 'Next work', pause: 'Hold this work', resume: 'Resume the display',
    listen: 'Listen to the excerpt', sample: 'Audio sample · 26 seconds', soundError: 'The audio sample could not play.',
    gallery: 'Explore the full gallery', place: (n) => n + ' of 7', ranked: 'Most viewed works',
    share: 'Share the work', contact: 'Contact about this work', original: 'View the price and reserve the original',
    attribution: 'Attribution', rotate: 'Turn the sculpture', model: 'View sculpture in 3D',
    modelError: 'The 3D view could not open. The still image remains available.',
    type: {
      art: ['AI-assisted illustration · Innsatt 2601-46', 'View the work'],
      film: ['Film · The Voice from Inside', 'Open the film screening'],
      poem: ['Poetry', 'Read the poem'],
      sculpture: ['AI-generated sculpture · Microsoft TRELLIS.2', 'Open the 3D gallery'],
      music: ['Audio sample · The Voice from Inside', 'Go to the music room'],
    },
  },
};

// The five seconds are dwell time. The artwork motion and the empty frame are separate.
const dwell = 5000;
const withdrawal = 350;
const empty = 260;
const approach = 520;

const catalogUrl = new URL('./gallery-catalog.json', import.meta.url);
const homeOrigin = 'https://thevoicefrominside.dev';
const originalId = /^work_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const mediaPath = /^\/(?:design-assets\/(?:approved-illustrations|new-works|gallery)|assets\/journey(?:\/finished)?)\/[a-zA-Z0-9._-]+\.(?:webp|png|jpg|jpeg)$/;
const localPath = /^\/(?:[a-z0-9-]+\/)+$/;
const prefixes = {
  art: ['/kunstfellesskap/verk/', '/en/creative-community/art/'],
  film: ['/', '/en/'],
  poem: ['/litteratur/', '/en/literature/'],
  music: ['/musikk/', '/en/music/'],
  sculpture: ['/galleri-3d/', '/en/galleri-3d/'],
};

function approvedLink(value, type, locale) {
  if (typeof value !== 'string' || value.length > 180) return false;
  const [path, fragment] = value.split('#');
  if (type === 'film') return path === prefixes[type][locale] && fragment === 'film' && value.endsWith('/#film');
  if (!localPath.test(path) || !path.startsWith(prefixes[type][locale])) return false;
  return !value.includes('#');
}

function textLine(value, maximum) {
  return typeof value === 'string' && !!value.trim() && value.length <= maximum &&
    !/[\x00-\x1f\x7f]/.test(value);
}

function approvedWork(value) {
  if (!value || value.approved !== true || !/^[a-z0-9-]{1,80}$/.test(value.id) ||
      !Object.hasOwn(prefixes, value.type) ||
      !Array.isArray(value.titles) || value.titles.length !== 2 || !value.titles.every(title => textLine(title, 140)) ||
      !Array.isArray(value.links) || value.links.length !== 2 ||
      !value.links.every((link, locale) => approvedLink(link, value.type, locale))) return null;
  const { id, type, titles, links, image, original, views, credit } = value;
  if (credit && !(Array.isArray(credit) ? credit.length === 2 && credit.every(item => textLine(item, 140)) : textLine(credit, 140))) return null;
  if (type === 'poem') {
    const excerpt = value.excerpt;
    if (!credit || !Array.isArray(excerpt) || excerpt.length !== 2 ||
        !excerpt.every(lines => Array.isArray(lines) && lines.length >= 1 && lines.length <= 8 &&
          lines.every(line => textLine(line, 100)))) return null;
    return { id, type, titles, links, credit, excerpt, views };
  }
  if (typeof image !== 'string' || !mediaPath.test(image) || !credit) return null;
  const work = { id, type, titles, links, image, credit, views };
  if (type === 'sculpture' && value.model === editorial[3].model) work.model = value.model;
  if (type === 'music' && /^\/assets\/romlyd\/[a-z0-9-]+\.(wav|mp3|flac)$/.test(value.audio ?? '')) {
    work.audio = value.audio;
  }
  if (type === 'art' && typeof original === 'string' && originalId.test(original)) work.original = original;
  return work;
}

function auditPeriod(audit) {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  return audit?.metric === 'published-work-views' && iso.test(audit.from ?? '') && iso.test(audit.to ?? '') &&
    audit.from <= audit.to && audit.to <= new Date().toISOString().slice(0, 10) &&
    /^sha256:[0-9a-f]{64}$/.test(audit.evidenceDigest ?? '');
}

async function loadSelection() {
  try {
    const response = await fetch(catalogUrl, { cache: 'no-cache', signal: AbortSignal.timeout(2400) });
    if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) return null;
    const body = await response.text();
    if (body.length > 16000) return null;
    const catalog = JSON.parse(body);
    if (catalog.schema !== 1 || !['editorial', 'audited-views'].includes(catalog.mode) ||
        !Array.isArray(catalog.items) || catalog.items.length !== 7) return null;
    const works = catalog.items.map(approvedWork);
    if (works.some(work => !work) || new Set(works.map(work => work.id)).size !== 7) return null;
    if (catalog.mode === 'editorial') return { works, audit: null };
    if (!auditPeriod(catalog.audit) || works.some(work => !Number.isSafeInteger(work.views) || work.views < 0)) return null;
    return { works: works.sort((a, b) => b.views - a.views || a.id.localeCompare(b.id)), audit: catalog.audit };
  } catch {
    return null;
  }
}

async function checkOriginal(workId) {
  if (!workId) return false;
  try {
    const [config, listing] = await Promise.all(['/config', '/artworks/' + workId].map(async path => {
      const response = await fetch('/api/originals' + path, { signal: AbortSignal.timeout(3000), cache: 'no-store' });
      return response.ok && response.headers.get('Content-Type')?.includes('application/json') ? response.json() : null;
    }));
    const item = listing?.artwork;
    return config?.enabled === true && config.status === 'ready' && config.mode === 'live' &&
      config.inventory === 'one_physical_original' && config.reproductionRightsIncluded === false &&
      item?.id === workId && item.status === 'available' && item.quantity === 1 &&
      item.ownershipClaim === 'artist_declared' && item.reproductionRightsIncluded === false &&
      item.currency === 'NOK' && Number.isSafeInteger(item.priceMinor) && item.priceMinor >= 100 &&
      item.priceMinor <= 100000000;
  } catch {
    return false;
  }
}

function workShare(links, index) {
  const url = new URL(links[index], homeOrigin).href;
  return {
    X: 'https://x.com/intent/tweet?url=' + encodeURIComponent(url),
    Facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
    LinkedIn: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url),
  };
}

function element(tag, className = '', content = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function button(text, visible = text) {
  const node = element('button', '', visible);
  node.type = 'button';
  node.setAttribute('aria-label', text);
  return node;
}

const platformMarks = {
  X: 'M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-6.4L6.6 22H3.4l7.2-8.3L2.7 2h6.4l4.4 5.8L18.9 2ZM17.8 20h1.8L8.1 3.9H6.2L17.8 20Z',
  Facebook: 'M14 22v-9h3l.5-3.5H14V7.2c0-1 .3-1.7 1.8-1.7h1.9V2.4c-.3 0-1.5-.4-2.8-.4C12 2 10 3.7 10 7v2.5H7V13h3v9h4Z',
  LinkedIn: 'M3 8.5h4V22H3zM5 2a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 5 2Zm5 6.5h3.8v1.8C14.3 9.2 15.6 8 17.8 8 22 8 22 11.1 22 15v7h-4v-6.9c0-1.6-.4-2.7-1.9-2.7-1.5 0-2.1 1.1-2.1 2.7V22h-4V8.5Z',
};

function platformLogo(platform) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', platformMarks[platform]);
  svg.append(path);
  return svg;
}

function mount(root, id, works = editorial, audit = null) {
  if (root.classList.contains('home-gallery')) return;
  const english = document.documentElement.lang.toLowerCase().startsWith('en');
  const localeIndex = Number(english);
  const text = labels[english ? 'en' : 'no'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const heading = element('h2', 'home-gallery__heading', text.heading);
  heading.id = 'home-gallery-heading-' + id;
  const intro = element('div', 'home-gallery__intro');
  const fullGallery = element('a', 'home-gallery__all', text.gallery);
  fullGallery.href = english ? '/en/creative-community/#galleri' : '/kunstfellesskap/#galleri';
  intro.append(heading, element('p', 'home-gallery__selection', audit ? text.ranked : text.collection), fullGallery);

  const stage = element('div', 'home-gallery__stage');
  const frame = element('div', 'home-gallery__frame');
  const workMedia = element('div', 'home-gallery__art');
  const mark = element('span', 'home-gallery__mark', '?');
  mark.setAttribute('aria-hidden', 'true');
  frame.append(workMedia, mark);
  stage.append(frame);

  const caption = element('div', 'home-gallery__caption');
  const title = element('h3', 'home-gallery__title');
  const credit = element('p', 'home-gallery__credit');
  const action = element('a', 'home-gallery__work-link');
  const listen = button(text.listen);
  listen.className = 'home-gallery__listen';
  const attribution = element('a', 'home-gallery__attribution', text.attribution);
  attribution.href = '/design-assets/dna-sculpture-trellis2-attribution.txt';
  const modelButton = button(text.model);
  const turn = button(text.rotate);
  turn.hidden = true;
  const artworkActions = element('div', 'home-gallery__actions');
  artworkActions.append(modelButton, turn, attribution);

  const share = element('details', 'home-gallery__share');
  const shareSummary = element('summary', '', text.share);
  const platforms = element('div', 'home-gallery__platforms');
  const contact = element('a', 'home-gallery__contact', text.contact);
  const forSale = element('a', 'home-gallery__original', text.original);
  forSale.hidden = true;
  const related = element('div', 'home-gallery__related');
  related.append(platforms, contact, forSale);
  share.append(shareSummary, related);
  const stageActions = element('div', 'home-gallery__frame-actions');
  stageActions.append(action, listen, share);
  stage.append(stageActions);
  const player = element('audio', 'home-gallery__audio');
  player.controls = true;
  player.preload = 'none';
  player.hidden = true;
  player.setAttribute('aria-label', text.sample);
  const status = element('p', 'home-gallery__status');
  status.setAttribute('role', 'status');
  caption.append(title, credit, artworkActions, player, status);

  const controls = element('div', 'home-gallery__controls');
  const back = button(text.previous, '←');
  const forward = button(text.next, '→');
  const place = element('span', 'home-gallery__place');
  const hold = button(text.pause);
  hold.className = 'home-gallery__hold';
  hold.setAttribute('aria-pressed', 'false');
  controls.append(back, place, forward, hold);

  root.setAttribute('aria-labelledby', heading.id);
  root.setAttribute('aria-roledescription', text.carousel);
  root.classList.add('home-gallery');
  root.replaceChildren(intro, stage, caption, controls);

  let index = 0;
  let visible = false;
  let hovering = false;
  let held = motion.matches;
  let underway = false;
  let remaining = dwell;
  let deadline = 0;
  let advanceTimer;
  let pointer;
  let announcedAudio = false;
  let previewRequested = false;
  let previewVersion = 0;
  let modelVersion = 0;
  let model = null;

  function fire(type, detail) {
    root.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
  }

  function syncAudio() {
    const playing = !player.paused && !player.ended;
    if (playing === announcedAudio) return;
    announcedAudio = playing;
    fire('stemmen:art-audio', { playing });
  }

  function clearPreview() {
    previewRequested = false;
    previewVersion += 1;
    player.pause();
    syncAudio();
    if (player.hasAttribute('src')) {
      player.removeAttribute('src');
      player.load();
    }
    player.hidden = true;
  }

  function showWork() {
    const work = works[index];
    const name = work.titles[localeIndex];
    const [medium, label] = text.type[work.type];
    if (work.type === 'poem') {
      const excerpt = element('blockquote', 'home-gallery__poem');
      for (const line of work.excerpt[localeIndex]) excerpt.append(element('span', '', line));
      workMedia.replaceChildren(excerpt);
    } else if (work.type === 'music') {
      const speaker = element('div', 'home-gallery__speaker');
      speaker.setAttribute('aria-hidden', 'true');
      speaker.append(element('span', 'home-gallery__tweeter'), element('span', 'home-gallery__woofer'),
        element('span', 'home-gallery__woofer'), element('span', 'home-gallery__speaker-light'));
      workMedia.replaceChildren(speaker);
    } else {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.loading = 'lazy';
      image.src = work.image;
      workMedia.replaceChildren(image);
    }
    root.dataset.work = work.id;
    root.dataset.kind = work.type;
    title.textContent = name;
    credit.textContent = (Array.isArray(work.credit) ? work.credit[localeIndex] : work.credit) || medium;
    action.href = work.links[localeIndex];
    action.textContent = label;
    action.setAttribute('aria-label', label + ' · ' + name);
    listen.hidden = !work.audio;
    modelButton.hidden = !work.model;
    turn.hidden = true;
    attribution.hidden = !work.model;
    share.open = false;
    platforms.replaceChildren(...Object.entries(workShare(work.links, localeIndex)).map(([platform, url]) => {
      const item = element('a');
      item.append(platformLogo(platform));
      item.href = url;
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
      item.setAttribute('aria-label', platform + ' · ' + name);
      item.title = platform;
      return item;
    }));
    const subject = encodeURIComponent(name + ' · ' + (english ? 'The Voice from Inside' : 'Stemmen fra innsiden'));
    const context = encodeURIComponent(new URL(work.links[localeIndex], homeOrigin).href);
    contact.href = 'mailto:sendmailtodss@gmail.com?subject=' + subject + '&body=' + context;
    contact.setAttribute('aria-label', text.contact + ' · ' + name);
    forSale.hidden = true;
    forSale.removeAttribute('href');
    if (work.original) {
      checkOriginal(work.original).then(available => {
        if (available && work === works[index]) {
          forSale.href = (english ? '/en/original-art/?art=' : '/originalverk/?art=') + encodeURIComponent(work.original);
          forSale.hidden = false;
        }
      });
    }
    place.textContent = text.place(index + 1);
  }

  function clearDwell() {
    if (!advanceTimer) return;
    clearTimeout(advanceTimer);
    advanceTimer = null;
    remaining = Math.max(0, deadline - performance.now());
  }

  function arm() {
    clearDwell();
    if (held || hovering || !visible || underway || document.hidden || motion.matches ||
        previewRequested || announcedAudio) return;
    deadline = performance.now() + remaining;
    advanceTimer = setTimeout(() => {
      advanceTimer = null;
      select(index + 1, 'automatic');
    }, remaining);
  }

  function setHeld(next) {
    held = next;
    const label = held ? text.resume : text.pause;
    hold.textContent = label;
    hold.setAttribute('aria-label', label);
    hold.setAttribute('aria-pressed', String(held));
    hold.hidden = motion.matches;
    arm();
  }

  function phase(name) {
    root.dataset.phase = name;
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function select(destination, source) {
    if (underway) return;
    const next = (destination + works.length) % works.length;
    if (next === index) return;
    if (source !== 'automatic') setHeld(true);
    const previous = works[index].id;
    underway = true;
    clearDwell();
    clearPreview();
    clearModel();
    status.textContent = '';
    if (!motion.matches) {
      phase('withdraw');
      await wait(withdrawal);
      phase('empty');
      await wait(empty);
    }
    index = next;
    showWork();
    fire('stemmen:carousel', { from: previous, to: works[index].id, source });
    if (!motion.matches) {
      phase('approach');
      await wait(approach);
    }
    if (source !== 'automatic') status.textContent = place.textContent + ' · ' + title.textContent;
    phase('rest');
    remaining = dwell;
    underway = false;
    arm();
  }

  function clearModel() {
    modelVersion += 1;
    model?.dispose();
    model = null;
    modelButton.disabled = false;
  }

  async function openModel() {
    const work = works[index];
    if (!work.model || underway || model) return;
    setHeld(true);
    const version = ++modelVersion;
    modelButton.disabled = true;
    status.textContent = '';
    try {
      const { showSculpture } = await import('./gallery-model.mjs');
      if (version !== modelVersion) return;
      const candidate = await showSculpture(workMedia, work.model);
      if (version !== modelVersion) {
        candidate.dispose();
        return;
      }
      model = candidate;
      modelButton.hidden = true;
      turn.hidden = false;
      turn.focus({ preventScroll: true });
    } catch {
      if (version === modelVersion) status.textContent = text.modelError;
    } finally {
      if (version === modelVersion) modelButton.disabled = false;
    }
  }

  async function playExcerpt() {
    const work = works[index];
    if (!work.audio || underway) return;
    if (previewRequested || announcedAudio) {
      clearPreview();
      arm();
      return;
    }
    setHeld(true);
    status.textContent = '';
    previewRequested = true;
    const version = ++previewVersion;
    player.src = work.audio;
    player.hidden = false;
    try {
      await player.play();
      if (version !== previewVersion) return;
      syncAudio();
    } catch {
      if (version !== previewVersion) return;
      clearPreview();
      status.textContent = text.soundError;
    }
  }

  back.addEventListener('click', () => select(index - 1, 'button'));
  forward.addEventListener('click', () => select(index + 1, 'button'));
  hold.addEventListener('click', () => setHeld(!held));
  listen.addEventListener('click', playExcerpt);
  modelButton.addEventListener('click', openModel);
  turn.addEventListener('click', () => model?.rotate());
  share.addEventListener('toggle', () => { if (share.open) setHeld(true); });
  player.addEventListener('play', syncAudio);
  player.addEventListener('pause', syncAudio);
  player.addEventListener('ended', () => {
    previewRequested = false;
    syncAudio();
  });

  root.addEventListener('focusin', event => {
    if (!root.contains(event.relatedTarget) && event.target.matches(':focus-visible')) setHeld(true);
  });
  root.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; arm(); }
  });
  root.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') { hovering = false; arm(); }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && share.open && share.contains(event.target)) {
      share.open = false;
      shareSummary.focus();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target === player) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(index + (event.key === 'ArrowRight' ? 1 : -1), 'keyboard');
  });

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('a,button,summary,audio')) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.25 * Math.abs(dy)) {
      event.stopPropagation();
      select(index + (dx < 0 ? 1 : -1), 'swipe');
    }
  });
  stage.addEventListener('pointercancel', () => { pointer = null; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearPreview();
    arm();
  });
  window.addEventListener('stemmen:home-audio-request', () => {
    if (previewRequested || announcedAudio) clearPreview();
  });
  document.addEventListener('sfi-full-film-open', clearPreview);
  motion.addEventListener('change', () => setHeld(motion.matches || held));
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .36;
    arm();
  }, { threshold: .36 }).observe(stage);

  showWork();
  phase('rest');
  setHeld(held);
}

const mounts = document.querySelectorAll('[data-home-gallery]');
if (mounts.length) {
  loadSelection().then(selection => {
    mounts.forEach((root, id) => mount(root, id, selection?.works, selection?.audit));
  });
}
