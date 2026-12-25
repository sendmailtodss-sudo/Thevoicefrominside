const localBridge = location.origin === 'http://127.0.0.1:49183';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const nativeSpeech = Recognition && 'processLocally' in Recognition.prototype &&
  typeof Recognition.available === 'function';

const languages = [
  ['no', 'nb-NO', 'Norsk'],
  ['en', 'en-GB', 'English'],
  ['zh', 'zh-CN', '普通话']
];

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function button(text, action) {
  const node = element('button', text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

export function mountPhone(field, lesson, locale) {
  const t = (...labels) => labels[locale];
  const panel = element('details');
  panel.className = 'phone-help';
  panel.translate = false;
  const title = element('summary', t('Les opp vedtaket', 'Read the decision aloud', '朗读决定书'));
  const guide = element('details');
  const video = lesson.cloneNode(true);
  video.removeAttribute('id');
  video.querySelector('track').default = true;
  guide.append(element('summary', t('Se hvordan du bruker høyttalertelefon', 'Watch how to use speakerphone', '观看免提操作示范')), video);
  guide.addEventListener('toggle', () => {
    if (!guide.open) video.pause();
  });
  const instructions = element('p', t(
    'Sett telefonen på høyttaler ved siden av mikrofonen. Les noen setninger om gangen. Hopp over navn og personopplysninger.',
    'Put the phone on speaker near the microphone. Read a few sentences at a time. Skip names and personal details.',
    '打开手机免提，放在麦克风旁边。每次读几句，跳过姓名和个人信息。'
  ));
  const language = element('select');
  language.id = 'phone-language';
  for (const [value, , label] of languages) language.add(new Option(label, value));
  language.selectedIndex = locale;
  const languageLabel = element('label', t('Språk i vedtaket', 'Language of the decision', '决定书的语言'));
  languageLabel.htmlFor = language.id;
  const consent = element('input');
  consent.type = 'checkbox';
  consent.id = 'phone-consent';
  const permission = element('label');
  permission.className = 'phone-consent';
  permission.append(consent, element('span', t(
    'Alle som kan høres, har samtykket til opplesningen.',
    'Everyone who can be heard has agreed to the transcription.',
    '所有能被听到的人均已同意将语音转为文字。'
  )));
  const status = element('p');
  status.setAttribute('role', 'status');
  const review = element('div');
  review.hidden = true;
  const draft = element('textarea');
  draft.id = 'phone-transcript';
  draft.rows = 4;
  draft.autocomplete = 'off';
  const label = element('label', t('Kontroller teksten før du legger den til', 'Check the text before adding it', '核对文字后再添加'));
  label.htmlFor = draft.id;
  const add = button(t('Legg til i vedtaksteksten', 'Add to decision text', '添加到决定书正文'), append);
  const discard = button(t('Forkast', 'Discard', '放弃'), () => {
    reset();
    start.focus();
  });
  review.append(label, draft, add, discard);
  const start = button(t('Start opplesning', 'Start reading', '开始朗读'), record);
  start.className = 'form-next';
  const stop = button(t('Stopp', 'Stop', '停止'), () => active?.stop());
  stop.hidden = true;
  const cancel = button(t('Avbryt', 'Cancel', '取消'), () => {
    reset();
    start.focus();
  });
  cancel.hidden = true;
  const install = button(t('Last ned språkpakke', 'Download language pack', '下载语言包'), download);
  install.hidden = true;
  const controls = element('div');
  controls.className = 'form-actions';
  controls.append(start, stop, cancel, install);
  panel.append(title, guide, instructions, languageLabel, language, permission, controls, status, review);
  field.parentElement.before(panel);

  let active = null;
  const unavailable = t(
    'Denne nettleseren mangler lokal talegjenkjenning. Skriv eller lim inn teksten under.',
    'Local speech recognition is unavailable in this browser. Type or paste the text below.',
    '此浏览器无法在本地识别语音。请在下方输入或粘贴文字。'
  );
  const failed = t('Opplesningen ble avbrutt. Prøv igjen eller skriv teksten.', 'Reading interrupted. Try again or type the text.', '朗读已中断。请重试或直接输入文字。');
  const empty = t('Ingen tale registrert. Sjekk mikrofonen og prøv igjen.', 'No speech detected. Check the microphone and try again.', '未检测到语音。请检查麦克风后重试。');
  const languagePack = () => ({langs: [languages[language.selectedIndex][1]], processLocally: true});

  function ready() {
    const supported = localBridge ? !!navigator.mediaDevices?.getUserMedia : nativeSpeech;
    start.disabled = !supported || !consent.checked || !!active || !review.hidden;
    if (!supported) status.textContent = unavailable;
    permission.hidden = !supported;
    controls.hidden = !supported;
    language.hidden = languageLabel.hidden = !supported;
  }

  function reset(message = '') {
    const previous = active;
    active = null;
    previous?.close();
    draft.value = '';
    review.hidden = true;
    language.disabled = consent.disabled = false;
    stop.hidden = cancel.hidden = install.hidden = true;
    start.hidden = false;
    status.textContent = message;
    ready();
  }

  function finish(session, result) {
    if (active !== session) return;
    const words = result.trim();
    reset(words ? '' : empty);
    if (!words) return;
    language.disabled = true;
    draft.value = words;
    review.hidden = false;
    ready();
    draft.focus();
  }

  function append() {
    const words = draft.value.trim();
    if (!words) {
      status.textContent = t('Skriv inn tekst eller forkast utdraget.', 'Enter some text or discard the excerpt.', '输入文字或放弃本段。');
      draft.focus();
      return;
    }
    const combined = [field.value.trimEnd(), words].filter(Boolean).join('\n');
    if (combined.length > field.maxLength) {
      status.textContent = t('Teksten er for lang. Kort ned utdraget.', 'Shorten the excerpt to fit the text box.', '内容过长，请缩短文字。');
      return;
    }
    field.value = combined;
    field.dispatchEvent(new Event('input', {bubbles: true}));
    reset(t('Teksten er lagt til. Du kan lese inn neste del.', 'Text added. You can read the next part.', '文字已添加。可以继续朗读下一段。'));
    field.focus();
  }

  function listening(session) {
    stop.hidden = false;
    stop.focus();
    status.textContent = t('Lytter. Stopp når du er ferdig, senest etter 25 sekunder.', 'Listening. Stop when done, up to 25 seconds.', '正在听取语音。读完后点击停止，每次最多25秒。');
    session.timer = setTimeout(() => session.stop(), 25000);
  }

  function busy(session) {
    if (active !== session) return;
    clearTimeout(session.timer);
    stop.hidden = true;
    status.textContent = t('Gjør tale om til tekst …', 'Transcribing …', '正在转写…');
  }

  async function record() {
    if (active || !consent.checked || !review.hidden) return;
    document.querySelectorAll('video, audio').forEach(media => media.pause());
    const session = {close() { clearTimeout(this.timer); }};
    active = session;
    start.hidden = install.hidden = true;
    cancel.hidden = false;
    language.disabled = consent.disabled = true;
    status.textContent = t('Åpner mikrofonen …', 'Opening microphone …', '正在开启麦克风…');
    try {
      if (localBridge) await recordLocally(session);
      else await recordInBrowser(session);
    } catch (error) {
      if (active !== session) return;
      reset(error.name === 'NotAllowedError'
        ? t('Gi nettleseren tilgang til mikrofonen, eller skriv teksten.', 'Allow microphone access or type the text.', '请允许浏览器使用麦克风，或直接输入文字。')
        : failed);
    }
  }

  async function recordLocally(session) {
    const stream = await navigator.mediaDevices.getUserMedia({audio: {
      channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true
    }});
    const release = () => stream.getTracks().forEach(track => track.stop());
    if (active !== session) {
      release();
      return;
    }
    const controller = new AbortController();
    let context;
    session.close = () => {
      clearTimeout(session.timer);
      controller.abort();
      release();
      if (context && context.state !== 'closed') context.close().catch(() => {});
    };
    context = new AudioContext({sampleRate: 16000});
    if (context.sampleRate !== 16000) throw new Error('Unsupported sample rate');
    await context.audioWorklet.addModule(new URL('./phone-worklet.mjs', import.meta.url));
    if (active !== session) return;
    const worklet = new AudioWorkletNode(context, 'phone-input', {channelCount: 1});
    worklet.addEventListener('processorerror', () => {
      if (active === session) reset(failed);
    });
    const blocks = [];
    let count = 0;
    let peak = 0;
    worklet.port.onmessage = async event => {
      if (active !== session) return;
      const block = event.data;
      if (block) {
        blocks.push(block);
        count += block.length;
        for (const sample of block) peak = Math.max(peak, Math.abs(sample));
        return;
      }
      worklet.port.onmessage = null;
      release();
      context.close().catch(() => {});
      busy(session);
      if (count < 4000 || peak < 100) return finish(session, '');
      try {
        const response = await fetch('/local/voice', {
          method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
          headers: {'Content-Type': 'application/octet-stream', 'X-Voice': language.value},
          body: new Blob(blocks), signal: controller.signal
        });
        if (response.status === 429 && active === session) {
          reset(t('Talegjenkjenningen er opptatt. Vent litt og les inn delen på nytt.',
            'Speech recognition is busy. Wait a moment and read this part again.',
            '语音识别正在忙，请稍后重新朗读这一段。'));
          return;
        }
        if (!response.ok) throw new Error('Transcription failed');
        const output = await response.json();
        finish(session, output.text);
      } catch {
        if (active === session) reset(failed);
      }
    };
    session.stop = () => {
      busy(session);
      worklet.port.postMessage('stop');
    };
    stream.getAudioTracks()[0].addEventListener('ended', () => {
      if (active === session) reset(failed);
    });
    context.createMediaStreamSource(stream).connect(worklet);
    worklet.connect(context.destination);
    await context.resume();
    if (active === session) listening(session);
  }

  async function recordInBrowser(session) {
    if (!nativeSpeech) return reset(unavailable);
    const availability = await Recognition.available(languagePack());
    if (active !== session) return;
    if (availability !== 'available') {
      reset(unavailable);
      if (['downloadable', 'downloading'].includes(availability) && typeof Recognition.install === 'function') {
        install.hidden = false;
        status.textContent = t('Last ned språkpakken for å bruke mikrofonen.', 'Download the language pack to use the microphone.', '下载语言包后即可使用麦克风。');
      }
      return;
    }
    const recognizer = new Recognition();
    recognizer.processLocally = true;
    recognizer.lang = languagePack().langs[0];
    recognizer.continuous = true;
    let words = '';
    recognizer.onstart = () => {
      if (active === session) listening(session);
    };
    recognizer.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) words += event.results[i][0].transcript + ' ';
      }
    };
    recognizer.onerror = () => {
      if (active === session) reset(failed);
    };
    recognizer.onend = () => finish(session, words);
    session.close = () => {
      clearTimeout(session.timer);
      recognizer.abort();
    };
    session.stop = () => {
      busy(session);
      recognizer.stop();
    };
    recognizer.start();
  }

  async function download() {
    const pack = languagePack();
    install.disabled = language.disabled = start.disabled = true;
    try {
      const installed = await Recognition.install(pack);
      if (!panel.open || languagePack().langs[0] !== pack.langs[0]) return;
      install.hidden = installed;
      status.textContent = installed ? t('Språkpakken er klar.', 'Language pack ready.', '语言包已就绪。') : unavailable;
    } catch {
      status.textContent = unavailable;
    } finally {
      install.disabled = language.disabled = false;
      ready();
    }
  }

  consent.addEventListener('change', ready);
  language.addEventListener('change', () => reset());
  panel.addEventListener('toggle', () => {
    if (!panel.open) {
      video.pause();
      if (active) reset();
    }
  });
  document.addEventListener('play', event => {
    if (active) reset(failed);
    document.querySelectorAll('video, audio').forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, true);
  const leave = () => {
    video.pause();
    if (active) reset();
  };
  new MutationObserver(() => {
    if (field.closest('[hidden]')) leave();
  }).observe(field.closest('#complaint'), {attributes: true, subtree: true, attributeFilter: ['hidden']});
  field.form.addEventListener('reset', () => {
    consent.checked = false;
    panel.open = guide.open = false;
    reset();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
  });
  window.addEventListener('pagehide', leave);
  ready();
}
