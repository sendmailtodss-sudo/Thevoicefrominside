import { makeTurntable } from './sketch-vinyl.mjs';
const mediaRoot = new URL('./debussy/', import.meta.url);
const samplingTolerance = 0.03;
const bufferAhead = 16;

const labels = {
  nb: {
    region: 'Romlyd', play: 'Spill romlyd', pause: 'Sett romlyden på pause', cancel: 'Avbryt lasting',
    balance: 'Balanse i romlyden', drums: 'Slagverk', center: 'Originalmiks', melody: 'Melodi',
    loading: 'Laster romlyd.', unavailable: 'Romlyden kunne ikke lastes. Prøv igjen.',
    other: 'Romlyden er satt på pause mens annen lyd spilles.',
    originalOnly: 'Spiller originalmiksen. Sidelagene er midlertidig utilgjengelige.',
  },
  en: {
    region: 'Room audio', play: 'Play room audio', pause: 'Pause room audio', cancel: 'Cancel loading',
    balance: 'Room audio balance', drums: 'Percussion', center: 'Original mix', melody: 'Melody',
    loading: 'Loading room audio.', unavailable: 'Room audio could not load. Try again.',
    other: 'Room audio is paused while other audio plays.',
    originalOnly: 'Playing the original mix. The side layers are temporarily unavailable.',
  },
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function roomWeights(position) {
  const ratio = clamp(position, -100, 100) / 100;
  return [Math.max(0, -ratio), 1 - Math.abs(ratio), Math.max(0, ratio)];
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function control(text) {
  const button = element('button', text);
  button.type = 'button';
  return button;
}

function readManifest(value) {
  const { rate, frames, original, parts, onsetsMs } = value ?? {};
  if (rate !== 44100 || frames !== 10103040 || original !== 'master.mp3' || !Array.isArray(parts) || !parts.length) {
    throw new Error('Unexpected room audio manifest');
  }
  let boundary = 0;
  for (const part of parts) {
    if (part.start !== boundary || !Number.isInteger(part.end) || part.end <= part.start || part.end > frames ||
      !Number.isInteger(part.padding) || part.padding < 0 || part.padding > rate / 5 ||
      !/^drums-\d{2}\.m4a$/.test(part.drums) || !/^melody-\d{2}\.m4a$/.test(part.melody)) {
      throw new Error('Invalid room audio segment');
    }
    boundary = part.end;
  }
  if (boundary !== frames) throw new Error('Incomplete room audio manifest');
  if (!Array.isArray(onsetsMs) || onsetsMs.some((onset, index) =>
    !Number.isInteger(onset) || onset < 0 || onset >= frames / rate * 1000 ||
    (index > 0 && onset <= onsetsMs[index - 1]))) throw new Error('Invalid room audio onset map');
  return value;
}

async function request(name, signal) {
  const response = await fetch(new URL(name, mediaRoot), { signal });
  if (!response.ok || Number(response.headers.get('Content-Length')) > 6_000_000) {
    throw new Error('Room audio asset unavailable');
  }
  return response;
}

async function decode(context, name, signal) {
  const file = await request(name, signal);
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > 6_000_000 || signal.aborted) throw new Error('Room audio asset unavailable');
  return context.decodeAudioData(bytes);
}

export function mountHomeRoomAudio(root) {
  if (root.dataset.roomAudioBound === 'true') return;
  root.dataset.roomAudioBound = 'true';
  const language = document.documentElement.lang.startsWith('en') ? 'en' : 'nb';
  const copy = labels[language];
  const play = control(copy.play);
  const balance = element('input');
  balance.type = 'range';
  balance.min = '-100';
  balance.max = '100';
  balance.step = '1';
  balance.value = '0';
  balance.setAttribute('aria-label', copy.balance);
  const center = control(copy.center);
  const status = element('p', '', 'home-room-audio-status');
  status.setAttribute('role', 'status');
  const sides = element('div', '', 'home-room-audio-scale');
  sides.append(element('span', copy.drums), element('span', copy.melody));
  sides.setAttribute('aria-hidden', 'true');
  const fader = element('div', '', 'home-room-audio-fader');
  fader.append(balance, sides);
  root.classList.add('home-room-audio');
  root.setAttribute('aria-label', copy.region);
  root.replaceChildren(play, fader, center, status);

  let context, manifest, original, run;
  let offset = 0;
  let position = 0;
  let running = false;
  let loading = false;
  let competingWork = false;
  let noise;
  let lastPosition = null;
  let lastGateCue = [null, -Infinity];
  let gesture;
  let pointerFrame;

  function show(message = '') {
    play.textContent = running ? copy.pause : loading ? copy.cancel : copy.play;
    play.setAttribute('aria-pressed', String(running));
    status.textContent = message;
  }

  function notify() {
    window.dispatchEvent(new CustomEvent('stemmen:home-audio', { detail: { playing: running, loading } }));
  }

  function changePosition(value) {
    position = Math.round(clamp(value, -100, 100));
    balance.value = String(position);
    const description = position === 0 ? copy.center : Math.abs(position) + '% ' + (position < 0 ? copy.drums : copy.melody);
    balance.setAttribute('aria-valuetext', description);
    if (position !== lastPosition) {
      lastPosition = position;
      window.dispatchEvent(new CustomEvent('stemmen:room-position', {detail:{position}}));
    }
    if (running && run) {
      updateGains(run);
      updateWeather(run);
    }
  }

  function clock(active) {
    return clamp(context.currentTime - active.anchor, active.start, manifest.frames / manifest.rate);
  }

  function updateGains(active, instant = false) {
    const weights = active.sideAvailable ? roomWeights(position) : roomWeights(0);
    active.gains.forEach((node, index) => {
      if (instant) node.gain.value = weights[index];
      else {
        node.gain.cancelScheduledValues(context.currentTime);
        node.gain.setTargetAtTime(weights[index], context.currentTime, 0.018);
      }
    });
  }

  function startSource(active, buffer, target, moment, start, duration) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(target);
    active.sources.add(source);
    source.onended = () => {
      active.sources.delete(source);
      source.disconnect();
    };
    source.start(moment, start, duration);
    return source;
  }

  function stop(message = '', restart = false) {
    if (!run) return;
    const active = run;
    active.turntable?.release();
    run = null;
    if (running || restart) offset = restart ? 0 : clock(active);
    running = false;
    loading = false;
    active.controller.abort();
    clearInterval(active.timer);
    for (const source of active.sources) {
      source.onended = null;
      try { source.stop(); } catch {}
      source.disconnect();
    }
    for (const gain of active.gains) gain.disconnect();
    for (const effect of active.effects) effect.disconnect();
    show(message);
    notify();
  }

  async function pair(active, index) {
    if (active.pairs.has(index)) return active.pairs.get(index);
    const item = manifest.parts[index];
    const duration = (item.end - item.start + item.padding) / manifest.rate;
    const signal = active.controller.signal;
    const files = Promise.all([decode(context, item.drums, signal), decode(context, item.melody, signal)]).then(buffers => {
      if (buffers.some(buffer => buffer.numberOfChannels !== 2 || buffer.duration < duration - samplingTolerance)) {
        throw new Error('Unsynchronised room audio segment');
      }
      return buffers;
    });
    active.pairs.set(index, files);
    return files;
  }

  function segmentIndex(seconds) {
    const frame = seconds * manifest.rate;
    return manifest.parts.findIndex(item => frame < item.end);
  }

  function schedule(active, index, buffers) {
    if (!buffers || run !== active || !running || active.scheduled.has(index)) return;
    const item = manifest.parts[index];
    const moment = Math.max(active.anchor + item.start / manifest.rate, context.currentTime + 0.012);
    const musicTime = moment - active.anchor;
    const start = musicTime - (item.start - item.padding) / manifest.rate;
    const duration = Math.min(item.end / manifest.rate - musicTime, ...buffers.map(buffer => buffer.duration - start));
    if (duration <= 0 || start < -0.001) return;
    startSource(active, buffers[0], active.gains[0], moment, Math.max(0, start), duration);
    startSource(active, buffers[1], active.gains[2], moment, Math.max(0, start), duration);
    active.scheduled.add(index);
    if (index === segmentIndex(clock(active)) && !active.sideAvailable) {
      active.sideAvailable = true;
      updateGains(active);
      show();
    }
  }

  function queue(active, index) {
    if (active.queued.has(index) || active.failed.has(index)) return;
    active.queued.add(index);
    pair(active, index).then(buffers => schedule(active, index, buffers)).catch(() => {
      if (run === active) active.failed.add(index);
    });
  }

  function tick(active) {
    if (run !== active) return;
    updateWeather(active);
    const here = clock(active);
    const index = segmentIndex(here);
    if (index < 0) return;
    const available = active.scheduled.has(index);
    if (active.sideAvailable !== available) {
      active.sideAvailable = available;
      updateGains(active);
      show(available ? '' : copy.originalOnly);
    }
    for (let i = index; i < manifest.parts.length && manifest.parts[i].start / manifest.rate <= here + bufferAhead; i++) {
      queue(active, i);
    }
    for (const retained of active.pairs.keys()) {
      if (retained < index) active.pairs.delete(retained);
    }
  }

  function isCompetingMedia(media) {
    return media instanceof HTMLMediaElement && (media.matches('[data-room-work-audio]') ||
      media.tagName === 'AUDIO' || (!media.muted && media.volume > 0));
  }

  async function begin() {
    const audible = [...document.querySelectorAll('audio,video')].filter(media => isCompetingMedia(media) && !media.paused);
    window.dispatchEvent(new CustomEvent('stemmen:home-audio-request'));
    for (const media of audible) media.pause();
    if (audible.some(media => !media.paused) || (competingWork && !audible.length)) {
      show(copy.other);
      return;
    }
    if (audible.length) competingWork = false;
    const active = {
      controller: new AbortController(), gains: [], sources: new Set(), effects: new Set(),
      pairs: new Map(), scheduled: new Set(), queued: new Set(), failed: new Set(),
      sideAvailable: false,
    };
    run = active;
    loading = true;
    show(copy.loading);
    notify();
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context ??= new Audio();
      const signal = active.controller.signal;
      const permission = context.resume();
      const [metadata, decoded] = await Promise.all([
        manifest ?? request('layers.json', signal).then(response => response.json()).then(readManifest),
        original ?? decode(context, 'master.mp3', signal),
        permission,
      ]);
      if (run !== active) return;
      manifest = metadata;
      original = decoded;
      const start = Math.min(offset, manifest.frames / manifest.rate - 0.05);
      const index = segmentIndex(start);
      let initialPair;
      try { initialPair = await pair(active, index); }
      catch { active.failed.add(index); }
      if (run !== active) return;

      const moment = context.currentTime + 0.06;
      active.anchor = moment - start;
      active.start = start;
      active.musicBus = context.createGain();
      active.musicBus.gain.value = 1;
      active.musicBus.connect(context.destination);
      active.effects.add(active.musicBus);
      active.gains = [0, 1, 2].map(() => {
        const gain = context.createGain();
        gain.connect(active.musicBus);
        return gain;
      });
      active.sideAvailable = Boolean(initialPair);
      updateGains(active, true);
      if (start < .01 && initialPair) {
        // Start on the recorded piano attack. The clock and the unity-gain
        // output do not move when the requested room blend opens underneath it.
        const target = roomWeights(position);
        active.gains.forEach((node,i) => {
          node.gain.setValueAtTime(i===2 ? 1 : 0,moment);
          node.gain.linearRampToValueAtTime(target[i],moment+.78);
        });
      }
      const duration = Math.min(original.duration, manifest.frames / manifest.rate) - start;
      const master = startSource(active, original, active.gains[1], moment, start, duration);
      const cleanup = master.onended;
      master.onended = () => {
        cleanup();
        if (run === active) stop('', true);
      };
      loading = false;
      running = true;
      if (initialPair) schedule(active, index, initialPair);
      show(initialPair ? '' : copy.originalOnly);
      notify();
      tick(active);
      active.timer = setInterval(() => tick(active), 180);
    } catch {
      if (run === active) stop(copy.unavailable);
    }
  }

  function noiseBuffer() {
    if (noise) return noise;
    const rate = context.sampleRate;
    noise = context.createBuffer(1, Math.round(rate * 3.2), rate);
    const samples = noise.getChannelData(0);
    let seed = 137;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }
    return noise;
  }

  function cueTime(active) {
    const now = context.currentTime;
    const lead = now + 0.012;
    const earliest = (lead - active.anchor) * 1000;
    const onset = manifest.onsetsMs.find(milliseconds => milliseconds >= earliest);
    if (onset !== undefined && onset - earliest <= 300) return active.anchor + onset / 1000;
    // During a sparse passage use the local subdivision between two real score
    // attacks. Keep controls responsive even before the drum pattern arrives.
    const nextIndex = manifest.onsetsMs.indexOf(onset);
    const prior = manifest.onsetsMs[nextIndex-1];
    if (prior === undefined || onset === undefined) return lead;
    const span = onset - prior;
    const part = span / 2 ** Math.max(0,Math.ceil(Math.log2(span / 260)));
    return active.anchor + (prior + Math.ceil((earliest-prior)/part)*part)/1000;
  }

  function soundEffect(kind, thunderTime, intensity = 1) {
    if (!running || !run) return;
    const active = run;
    const thunder = kind === 'thunder';
    const carousel = kind === 'carousel';
    if (carousel) intensity *= Math.max(0, position/100);
    if (intensity <= .001) return;
    const sound = context.createBufferSource();
    sound.buffer = noiseBuffer();
    const filter = context.createBiquadFilter();
    filter.type = thunder ? 'lowpass' : 'bandpass';
    filter.frequency.value = thunder ? 93 : carousel ? 1320 : kind === 'close' ? 280 : 495;
    filter.Q.value = thunder ? 0.7 : carousel ? 1.4 : 2.1;
    const gain = context.createGain();
    const moment = thunderTime ?? cueTime(active);
    const duration = thunder ? 1.7 : carousel ? .37 : kind === 'close' ? .22 : .3;
    if (carousel) {
      filter.frequency.setValueAtTime(680,moment);
      filter.frequency.exponentialRampToValueAtTime(2120,moment+.12);
      filter.frequency.exponentialRampToValueAtTime(800,moment+duration);
    }
    window.dispatchEvent(new CustomEvent('stemmen:room-cue',{detail:{kind,position,delayMs:Math.round((moment-context.currentTime)*1000)}}));
    const level = (thunder ? 0.09 : carousel ? 0.018 : 0.037) * intensity;
    gain.gain.setValueAtTime(0.0001, moment);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), moment + (thunder ? 0.19 : 0.011));
    gain.gain.exponentialRampToValueAtTime(0.0001, moment + duration);
    active.sources.add(sound);
    active.effects.add(filter);
    active.effects.add(gain);
    sound.connect(filter).connect(gain).connect(thunder ? active.weather.output : context.destination);
    sound.onended = () => {
      active.sources.delete(sound);
      active.effects.delete(filter);
      active.effects.delete(gain);
      sound.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    sound.start(moment, 0, duration);
  }

  function startWeather(active) {
    const bed = context.createBufferSource();
    bed.buffer = noiseBuffer();
    bed.loop = true;
    active.sources.add(bed);
    const weatherMix = context.createGain();
    weatherMix.gain.value = 0;
    weatherMix.connect(context.destination);
    active.effects.add(weatherMix);
    for (const [type, frequency, level] of [['lowpass', 260, 0.065], ['bandpass', 2580, 0.032]]) {
      const filter = context.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = 0.8;
      const gain = context.createGain();
      gain.gain.value = level;
      bed.connect(filter).connect(gain).connect(weatherMix);
      active.effects.add(filter);
      active.effects.add(gain);
    }
    bed.start();
    return { gain: weatherMix.gain, output: weatherMix, level: 0, flash: -1 };
  }

  function updateWeather(active) {
    const airDepth = Math.max(0, position / 100);
    if (airDepth && !active.galleryAir) {
      const bed = context.createBufferSource();
      bed.buffer = noiseBuffer();
      bed.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 1250; filter.Q.value = .2;
      const gain = context.createGain(); gain.gain.value = 0;
      bed.connect(filter).connect(gain).connect(context.destination);
      active.effects.add(gain);active.effects.add(filter);active.sources.add(bed);
      bed.start();active.galleryAir = {gain:gain.gain,level:-1};
    }
    if (active.galleryAir && active.galleryAir.level !== airDepth) {
      active.galleryAir.level = airDepth;
      active.galleryAir.gain.setTargetAtTime(airDepth*.013,context.currentTime,.12);
    }
    const rain = document.querySelector('.prison-weather[data-rain="true"]');
    const depth = rain ? Math.max(0, -position / 100) : 0;
    if (!active.weather && !depth) return;
    active.weather ??= startWeather(active);
    const weather = active.weather;
    if (depth !== weather.level) {
      weather.level = depth;
      weather.gain.setTargetAtTime(depth, context.currentTime, 0.06);
    }
    if (depth < 0.25) return;
    const sky = rain.parentElement.querySelector('.prison-sky[data-weather="true"]');
    const light = sky?.getAnimations?.().find(animation => animation.animationName === 'prison-sky-glow');
    const duration = light?.effect?.getComputedTiming().duration;
    if (!Number.isFinite(light?.currentTime) || !Number.isFinite(duration) || duration <= 0) {
      // Reduced motion suppresses lightning. Distant thunder can still be heard.
      const cycle = Math.floor(clock(active)/18);
      if (cycle>0 && cycle!==weather.flash) {
        weather.flash=cycle; soundEffect('thunder',context.currentTime+.04,depth);
      }
      return;
    }
    const cycle = Math.floor(light.currentTime / duration);
    const untilGlow = duration * (cycle + 0.89) - light.currentTime;
    if (weather.flash !== cycle && untilGlow >= -190 && untilGlow <= 240) {
      weather.flash = cycle;
      soundEffect('thunder', context.currentTime + Math.max(0, untilGlow / 1000), depth);
    }
  }

  function zone(element) {
    return element instanceof Element ? element.closest('[data-room-audio-zone]') : null;
  }

  function selectZone(marked) {
    const name = marked?.dataset.roomAudioZone;
    if (name === 'gate' || name === 'gallery') changePosition(name === 'gate' ? -100 : 100);
  }

  function pointerPosition(event) {
    const target = event.target;
    if (!(target instanceof Element) || root.contains(target)) return;
    const marked = zone(target);
    const wall = target.closest('.portal-wall');
    if (wall) {
      const elementBounds = wall.getBoundingClientRect();
      const bounds = elementBounds.width ? elementBounds : (document.querySelector('[data-room-audio-stage]') || document.documentElement).getBoundingClientRect();
      if (bounds.width) changePosition(200*(event.clientX-bounds.left)/bounds.width-100);
      return;
    }
    const stage = target.closest('[data-room-audio-stage]');
    const gate = stage?.querySelector('[data-room-audio-zone="gate"]')?.getBoundingClientRect();
    const gallery = stage?.querySelector('[data-room-audio-zone="gallery"]')?.getBoundingClientRect();
    if (gate && gallery && Math.min(gate.bottom, gallery.bottom) - Math.max(gate.top, gallery.top) > 40 &&
      Math.min(gate.right, gallery.right) - Math.max(gate.left, gallery.left) < 20) {
      const seam = (gate.right + gallery.left) / 2;
      const x = event.clientX;
      const span = x < seam ? seam - gate.left : gallery.right - seam;
      if (span > 20) {
        changePosition((x - seam) / span * 100);
        return;
      }
    }
    selectZone(marked);
  }

  play.addEventListener('click', () => {
    if (running || loading) stop();
    else begin();
  });
  balance.addEventListener('input', () => changePosition(Number(balance.value)));
  center.addEventListener('click', () => changePosition(0));
  document.addEventListener('focusin', event => {
    if (event.target.closest?.('.diamond-seat')) changePosition(0);
    else if (event.target.closest?.('.gate-nav')) changePosition(-100);
    else if (event.target.closest?.('.gallery-nav')) changePosition(100);
    else selectZone(zone(event.target));
  });
  document.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.target.closest?.('.portal-wall')) pointerPosition(event);
  },{passive:true});
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || (!zone(event.target) && !event.target.closest?.('[data-room-audio-stage],.portal-wall'))) return;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => pointerPosition(event));
  }, { passive: true });
  document.addEventListener('touchstart', event => {
    const marked = zone(event.target);
    if (event.touches.length === 1 && marked) {
      const point = event.changedTouches[0];
      gesture = { id: point.identifier, x: point.clientX, y: point.clientY, element: marked };
    } else gesture = undefined;
  }, { passive: true });
  document.addEventListener('touchcancel', () => { gesture = undefined; }, { passive: true });
  document.addEventListener('touchend', event => {
    if (!gesture) return;
    const point = [...event.changedTouches].find(touch => touch.identifier === gesture.id);
    if (!point) return;
    const dx = Math.abs(point.clientX - gesture.x);
    const dy = Math.abs(point.clientY - gesture.y);
    if (dy < 12 || dx > 1.4 * dy) {
      selectZone(zone(document.elementFromPoint(point.clientX, point.clientY)) || gesture.element);
    }
    gesture = undefined;
  }, { passive: true });
  const viewport = document.querySelector('.rooms');
  if (viewport) viewport.addEventListener('scroll', () => {
    if (!matchMedia('(max-width:760px)').matches || !viewport.clientWidth) return;
    const span = viewport.scrollWidth-viewport.clientWidth;
    if (span>0) changePosition(200*viewport.scrollLeft/span-100);
  },{passive:true});
  window.addEventListener('stemmen:turntable', event => {
    if (!running || !run) return;
    const {phase,direction,speed} = event.detail || {};
    if (phase==='release') {
      run.turntable?.release(); run.turntable=null; return;
    }
    if (phase!=='contact' && phase!=='move') return;
    if (!run.turntable) {
      run.turntable = makeTurntable(context,original,clock(run),run.musicBus);
      window.dispatchEvent(new CustomEvent('stemmen:room-cue',{detail:{kind:'brake',position,delayMs:0}}));
    }
    if (phase==='move') run.turntable.move(direction,speed);
  });
  window.addEventListener('stemmen:art-audio', event => {
    competingWork = event.detail?.playing === true;
    if (competingWork && run) stop(copy.other);
  });
  function pauseForMedia(event) {
    if (run && isCompetingMedia(event.target) && !event.target.paused) stop(copy.other);
  }
  document.addEventListener('sfi-full-film-open', () => { if (run) stop(copy.other); });
  document.addEventListener('play', pauseForMedia, true);
  document.addEventListener('volumechange', pauseForMedia, true);
  window.addEventListener('stemmen:gate', event => {
    const name = event.detail?.phase;
    const cue = ['open', 'opening'].includes(name) ? 'open' : ['close', 'closed', 'closing'].includes(name) ? 'close' : null;
    if (!cue || (cue === lastGateCue[0] && performance.now() - lastGateCue[1] < 800)) return;
    lastGateCue = [cue, performance.now()];
    soundEffect(cue);
  });
  window.addEventListener('stemmen:room-selected', event => {
    const side = event.detail?.room;
    if (side === 'gate' || side === 'gallery') changePosition(side === 'gate' ? -100 : 100);
  });
  window.addEventListener('stemmen:carousel', () => soundEffect('carousel'));
  window.addEventListener('pagehide', () => stop());
  changePosition(0);
  show();
}

if (typeof document !== 'undefined') {
  const roomAudio = document.querySelector('[data-home-room-audio]');
  if (roomAudio) mountHomeRoomAudio(roomAudio);
}
