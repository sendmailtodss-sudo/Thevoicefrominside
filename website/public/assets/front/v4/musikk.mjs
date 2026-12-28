// Musikken på forsiden: Time Travel Beats (TheNorWay) delt i to spor som går i takt.
// Midt på siden høres begge. Mot fengselet tones pianoet ut, mot galleriet tones rytmen ut.
// Volumet på sporet man går mot, endres ikke. Nettlesere krever et klikk før lyd.
import { language } from './sprak.mjs';

const TEXT = { no: ['Slå på musikken', 'Slå av musikken'], en: ['Turn music on', 'Turn music off'], zh: ['打开音乐', '关闭音乐'] };
const FILES = ['/audio/thenorway/forside-fengsel.mp3', '/audio/thenorway/forside-galleri.mp3'];
const tools = document.querySelector('.five-tools');
const button = document.createElement('button');
button.type = 'button';
button.className = 'music';
button.setAttribute('aria-pressed', 'false');
button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path class="off" d="M3 3l18 18"/></svg>';
tools.append(button);

const label = () => {
  const text = TEXT[language()][button.getAttribute('aria-pressed') === 'true' ? 1 : 0];
  button.setAttribute('aria-label', text);
  button.title = text;
};
new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
label();

let context, gains, position = 0.5, loading;

// 0 = helt ute i fengselet, 1 = helt ute i galleriet.
const apply = () => {
  if (!gains) return;
  const levels = [Math.min(1, (1 - position) * 2), Math.min(1, position * 2)];
  gains.forEach((gain, i) => gain.gain.setTargetAtTime(levels[i], context.currentTime, 0.12));
  button.dataset.mix = levels.map(v => v.toFixed(2)).join(',');
};

const load = async () => {
  context = new AudioContext();
  const buffers = await Promise.all(FILES.map(async url => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url + ' ' + response.status);
    return context.decodeAudioData(await response.arrayBuffer());
  }));
  const start = context.currentTime + 0.1;
  gains = buffers.map(buffer => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(context.destination);
    source.start(start);
    return gain;
  });
  apply();
};

button.addEventListener('click', async () => {
  const on = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(on));
  label();
  try {
    loading ||= load();
    await loading;
    await (button.getAttribute('aria-pressed') === 'true' ? context.resume() : context.suspend());
  } catch (error) {
    console.error(error);
    loading = null;
    context?.close();
    button.setAttribute('aria-pressed', 'false');
    label();
  }
});

addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  position = event.clientX / innerWidth;
  apply();
}, { passive: true });

// Uten mus (telefon): halvdelene ligger under hverandre, så det synlige avgjør.
const touch = matchMedia('(hover: none)');
const visible = element => {
  const box = element.getBoundingClientRect();
  return Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(box.top, 0));
};
addEventListener('scroll', () => {
  if (!touch.matches) return;
  const prison = visible(document.querySelector('.half.prison'));
  const gallery = visible(document.querySelector('.half.gallery'));
  if (prison + gallery) { position = gallery / (prison + gallery); apply(); }
}, { passive: true, capture: true });

// Filmen har egen lyd.
const film = playing => event => {
  if (!(event.target instanceof HTMLVideoElement) || !context || button.getAttribute('aria-pressed') !== 'true') return;
  playing ? context.suspend() : context.resume();
};
document.addEventListener('play', film(true), true);
document.addEventListener('pause', film(false), true);
