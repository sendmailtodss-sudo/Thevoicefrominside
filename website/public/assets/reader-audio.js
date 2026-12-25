/* Opt-in narration for an editorial article with local, versioned track metadata. */
(() => {
  'use strict';

  const words = {
    nb: ['Lytt til teksten', 'Lukk lydspilleren', 'Spill av', 'Pause', 'Tilbake 15 sekunder', 'Frem 15 sekunder',
      'Posisjon', 'Fart', 'Lydspråk', 'Følg teksten', 'Minispiller', 'Spill herfra', 'Lydfilen er utilgjengelig.',
      'Prøv på nytt', 'Tekstfølging stoppet.'],
    en: ['Listen to the text', 'Close audio player', 'Play', 'Pause', 'Back 15 seconds', 'Forward 15 seconds',
      'Position', 'Speed', 'Audio language', 'Follow the text', 'Mini player', 'Play from here', 'Audio is unavailable.',
      'Try again', 'Text following paused.'],
    zh: ['朗读文章', '关闭音频播放器', '播放', '暂停', '后退 15 秒', '前进 15 秒',
      '播放位置', '速度', '音频语言', '跟随文本', '迷你播放器', '从这里播放', '暂时无法播放音频。',
      '重试', '已停止跟随文本。']
  };
  const names = { nb: 'Norsk', en: 'English', 'zh-Hans': '简体中文' };

  function readTracks(article) {
    const metadata = article.querySelector('script[type="application/json"][data-reader-audio]');
    if (!metadata) return null;
    const config = JSON.parse(metadata.textContent);
    if (!/^[a-z0-9-]{1,80}$/.test(config.id) || !Array.isArray(config.tracks)) return null;
    const tracks = new Map();
    for (const track of config.tracks) {
      if (!track || !Object.hasOwn(names, track.language) || tracks.has(track.language)) continue;
      const url = new URL(track.src, location.origin);
      if (url.origin !== location.origin || url.search || url.hash || !/\.(?:mp3|m4a|ogg|wav)$/i.test(url.pathname)) continue;
      const cues = [];
      for (const cue of Array.isArray(track.cues) ? track.cues : []) {
        if (!cue || !/^[a-zA-Z][\w-]*$/.test(cue.id) || !Number.isFinite(cue.start) || cue.start < 0) continue;
        const target = article.querySelector('#' + cue.id);
        if (target && cue.start > (cues.at(-1)?.start ?? -1) && !cues.some(item => item.id === cue.id)) {
          cues.push({ id: cue.id, target, start: cue.start });
        }
      }
      tracks.set(track.language, { ...track, src: url.pathname, cues });
    }
    if (!tracks.size) return null;
    return { id: config.id, tracks };
  }

  function mount(article, title, locale) {
    let config;
    try { config = readTracks(article); } catch { return () => {}; }
    if (!config || !title) return () => {};
    const [listen, closeLabel, playLabel, pauseLabel, backLabel, forwardLabel, positionLabel, speedLabel,
      languageLabel, followLabel, miniLabel, cueLabel, errorLabel, retryLabel, stoppedLabel] = words[locale] || words.nb;
    const { id, tracks } = config;
    const events = new AbortController();
    const on = (target, type, action, options = {}) =>
      target.addEventListener(type, action, { ...options, signal: events.signal });
    const button = (label, action) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.textContent = label;
      on(node, 'click', action);
      return node;
    };
    const label = (text, field) => {
      const node = document.createElement('label');
      node.append(text, field);
      return node;
    };

    const panel = document.createElement('section');
    panel.id = 'sfi-narration-' + id;
    panel.className = 'sfi-narration';
    panel.setAttribute('aria-label', listen);
    panel.hidden = true;
    const opener = button(listen, () => {
      if (!audio.currentSrc && !audio.hasAttribute('src')) load(language.value, saved(language.value));
      panel.hidden = false;
      opener.setAttribute('aria-expanded', 'true');
      play.focus();
    });
    opener.className = 'sfi-narration-open';
    opener.setAttribute('aria-controls', panel.id);
    opener.setAttribute('aria-expanded', 'false');
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    const play = button(playLabel, () => {
      if (audio.paused) audio.play().catch(() => { status.textContent = errorLabel; });
      else audio.pause();
    });
    const back = button(backLabel, () => seek(audio.currentTime - 15));
    const forward = button(forwardLabel, () => seek(audio.currentTime + 15));
    const progress = document.createElement('input');
    progress.type = 'range';
    progress.min = '0';
    progress.max = '0';
    progress.step = '0.1';
    progress.value = '0';
    progress.disabled = true;
    const elapsed = document.createElement('output');
    const speed = document.createElement('select');
    for (const rate of [0.75, 1, 1.25, 1.5, 2]) speed.add(new Option(rate + '×', String(rate)));
    speed.value = '1';
    const language = document.createElement('select');
    for (const key of tracks.keys()) {
      const option = new Option(names[key], key);
      option.lang = key;
      language.add(option);
    }
    language.value = tracks.has(locale === 'zh' ? 'zh-Hans' : locale) ?
      (locale === 'zh' ? 'zh-Hans' : locale) : tracks.keys().next().value;
    const follow = document.createElement('input');
    follow.type = 'checkbox';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    let current, restore = 0, activeCue, lastSaved = -1;
    const cueButtons = new Map();
    const mini = button(miniLabel, () => {
      const active = panel.classList.toggle('sfi-narration--mini');
      mini.setAttribute('aria-pressed', String(active));
    });
    mini.setAttribute('aria-pressed', 'false');
    const close = button(closeLabel, () => {
      audio.pause();
      remember();
      panel.hidden = true;
      panel.classList.remove('sfi-narration--mini');
      mini.setAttribute('aria-pressed', 'false');
      opener.setAttribute('aria-expanded', 'false');
      opener.focus();
    });
    const retry = button(retryLabel, () => load(language.value, saved(language.value)));
    retry.hidden = true;

    function key(code) { return 'sfi:reader-audio:' + id + ':' + code; }
    function saved(code) {
      try { return Math.max(0, Number(sessionStorage.getItem(key(code))) || 0); } catch { return 0; }
    }
    function remember() {
      if (!current || !Number.isFinite(audio.duration) || !Number.isFinite(audio.currentTime)) return;
      try { sessionStorage.setItem(key(current.language), String(audio.currentTime)); } catch {}
    }
    function seek(seconds) {
      if (Number.isFinite(audio.duration) && Number.isFinite(seconds)) {
        audio.currentTime = Math.max(0, Math.min(audio.duration, seconds));
      }
    }
    function mark() {
      progress.value = String(audio.currentTime);
      const seconds = Math.floor(audio.currentTime);
      elapsed.value = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      const cue = current?.cues.findLast(item => item.start <= audio.currentTime);
      if (cue !== activeCue) {
        activeCue?.target.removeAttribute('data-narration-current');
        activeCue = cue;
        cue?.target.setAttribute('data-narration-current', '');
        if (cue && follow.checked && !audio.paused) {
          cue.target.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
    }
    function load(code, at) {
      audio.pause();
      remember();
      play.textContent = playLabel;
      current = tracks.get(code);
      restore = at;
      lastSaved = -1;
      progress.disabled = true;
      back.disabled = forward.disabled = true;
      status.textContent = '';
      retry.hidden = true;
      audio.src = current.src;
      audio.playbackRate = Number(speed.value);
      for (const [id, node] of cueButtons) {
        node.hidden = !current.cues.some(cue => cue.id === id);
        node.disabled = true;
      }
    }
    function interruptFollowing() {
      if (!follow.checked) return;
      follow.checked = false;
      status.textContent = stoppedLabel;
    }

    for (const track of tracks.values()) {
      for (const cue of track.cues) {
        if (cueButtons.has(cue.id)) continue;
        const node = button(cueLabel, () => {
          const point = current?.cues.find(item => item.id === cue.id);
          if (!point) return;
          panel.hidden = false;
          opener.setAttribute('aria-expanded', 'true');
          seek(point.start);
          audio.play().catch(() => { status.textContent = errorLabel; });
        });
        node.className = 'sfi-narration-cue';
        node.hidden = true;
        cue.target.before(node);
        cueButtons.set(cue.id, node);
      }
    }
    on(progress, 'input', () => seek(Number(progress.value)));
    on(speed, 'change', () => { audio.playbackRate = Number(speed.value); });
    on(language, 'change', () => {
      const next = tracks.get(language.value);
      const cue = current?.cues.findLast(item => item.start <= audio.currentTime);
      const aligned = cue && current.alignment && current.alignment === next.alignment
        ? next.cues.find(item => item.id === cue.id) : null;
      load(language.value, aligned?.start ?? saved(language.value));
    });
    on(audio, 'loadedmetadata', () => {
      seek(restore);
      progress.max = String(audio.duration);
      progress.disabled = false;
      back.disabled = forward.disabled = false;
      for (const node of cueButtons.values()) node.disabled = node.hidden;
      mark();
    });
    on(audio, 'timeupdate', () => {
      mark();
      const seconds = Math.floor(audio.currentTime);
      if (lastSaved !== seconds) {
        lastSaved = seconds;
        remember();
      }
    });
    on(audio, 'play', () => {
      play.textContent = pauseLabel;
      for (const media of document.querySelectorAll('audio,video')) {
        if (media !== audio && !media.muted && !media.paused) media.pause();
      }
    });
    on(audio, 'pause', () => { play.textContent = playLabel; remember(); });
    on(audio, 'error', () => { status.textContent = errorLabel; retry.hidden = false; });
    on(document, 'play', event => {
      if (event.target instanceof HTMLMediaElement && event.target !== audio && !event.target.muted) audio.pause();
    }, { capture: true });
    on(window, 'pagehide', () => { remember(); audio.pause(); });
    on(window, 'sfi-before-language-change', () => { remember(); audio.pause(); });
    on(window, 'offline', () => { remember(); audio.pause(); });
    on(window, 'wheel', interruptFollowing, { passive: true });
    on(window, 'touchmove', interruptFollowing, { passive: true });
    on(window, 'keydown', event => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key) &&
          !event.target.closest?.('button,input,select,textarea,[contenteditable]')) interruptFollowing();
    });
    panel.append(audio, play, back, forward, label(positionLabel, progress), elapsed,
      label(speedLabel, speed), label(languageLabel, language), label(followLabel, follow), mini, close, retry, status);
    title.after(opener, panel);
    return () => {
      remember();
      events.abort();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      activeCue?.target.removeAttribute('data-narration-current');
      for (const node of cueButtons.values()) node.remove();
      panel.remove();
      opener.remove();
    };
  }

  window.SFIReaderAudio = { mount };
})();
