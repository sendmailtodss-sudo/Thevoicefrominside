/* Gallery entrance. A silent, optional preview of the artwork and music room. */
(() => {
  'use strict';

  const root = document.querySelector('[data-journey]');
  if (!root) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const publicOrigin = 'https://thevoicefrominside.dev';
  const frontTime = 5800;
  const approachTime = 1250;
  const retreatTime = 1000;
  const front = {transform: 'translate3d(0, 0, 0) rotateY(0deg) scale(1)', opacity: 1};
  const fromRight = {transform: 'translate3d(40%, -7%, -210px) rotateY(-18deg) scale(.72)', opacity: 0};
  const intoRoom = {transform: 'translate3d(-31%, -8%, -245px) rotateY(14deg) scale(.65)', opacity: 0};
  const strings = {
    nb: {gallery: 'Smakebiter fra galleriet', music: 'Musikk', next: 'Neste uttrykk', previous: 'Forrige uttrykk',
      source: 'KI-assistert illustrasjon', musicDesc: 'Utforsk musikkrommet', share: 'Del', copy: 'Kopier lenke',
      mail: 'E-post', device: 'Flere valg', copied: 'Lenken er kopiert.', manual: 'Kopier nettadressen i feltet.'},
    en: {gallery: 'A glimpse of the gallery', music: 'Music', next: 'Next work', previous: 'Previous work',
      source: 'AI-assisted illustration', musicDesc: 'Explore the music room', share: 'Share', copy: 'Copy link',
      mail: 'Email', device: 'More options', copied: 'Link copied.', manual: 'Copy the address from the field.'},
    zh: {gallery: '画廊一瞥', music: '音乐', next: '下一个作品', previous: '上一个作品',
      source: 'KI辅助插画', musicDesc: '探索音乐室', share: '分享', copy: '复制链接',
      mail: '电子邮件', device: '更多选项', copied: '链接已复制。', manual: '请复制输入框中的网址。'}
  };

  let gallery = null;
  function mount() {
    const portal = root.querySelector('.sj-gateway-art');
    if (gallery?.portal === portal && gallery.element.parentElement === portal) return;
    gallery?.dispose();
    gallery = portal ? createGallery(portal) : null;
  }

  function createGallery(portal) {
    const lang = root.querySelector('.sj-hero')?.lang || document.documentElement.lang;
    const key = lang.startsWith('zh') ? 'zh' : lang.startsWith('en') ? 'en' : 'nb';
    const t = strings[key];
    const localized = path => key === 'zh' ? `${path}?lang=zh-Hans` : path;
    const views = [
      {title: 'Gjenbruk / Reuse', detail: t.source, kind: 'art',
        href: localized(key === 'en' ? '/en/creative-community/art/gjenbruk/' : '/kunstfellesskap/verk/gjenbruk/')},
      {title: t.music, detail: t.musicDesc, kind: 'music', href: localized(key === 'en' ? '/en/music/' : '/musikk/')}
    ];
    const el = document.createElement('div');
    el.className = 'sfi-gallery-float';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', t.gallery);
    el.innerHTML = `
      <div class="sfi-gallery-viewport">
        <div class="sfi-gallery-piece">
          <a class="sfi-gallery-work">
            <span class="sfi-gallery-art-image" aria-hidden="true"></span>
            <span class="sfi-gallery-work-name"></span>
            <small class="sfi-gallery-work-note"></small>
          </a>
        </div>
        <div class="sfi-gallery-share" role="group" hidden>
          <button type="button" data-gallery-copy></button>
          <a data-gallery-mail></a>
          <button type="button" data-gallery-native hidden></button>
          <p class="sfi-gallery-feedback" role="status"></p>
          <input type="url" data-gallery-manual readonly hidden>
        </div>
      </div>
      <div class="sfi-gallery-controls">
        <button type="button" data-previous>‹</button>
        <button type="button" data-gallery-share aria-expanded="false"></button>
        <button type="button" data-next>›</button>
      </div>`;
    portal.prepend(el);

    const viewport = el.querySelector('.sfi-gallery-viewport');
    const piece = el.querySelector('.sfi-gallery-piece');
    const work = el.querySelector('.sfi-gallery-work');
    const name = el.querySelector('.sfi-gallery-work-name');
    const note = el.querySelector('.sfi-gallery-work-note');
    const sharePanel = el.querySelector('.sfi-gallery-share');
    const share = el.querySelector('[data-gallery-share]');
    const copy = el.querySelector('[data-gallery-copy]');
    const mail = el.querySelector('[data-gallery-mail]');
    const native = el.querySelector('[data-gallery-native]');
    const manual = el.querySelector('[data-gallery-manual]');
    const status = el.querySelector('.sfi-gallery-feedback');
    const previous = el.querySelector('[data-previous]');
    const next = el.querySelector('[data-next]');

    sharePanel.id = 'sfi-gallery-share';
    sharePanel.setAttribute('aria-label', t.share);
    share.setAttribute('aria-controls', sharePanel.id);
    share.textContent = t.share;
    copy.textContent = t.copy;
    mail.textContent = t.mail;
    native.textContent = t.device;
    native.hidden = typeof navigator.share !== 'function';
    manual.setAttribute('aria-label', t.copy);
    previous.setAttribute('aria-label', t.previous);
    next.setAttribute('aria-label', t.next);

    let active = 0;
    let timer;
    let animation;
    let revision = 0;
    let hovered = false;
    let shareOpen = false;
    let shareDismissed = false;

    function shareUrl() {
      return new URL(views[active].href, publicOrigin).href;
    }

    function paint() {
      const view = views[active];
      work.href = view.href;
      work.dataset.kind = view.kind;
      name.textContent = view.title;
      note.textContent = view.detail;
      const url = shareUrl();
      mail.href = `mailto:?subject=${encodeURIComponent(view.title)}&body=${encodeURIComponent(url)}`;
      manual.value = url;
      manual.hidden = true;
      status.textContent = '';
    }

    function paintShares() {
      const visible = !shareDismissed && (hovered || shareOpen || viewport.contains(document.activeElement));
      sharePanel.hidden = !visible;
      share.setAttribute('aria-expanded', String(visible));
      if (!visible) {
        status.textContent = '';
        manual.hidden = true;
      }
    }

    function isHeld() {
      return hovered || shareOpen || el.contains(document.activeElement);
    }

    function canAnimate() {
      return !reducedMotion.matches && !document.hidden && typeof piece.animate === 'function';
    }

    function showFront() {
      el.dataset.galleryPhase = 'front';
      animation?.cancel();
      animation = null;
    }

    function cancelMotion() {
      clearTimeout(timer);
      revision++;
      showFront();
    }

    function scheduleDeparture() {
      clearTimeout(timer);
      if (canAnimate() && !isHeld() && el.isConnected) timer = setTimeout(() => move(1), frontTime);
    }

    async function animate(phase, from, to, duration) {
      animation?.cancel();
      el.dataset.galleryPhase = phase;
      animation = piece.animate([from, to], {duration, fill: 'both', easing: 'cubic-bezier(.35,0,.30,1)'});
      try {
        await animation.finished;
      } catch (_) {
        return false;
      }
      return true;
    }

    async function arrive(step) {
      if (canAnimate() && !hovered && !shareOpen) {
        if (!(await animate('approaching', fromRight, front, approachTime)) || revision !== step) return;
      }
      showFront();
      scheduleDeparture();
    }

    async function move(direction) {
      cancelMotion();
      const step = revision;
      if (canAnimate() && !hovered && !shareOpen) {
        if (!(await animate('retreating', front, intoRoom, retreatTime)) || revision !== step) return;
      }
      active = (active + direction + views.length) % views.length;
      paint();
      await arrive(step);
    }

    function refresh() {
      const held = isHeld();
      if (!held) shareDismissed = false;
      paintShares();
      if (held || !canAnimate()) cancelMotion();
      else scheduleDeparture();
    }

    viewport.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hovered = true;
      shareDismissed = false;
      refresh();
    });
    viewport.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch') return;
      hovered = false;
      refresh();
    });
    el.addEventListener('focusin', refresh);
    el.addEventListener('focusout', event => {
      if (!el.contains(event.relatedTarget)) setTimeout(refresh, 0);
    });
    el.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || sharePanel.hidden) return;
      event.preventDefault();
      shareDismissed = true;
      shareOpen = false;
      if (sharePanel.contains(document.activeElement)) share.focus();
      refresh();
    });
    share.addEventListener('click', () => {
      shareOpen = sharePanel.hidden;
      shareDismissed = !shareOpen;
      refresh();
    });
    function select(direction) {
      shareOpen = false;
      shareDismissed = false;
      paintShares();
      move(direction);
    }
    previous.addEventListener('click', () => select(-1));
    next.addEventListener('click', () => select(1));
    copy.addEventListener('click', async () => {
      const url = shareUrl();
      try {
        await navigator.clipboard.writeText(url);
        if (url === shareUrl() && !sharePanel.hidden) status.textContent = t.copied;
      } catch (_) {
        if (url !== shareUrl() || sharePanel.hidden) return;
        status.textContent = t.manual;
        manual.hidden = false;
        manual.focus();
        manual.select();
      }
    });
    native.addEventListener('click', async () => {
      try {
        await navigator.share({title: views[active].title, url: shareUrl()});
      } catch (error) {
        if (error.name !== 'AbortError' && !sharePanel.hidden) {
          status.textContent = t.manual;
          manual.hidden = false;
          manual.focus();
          manual.select();
        }
      }
    });
    paint();
    arrive(revision);
    return {portal, element: el, refresh, dispose: cancelMotion};
  }

  new MutationObserver(mount).observe(root, {childList: true, subtree: true});
  document.addEventListener('visibilitychange', () => gallery?.refresh());
  reducedMotion.addEventListener('change', () => gallery?.refresh());
  mount();
})();
