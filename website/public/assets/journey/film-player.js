/* Opt-in playback for the complete journey and the gallery's filmmaker clip. */
(() => {
  'use strict';
  if (window.SJFilmPlayer) return;

  const labels = {
    no: { open: 'Se filmskaperen ▶', filmmaker: 'Filmskaperen', journey: 'Filmreisen', close: 'Lukk', retry: 'Prøv igjen', error: 'Filmen kunne ikke lastes. Prøv igjen.', manual: 'Velg spill av i videospilleren.' },
    en: { open: 'Watch the filmmaker ▶', filmmaker: 'The filmmaker', journey: 'The film journey', close: 'Close', retry: 'Try again', error: 'The film could not be loaded. Try again.', manual: 'Press play in the video player.' },
    zh: { open: '观看电影创作者 ▶', filmmaker: '电影创作者', journey: '电影之旅', close: '关闭', retry: '重试', error: '影片无法加载，请重试。', manual: '请在播放器中点击播放。' }
  };
  const memoryLabels = {
    no: {saved:'Sist sett', resume:'Fortsett fra', restart:'Start på nytt', reset:'Nullstill filmpunkt', confirm:'Slette det lagrede punktet og gå til begynnelsen?', yes:'Ja, start på nytt', cancel:'Avbryt'},
    en: {saved:'Last watched', resume:'Resume from', restart:'Start over', reset:'Reset film position', confirm:'Clear the saved position and go to the beginning?', yes:'Yes, start over', cancel:'Cancel'},
    zh: {saved:'上次观看至', resume:'从此处继续', restart:'从头开始', reset:'重置影片进度', confirm:'清除保存的进度并返回开头？', yes:'确定，从头开始', cancel:'取消'}
  };
  // Each cut keeps its own position, even when two players share a page.
  function readPosition(positionKey, editionDuration) {
    try {
      const value = Number(localStorage.getItem(positionKey));
      return Number.isFinite(value) && value > 0 && value < editionDuration ? value : 0;
    } catch { return 0; }
  }
  function writePosition(positionKey, value) {
    try {
      if (value > 0) localStorage.setItem(positionKey, String(value));
      else localStorage.removeItem(positionKey);
    } catch { /* Playback also works when browser storage is disabled. */ }
  }
  function clock(seconds) {
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }
  const filmmakerUrl = '/assets/journey/filmmaker.mp4';
  let root, observer, dialog;

  function locale() {
    const language = root?.lang || document.documentElement.lang;
    return language?.startsWith('zh') ? 'zh' : language?.startsWith('en') ? 'en' : 'no';
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  function open(event, kind, language, focusReturn) {
    if (!window.HTMLDialogElement?.prototype.showModal) return;
    event.preventDefault();
    if (dialog) return;
    const opener = event.currentTarget;
    const text = labels[language];
    const wholeFilm = kind === 'journey';
    const memory = wholeFilm ? memoryLabels[language] : null;
    const source = new URL(opener.href).pathname;
    const editionId = source.match(/filmreisen-([a-f0-9]+)\.mp4$/)?.[1];
    const positionKey = 'sfi:full-film:' + (editionId === 'c92e399949df5748' ? 'd4a40e4b22ca3eac' : editionId || source);
    const editionDuration = editionId === 'c92e399949df5748' ? 338 : 163.5;
    if (wholeFilm) document.dispatchEvent(new Event('sfi-full-film-open'));
    let point = memory ? readPosition(positionKey, editionDuration) : 0;
    let lastWritten = point;
    let startingAt = 0;
    let choice = null;
    const previousOverflow = document.body.style.overflow;
    const sound = root?.querySelector('[data-sj-sound]');
    if (sound?.getAttribute('aria-pressed') === 'true') sound.click();
    for (const media of document.querySelectorAll('audio, video')) {
      if (!media.paused) media.pause();
    }

    const player = document.createElement('dialog');
    player.className = 'sj-film-dialog';
    const screenArea = wholeFilm ? document.createElement('div') : player;
    if (wholeFilm) {
      player.dataset.presentation = 'widescreen';
      screenArea.className = 'sj-film-screen';
      player.append(screenArea);
    }
    player.lang = language === 'zh' ? 'zh-Hans' : language === 'no' ? 'nb' : 'en';
    player.setAttribute('aria-labelledby', 'sj-film-title');
    const header = document.createElement('header');
    const title = document.createElement('h2');
    title.id = 'sj-film-title';
    title.textContent = text[kind];
    const exit = document.createElement('button');
    exit.type = 'button';
    exit.className = 'sj-film-close';
    exit.setAttribute('aria-label', text.close);
    exit.textContent = '×';
    header.append(title, exit);

    const video = document.createElement('video');
    video.className = 'sj-film-video';
    video.setAttribute('aria-label', text[kind]);
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'none';
    video.tabIndex = 0;
    const feedback = document.createElement('div');
    feedback.className = 'sj-film-feedback';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = text.retry;
    retry.hidden = true;
    feedback.append(status, retry);
    const transport = document.createElement('div');
    transport.className = 'sj-film-transport';
    const soundButton = document.createElement('button');
    soundButton.type = 'button';
    const transportLabels = {
      no:{sound:'Filmlyd',speed:'Hastighet',normal:'Normal',half:'Halv',download:'Last ned MP4',archive:'Tidligere filmversjon',chapter:'Kapittel',captions:'Norsk teksting'},
      en:{sound:'Film sound',speed:'Speed',normal:'Normal',half:'Half',download:'Download MP4',archive:'Previous film version',chapter:'Chapter',captions:'English captions'},
      zh:{sound:'影片声音',speed:'速度',normal:'正常',half:'半速',download:'下载 MP4',archive:'上一版影片',chapter:'章节',captions:'中文字幕'}
    }[language];
    soundButton.textContent = transportLabels.sound;
    soundButton.setAttribute('aria-pressed','false');
    soundButton.addEventListener('click', () => { video.muted = !video.muted; });
    video.addEventListener('volumechange', () => soundButton.setAttribute('aria-pressed',String(!video.muted && video.volume > 0)));
    transport.append(soundButton);
    if (memory) {
      const speedLabel = document.createElement('label');
      speedLabel.textContent = transportLabels.speed;
      const speed = document.createElement('select');
      speed.dataset.sjFilmSpeed = '';
      speed.add(new Option(transportLabels.normal, '1'));
      speed.add(new Option(transportLabels.half, '0.5'));
      speed.addEventListener('change', () => {
        const muted = video.muted;
        video.defaultPlaybackRate = video.playbackRate = Number(speed.value);
        video.muted = muted;
      });
      speedLabel.append(speed);
      const download = document.createElement('a');
      download.href = opener.href;
      download.download = 'filmreisen.mp4';
      download.textContent = transportLabels.download;
      const chapterLabel = document.createElement('label');
      chapterLabel.textContent = transportLabels.chapter;
      chapterLabel.hidden = true;
      const chapter = document.createElement('select');
      chapter.dataset.sjFilmChapter = '';
      chapter.add(new Option('—', ''));
      chapterLabel.append(chapter);
      transport.append(speedLabel, chapterLabel, download);

      chapter.addEventListener('change', () => {
        if (chapter.value !== '' && Number.isFinite(video.duration)) {
          video.currentTime = Number(chapter.value);
        }
      });
      fetch('/assets/journey/manifest.json?film=' + encodeURIComponent(editionId || source))
        .then(response => response.ok ? response.json() : null)
        .then(data => {
          const edit = Object.values(data?.filmEditions || {}).find(item => item.src === source);
          if (!player.open || !Array.isArray(edit?.chapters)) return;
          for (const item of edit.chapters) {
            if (item.title?.[language] && Number.isFinite(item.start) && item.start < edit.duration) {
              chapter.add(new Option(item.title[language], String(item.start)));
            }
          }
          chapterLabel.hidden = chapter.options.length < 2;
          const url = edit.captions?.[language];
          if (typeof url === 'string' && url.startsWith('/assets/journey/')) {
            const track = document.createElement('track');
            track.kind = 'captions';
            track.label = transportLabels.captions;
            track.srclang = {no:'nb',en:'en',zh:'zh-Hans'}[language];
            track.src = url;
            video.append(track);
          }
        })
        .catch(() => {});
    }
    screenArea.append(header, video, transport, feedback);

    const options = document.createElement('div');
    options.className = 'sj-film-options';
    options.setAttribute('role', 'group');
    options.setAttribute('aria-labelledby', 'sj-film-position-prompt');
    const message = document.createElement('p');
    message.id = 'sj-film-position-prompt';
    const primary = document.createElement('button');
    const secondary = document.createElement('button');
    const reset = document.createElement('button');
    for (const button of [primary, secondary, reset]) button.type = 'button';
    options.append(message, primary, secondary);
    options.hidden = true;
    reset.className = 'sj-film-reset';
    reset.hidden = true;
    if (memory) {
      reset.textContent = memory.reset;
      screenArea.append(options, reset);
    }

    function remember(final = false) {
      if (!memory || startingAt || !video.currentSrc || video.seeking || !Number.isFinite(video.duration)) return;
      const position = video.ended ? 0 : Math.floor(video.currentTime * 1000) / 1000;
      if (position === lastWritten || (!final && Math.abs(position - lastWritten) < 1)) return;
      if (position > 0 || video.ended) {
        writePosition(positionKey, position);
        lastWritten = point = position;
      }
    }

    function showChoice(mode) {
      choice = mode;
      video.pause();
      video.hidden = true;
      feedback.hidden = reset.hidden = transport.hidden = true;
      options.hidden = false;
      const confirming = mode === 'confirm';
      message.textContent = confirming ? memory.confirm : memory.saved + ' ' + clock(point);
      primary.textContent = confirming ? memory.yes : memory.resume + ' ' + clock(point);
      secondary.textContent = confirming ? memory.cancel : memory.restart;
      (confirming ? secondary : primary).focus({preventScroll: true});
    }
    function showVideo() {
      choice = null;
      options.hidden = true;
      video.hidden = feedback.hidden = transport.hidden = false;
      reset.hidden = !memory;
      video.focus({preventScroll: true});
    }
    function loadVideo(from, shouldPlay) {
      showVideo();
      startingAt = from;
      video.src = opener.href;
      if (from) video.currentTime = from;
      if (shouldPlay) play();
      else { video.preload = 'metadata'; video.load(); }
    }
    video.addEventListener('loadedmetadata', () => {
      if (!startingAt) return;
      const target = startingAt < video.duration ? startingAt : 0;
      if (Math.abs(video.currentTime - target) > 0.1) video.currentTime = target;
      startingAt = 0;
    });
    video.addEventListener('timeupdate', () => remember());
    video.addEventListener('pause', () => remember(true));
    video.addEventListener('seeked', () => remember(true));
    if (wholeFilm) {
      const endLinks = document.createElement('nav');
      endLinks.className = 'sj-film-ending-links';
      endLinks.hidden = true;
      const copy = {
        no: ['Velg veien videre', 'Les hele visjonen', 'Fengselsporten', 'Galleriet'],
        en: ['Choose where to go next', 'Read the full vision', 'The prison gate', 'The gallery'],
        zh: ['选择下一步', '阅读完整愿景', '监狱大门', '画廊']
      }[language];
      endLinks.setAttribute('aria-label', copy[0]);
      const languageBase = language === 'en' ? '/en' : '';
      const routes = [languageBase + '/filmreisen/#home-vision', languageBase + '/#prison', languageBase + '/galleri-3d/'];
      routes.forEach((href, index) => {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = copy[index + 1];
        link.addEventListener('click', close);
        endLinks.append(link);
      });
      screenArea.append(endLinks);
      video.addEventListener('ended', () => {
        remember(true);
        endLinks.hidden = false;
        endLinks.firstElementChild.focus({preventScroll: true});
      });
      video.addEventListener('play', () => { endLinks.hidden = true; });
    } else {
      video.addEventListener('ended', () => remember(true));
    }

    let beforeConfirm = null;
    function cancelReset() {
      if (beforeConfirm === 'resume') showChoice('resume');
      else { showVideo(); reset.focus({preventScroll: true}); }
    }
    if (memory) {
      reset.addEventListener('click', () => { beforeConfirm = choice; showChoice('confirm'); });
      primary.addEventListener('click', () => {
        if (choice === 'resume') { loadVideo(point, true); return; }
        writePosition(positionKey, 0);
        lastWritten = point = startingAt = 0;
        loadVideo(0, false);
      });
      secondary.addEventListener('click', () => {
        if (choice === 'confirm') cancelReset();
        else { beforeConfirm = choice; showChoice('confirm'); }
      });
    }

    function failed() {
      if (!player.open) return;
      status.textContent = text.error;
      retry.hidden = false;
    }
    function play() {
      video.play().catch(error => {
        if (!player.open || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') status.textContent = text.manual;
        else failed();
      });
    }
    video.addEventListener('keydown', event => {
      if (event.key !== ' ' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (event.repeat) return;
      if (video.paused) play();
      else video.pause();
    });
    video.addEventListener('error', failed);
    video.addEventListener('playing', () => {
      status.textContent = '';
      retry.hidden = true;
    });
    retry.addEventListener('click', () => {
      video.focus({preventScroll: true});
      retry.hidden = true;
      status.textContent = '';
      loadVideo(memory ? point : 0, true);
    });
    exit.addEventListener('click', close);
    player.addEventListener('cancel', event => {
      event.preventDefault();
      if (choice === 'confirm') cancelReset();
      else close();
    });
    function checkpoint() { remember(true); }
    const orientation = screen.orientation;
    let orientationLocked = false;
    const isFullscreen = () => (document.fullscreenElement || document.webkitFullscreenElement) === screenArea;
    function unlockLandscape() {
      if (!orientationLocked) return;
      orientationLocked = false;
      orientation?.unlock?.();
    }
    function fullscreenChange() {
      if (!isFullscreen()) unlockLandscape();
    }
    function requestWidescreen() {
      const request = screenArea.requestFullscreen || screenArea.webkitRequestFullscreen;
      if (!request) return;
      try {
        const pending = request.call(screenArea);
        pending?.then(async () => {
          if (!player.open || !isFullscreen() || !orientation?.lock) return;
          try {
            await orientation.lock('landscape');
            orientationLocked = true;
            if (!player.open || !isFullscreen()) unlockLandscape();
          } catch { /* The device owns orientation when locking is unsupported. */ }
        }, () => { /* The viewport layout is already active. */ });
      } catch { /* The viewport layout is already active. */ }
    }
    if (wholeFilm) {
      document.addEventListener('fullscreenchange', fullscreenChange);
      document.addEventListener('webkitfullscreenchange', fullscreenChange);
    }
    window.addEventListener('pagehide', checkpoint);
    player.addEventListener('close', () => {
      checkpoint();
      window.removeEventListener('pagehide', checkpoint);
      if (wholeFilm) {
        document.removeEventListener('fullscreenchange', fullscreenChange);
        document.removeEventListener('webkitfullscreenchange', fullscreenChange);
        unlockLandscape();
        if (isFullscreen()) {
          const leave = document.exitFullscreen || document.webkitExitFullscreen;
          try { leave?.call(document)?.catch(() => {}); } catch { /* The dialog is already closing. */ }
        }
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
      player.remove();
      document.body.style.overflow = previousOverflow;
      dialog = null;
      const returnTarget = focusReturn?.isConnected ? focusReturn : opener.isConnected ? opener : root?.querySelector(kind === 'journey' ? '.sj-gateway-play' : '.sj-film-launch');
      returnTarget?.focus({preventScroll: true});
    }, {once: true});

    document.body.append(player);
    dialog = player;
    player.showModal();
    document.body.style.overflow = 'hidden';
    if (wholeFilm) requestWidescreen();
    if (memory && point) showChoice('resume');
    else loadVideo(0, true);
  }

  function update() {
    if (!root?.isConnected) return;
    const target = root.querySelector('.sj-film-dock') || root.querySelector('.sj-copy');
    if (!target) return;
    let link = root.querySelector('.sj-film-launch');
    if (root.dataset.scene !== 'gallery') { link?.remove(); return; }
    if (!link) {
      link = document.createElement('a');
      link.className = 'sj-film-launch';
      link.href = filmmakerUrl;
      link.addEventListener('click', event => open(event, 'filmmaker', locale()));
      target.append(link);
    }
    const language = locale();
    if (link.textContent !== labels[language].open) link.textContent = labels[language].open;
    link.lang = language === 'zh' ? 'zh-Hans' : language;
  }

  function destroy() {
    close();
    observer?.disconnect();
    observer = null;
    root?.querySelector('.sj-film-launch')?.remove();
    root = null;
  }
  function init() {
    const next = document.querySelector('[data-journey]');
    if (next === root && observer) { update(); return; }
    destroy();
    root = next;
    if (!root) return;
    observer = new MutationObserver(update);
    observer.observe(root, {attributes: true, attributeFilter: ['data-scene', 'lang']});
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
  window.addEventListener('routechange', init);
  window.addEventListener('premium:routechange', init);
  window.addEventListener('pagehide', close);
  document.addEventListener('visibilitychange', () => {
    const video = dialog?.querySelector('video');
    if (document.hidden && video) {
      video.muted = true;
      video.pause();
    }
  });
  window.SJFilmPlayer = {init, destroy, openJourney: (event, language, focusReturn) => open(event, 'journey', language, focusReturn)};
})();
