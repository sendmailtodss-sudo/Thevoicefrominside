/* Local weather layer. Mount on a positioned host behind the gate controls.
   Buttons, when supplied, should have stable toggle labels and type="button". */
(() => {
  'use strict';
  const instances = new WeakMap();
  const range = (min, max) => min + Math.random() * (max - min);

  function softLight(color) {
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 96;
    const brush = stamp.getContext('2d');
    if (!brush) return null;
    const gradient = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, 'rgba(' + color + ',1)');
    gradient.addColorStop(0.48, 'rgba(' + color + ',0.54)');
    gradient.addColorStop(1, 'rgba(' + color + ',0)');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 96, 96);
    return stamp;
  }

  function mount(host, {soundButton, motionButton} = {}) {
    if (!(host instanceof Element)) throw new TypeError('Weather needs a host element');
    if (instances.has(host)) return instances.get(host);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.bergenAtmosphere = '';
    Object.assign(canvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: 'var(--bergen-atmosphere-z, 1)'
    });
    host.append(canvas);
    const ctx = canvas.getContext('2d');
    const cloud = ctx && softLight('5,13,22');
    const sheet = ctx && softLight('181,200,212');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const Audio = window.AudioContext || window.webkitAudioContext;
    let width = 0, height = 0, drops = [];
    let paused = false, inView = true, disposed = false, running = false;
    let frameTimer = 0, thunderTimer = 0, clock = 0, lastFrame = 0;
    let nextLight = range(18, 32), litAt = -Infinity;
    let audio = null, rumble = null;

    function controls() {
      motionButton?.setAttribute('aria-pressed', String(!paused && !reduced.matches));
      motionButton?.setAttribute('aria-disabled', String(reduced.matches || !ctx));
      soundButton?.setAttribute('aria-pressed', String(!!audio));
      soundButton?.setAttribute('aria-disabled', String(!running || !Audio));
    }

    function mute() {
      window.clearTimeout(thunderTimer);
      thunderTimer = 0;
      const active = audio;
      audio = null;
      rumble = null;
      if (active && active.state !== 'closed') active.close().catch(() => {});
      controls();
    }

    function thunder() {
      if (!running || !audio || audio.state !== 'running') return;
      const start = audio.currentTime;
      const duration = 4.2;
      if (!rumble) {
        // Low-frequency noise has an irregular tail, unlike a synthetic pitched note.
        rumble = audio.createBuffer(1, Math.ceil(duration * 12000), 12000);
        const samples = rumble.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < samples.length; i++) {
          brown = 0.985 * brown + range(-0.12, 0.12);
          samples[i] = Math.tanh(brown * 1.7);
        }
      }
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const level = audio.createGain();
      source.buffer = rumble;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(118, start);
      filter.frequency.exponentialRampToValueAtTime(50, start + duration);
      filter.Q.value = 0.6;
      level.gain.setValueAtTime(0.0001, start);
      level.gain.exponentialRampToValueAtTime(0.073, start + 0.65);
      level.gain.exponentialRampToValueAtTime(0.024, start + 1.65);
      level.gain.exponentialRampToValueAtTime(0.038, start + 2.05);
      level.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter).connect(level).connect(audio.destination);
      source.onended = () => { source.disconnect(); filter.disconnect(); level.disconnect(); };
      source.start(start);
    }

    async function setSound(enabled, event) {
      if (!enabled) { mute(); return false; }
      if (!running || !Audio) return false;
      if (audio) return true;
      if (!(event?.isTrusted || navigator.userActivation?.isActive)) return false;
      let created;
      try {
        created = new Audio();
        audio = created;
        await created.resume();
        if (audio !== created || !running) return false;
        controls();
        return true;
      } catch {
        if (audio === created) mute();
        return false;
      }
    }

    function paint() {
      if (!running) return;
      const now = performance.now();
      const elapsed = Math.min(0.15, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      clock += elapsed;
      ctx.clearRect(0, 0, width, height);
      if (cloud) {
        const drift = Math.sin(clock / 44) * 0.19;
        ctx.globalAlpha = 0.16;
        ctx.drawImage(cloud, width * (-0.30 + drift), height * -0.42, width * 1.52, height * 0.96);
      }
      if (clock >= nextLight) {
        litAt = clock;
        nextLight = clock + range(58, 105);
        if (audio) thunderTimer = window.setTimeout(thunder, range(3000, 5200));
      }
      const phase = (clock - litAt) / 1.9;
      if (sheet && phase >= 0 && phase < 1) {
        // One soft change confined to the sky. Never invert or flash the frame.
        ctx.globalAlpha = 0.068 * Math.sin(Math.PI * phase) ** 2;
        ctx.drawImage(sheet, width * 0.12, -height * 0.33, width * 1.05, height * 0.88);
      }
      ctx.globalAlpha = 1;
      ctx.lineCap = 'round';
      for (const d of drops) {
        d.x += elapsed * d.speed * 0.095;
        d.y += elapsed * d.speed;
        if (d.y > height + 9) { d.y = -9; d.x = range(-8, width); }
        if (d.x > width + 8) d.x = -8;
        ctx.strokeStyle = d.color;
        ctx.lineWidth = d.weight;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.length * 0.095, d.y + d.length);
        ctx.stroke();
      }
      frameTimer = window.setTimeout(paint, 55);
    }

    function reconcile() {
      const active = !!ctx && !disposed && !paused && !reduced.matches &&
        !document.hidden && inView && width > 0 && height > 0;
      if (running !== active) {
        running = active;
        window.clearTimeout(frameTimer);
        if (active) { lastFrame = performance.now(); paint(); }
        else { litAt = -Infinity; mute(); ctx?.clearRect(0, 0, width, height); }
      }
      controls();
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      const scale = Math.min(1, 1040 / Math.max(1, rect.width, rect.height));
      const w = Math.round(rect.width * scale), h = Math.round(rect.height * scale);
      if (w !== width || h !== height) {
        width = canvas.width = w;
        height = canvas.height = h;
        const count = Math.min(47, Math.round(width * height / 18000));
        drops = Array.from({length:count}, () => ({
          x: range(0, width), y: range(0, height), speed: range(120, 225) * scale,
          length: range(3, 8) * scale, weight: range(0.5, 0.9),
          color: 'rgba(192,207,212,' + range(0.09, 0.20).toFixed(2) + ')'
        }));
      }
      reconcile();
    }
    const dimensions = window.ResizeObserver && new ResizeObserver(resize);
    const visibility = window.IntersectionObserver && new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      reconcile();
    });
    function setPaused(value) { paused = Boolean(value); reconcile(); }
    function toggleMotion() { if (!reduced.matches) setPaused(!paused); }
    function toggleSound(e) { setSound(!audio, e); }
    dimensions?.observe(host);
    visibility?.observe(host);
    if (!dimensions) window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', reconcile);
    reduced.addEventListener('change', reconcile);
    motionButton?.addEventListener('click', toggleMotion);
    soundButton?.addEventListener('click', toggleSound);

    const api = {setPaused, setSound, getState: () => ({running, paused, sound:!!audio}), destroy() {
      if (disposed) return;
      disposed = true;
      reconcile();
      dimensions?.disconnect();
      visibility?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', reconcile);
      reduced.removeEventListener('change', reconcile);
      motionButton?.removeEventListener('click', toggleMotion);
      soundButton?.removeEventListener('click', toggleSound);
      canvas.remove();
      instances.delete(host);
    }};
    instances.set(host, api);
    resize();
    return api;
  }
  window.BergenGateAtmosphere = Object.freeze({mount});
})();
