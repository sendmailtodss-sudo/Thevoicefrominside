(() => {
  const rooms = {
  "studio": [
    "studio",
    "Velg en låt av TheNorWay. Har du laget musikk i fengsel? Under «Send inn musikk» kan du fortelle oss om den.",
    "Choose a track by TheNorWay. Made music in prison? Select Submit music to tell us about it.",
    "选一首 TheNorWay 的歌。你在狱中创作过音乐吗？点“提交音乐”，向我们介绍你的作品。"
  ],
  "galleri": [
    "art",
    "Åpne et bilde for å se detaljene og hvem som laget det. Du kan også gå gjennom galleriet i tre D.",
    "Open a picture to see the details and the artist’s name. You can also explore the gallery in three D.",
    "点开作品，可以看细节和作者署名。你也可以走进三维画廊。"
  ],
  "delta": [
    "letter",
    "Fortell kort om bildet eller låten din, og hvilket navn du vil bruke. Vent med å sende selve verket.",
    "Tell us about your art or music and how you want to be credited. Keep the work with you for now.",
    "请先介绍你的美术或音乐作品，告诉我们你想怎样署名。暂时不用发送作品。"
  ],
  "shop": [
    "art",
    "Butikken er ikke åpen ennå. Målet er at innsatte skal kunne tjene penger på det de lager.",
    "The shop is still closed. We want people in prison to earn money from their work.",
    "网店尚未开放。我们希望服刑人员能通过自己的作品获得收入。"
  ],
  "samarbeid": [
    "help",
    "Har du et studio, utstyr eller tid til å hjelpe en kunstner? Fortell hva du kan tilby, og hvor.",
    "Can you offer studio time, equipment or a hand with a project? Tell us what you can offer and where.",
    "能提供录音棚、设备，或抽时间帮助创作者吗？请告诉我们你在哪里，能提供什么帮助。"
  ],
  "inmaite": [
    "law",
    "Trenger du hjelp mens du sitter i fengsel? Her kan du skrive brev, få hjelp med en klage eller prøve Rettsspeil.",
    "Do you want to appeal a decision, write a letter or understand a document? Choose what you need help with.",
    "想对决定提出申诉、写信，或看懂文件吗？请选择你需要的帮助。"
  ],
  "complaint": [
    "letter",
    "Har du fått et vedtak du er uenig i? Husk å fjerne personopplysninger før du legger inn teksten.",
    "Use a redacted copy of the decision. Check the draft and the deadline before sending your appeal.",
    "请使用已隐去身份信息的决定书副本。寄出申诉信前，请核对草稿和申诉期限。"
  ],
  "soning": [
    "letter",
    "Velg et tema, for eksempel bolig. Hopp over spørsmål du er usikker på. Du kan endre brevet før du skriver det ut.",
    "Choose a topic, such as housing. Skip any questions you’re unsure of. You can edit your letter before printing.",
    "请选择一个主题，比如住房。不确定的问题可以跳过。打印之前，你可以修改挪威语信件。"
  ],
  "rett": [
    "law",
    "Prøv de to oppdiktede sakene først. Se hvilke temaer de har til felles. Du trenger ikke å åpne egne papirer.",
    "Start with the two fictional cases. See which topics they share. You won’t need your own documents.",
    "先看两个虚构案例，找出它们的共同主题。你不需要打开自己的文件。"
  ],
  "bok": [
    "book",
    "Vi vil samle nittini innlegg i en bok. Les et utdrag, eller fortell hva du skulle ønske folk visste om livet i fengsel.",
    "We want to bring ninety-nine stories together in a book. Read an excerpt or share what you wish people knew about prison life.",
    "我们想把九十九篇文章汇编成书。你可以先读一段，也可以写下你希望大家了解的狱中生活。"
  ],
  "stotte": [
    "help",
    "Kan du bidra med bolig, oppfølging eller fagkunnskap? Fortell oss hva du kan gjøre, og hvor i landet du holder til.",
    "Can you help with housing, support after release or professional advice? Tell us how you can help and where you’re based.",
    "能协助找住房、提供出狱后的支持或专业建议吗？请告诉我们你能做什么，在哪个地区。"
  ],
  "home": [
    "help",
    "Velg et rom i menyen. Bak porten finner du dagboken. Trykk på diamanten hvis du vil se filmen.",
    "Choose a room from the menu. The diary is behind the gate. Select the diamond to watch the film.",
    "从菜单选择一个空间。大门后面是日记。点击钻石图标就能观看影片。"
  ],
  "plan": [
    "letter",
    "Når skal du møte opp, og hva må du huske? Legg det inn i planen din. Husk å lagre den før du går.",
    "Add dates and tasks you want to remember. Save your plan before you leave the page.",
    "记下重要日期和待办事项。离开页面前，请保存你的计划。"
  ],
  "depth": [
    "art",
    "Bruk pilene for å gå fra bilde til bilde. Velg bildeoversikten hvis du heller vil se alle verkene samlet.",
    "Use the arrows to move between works. Choose the overview to see the collection together.",
    "用箭头切换作品。想一起浏览所有作品，可以选择图片总览。"
  ],
  "work": [
    "art",
    "Åpne bildet for å se detaljene. Du kan gå tilbake til galleriet når du vil.",
    "Open the image to see the details. You can return to the gallery at any time.",
    "点开图片查看细节。你可以随时返回画廊。"
  ]
};
  const script = document.querySelector('script[data-room-guide]');
  const key = script.dataset.roomGuide;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'listen-room';
  trigger.translate = false;
  trigger.setAttribute('aria-haspopup','dialog');
  const lang = () => document.documentElement.lang.startsWith('zh') || new URLSearchParams(location.search).get('lang') === 'zh-Hans' ? 2 : document.documentElement.lang.startsWith('en') ? 1 : 0;
  const t = (...texts) => texts[lang()];
  const current = () => key === 'galleri' && Object.hasOwn(rooms,location.hash.slice(1)) && ['delta','shop','samarbeid'].includes(location.hash.slice(1)) ? location.hash.slice(1) : key;
  const place = () => {
    const label = key === 'home' ? t('Hør om prosjektet','Listen to the introduction','收听项目介绍') : t('Hør forklaringen','Listen to the guide','收听介绍');
    trigger.setAttribute('aria-label',label);
    trigger.title = label;
    trigger.innerHTML = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>';
    const target = document.querySelector(script.dataset.place);
    if (target && target.nextElementSibling !== trigger) target.after(trigger);
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'listen-film';
  dialog.translate = false;
  dialog.setAttribute('aria-labelledby','listen-caption');
  dialog.innerHTML = '<div class="listen-head"><span id="listen-caption"></span><button type="button" autofocus></button></div><video muted playsinline aria-hidden="true" preload="none"></video><div class="listen-body"><p></p><audio controls preload="none"></audio><small role="status"></small></div>';
  document.body.append(dialog);
  const find = s => dialog.querySelector(s);
  const voice = find('audio'), film = find('video');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = () => { voice.pause(); film.pause(); };
  const sync = () => {
    if (!film.duration || !voice.duration) return;
    const speed = Math.max(.65,Math.min(1.5,film.duration/voice.duration));
    film.playbackRate = speed;
    film.currentTime = Math.min(film.duration,voice.currentTime*speed);
  };
  const playFilm = () => {
    if (!film.hasAttribute('src') || still.matches || voice.paused) return;
    sync();
    film.play().catch(error => { if (error.name !== 'AbortError') film.hidden = true; });
  };
  if (key === 'home') {
    for (const event of ['playing','pause','ended','error','waiting']) {
      voice.addEventListener(event, () => {
        const active = event === 'playing';
        trigger.classList.toggle('guide-playing', active);
        dialog.classList.toggle('guide-playing', active);
      });
    }
  }
  voice.addEventListener('playing', playFilm);
  voice.addEventListener('pause', () => film.pause());
  voice.addEventListener('waiting', () => film.pause());
  voice.addEventListener('seeked', sync);
  film.addEventListener('loadedmetadata', sync);
  film.addEventListener('error', () => { film.hidden = true; });
  voice.addEventListener('error', () => {
    if (dialog.open) find('small').textContent = t('Lyden er utilgjengelig. Du kan lese teksten over.','Audio unavailable. Read the text above.','音频暂时无法播放，请阅读上文。');
  });
  trigger.addEventListener('click', () => {
    const id = current(), info = rooms[id];
    document.querySelectorAll('audio,video').forEach(media => {if (!media.paused) media.pause()});
    find('#listen-caption').textContent = t('Kort forklart','Quick guide','简要介绍');
    find('button').textContent = t('Lukk','Close','关闭') + ' ×';
    find('p').textContent = info[lang()+1];
    find('small').textContent = '';
    voice.setAttribute('aria-label',trigger.title);
    dialog.showModal();
    film.hidden = still.matches || !!navigator.connection?.saveData;
    if (!film.hidden) {
      film.muted = true;
      film.src = '/assets/romguide/'+info[0]+'.mp4';
    }
    voice.src = '/assets/romguide/'+id+'-'+lang()+'.mp3';
    voice.play().catch(() => {}); // Native controls remain available if playback is blocked.
  });
  find('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    stop();
    for (const media of [voice,film]) {media.removeAttribute('src');media.load()}
  });
  dialog.addEventListener('click',event => {if (event.target === dialog) dialog.close()});
  still.addEventListener('change',()=>{ if(still.matches){film.pause();film.hidden=true} });
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('hashchange',()=>{if(dialog.open)dialog.close();place()});
  new MutationObserver(place).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  place();
})();