const wall = document.querySelector('.portal-wall');
if (wall) installPortal(wall);

function installPortal(wall) {
  const diamond = wall.querySelector('#portal-diamond');
  const choices = wall.querySelector('#portal-choices');
  const status = wall.querySelector('[data-diamond-status]');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const english = document.documentElement.lang.startsWith('en');
  const text = (no, en) => english ? en : no;
  let count = 0;
  let gesture = null;
  let renderGem;
  let angle = -0.16;
  let lastTick = 0;
  let audio;
  let unlocked = false;
  let soundOn = false;
  const down = () => wall.dataset.diamondState === 'embedded' && count === 0;

  function update() {
    wall.dataset.diamondState = unlocked ? 'open' : count >= 7 ? 'free' : count ? 'loosening' : 'embedded';
    wall.style.setProperty('--crack', Math.min(.9, count * .1));
    wall.style.setProperty('--gem-turn', angle * 16 + 'deg');
    wall.style.setProperty('--gem-light', String(1 + .03 * count));
    renderGem?.(angle, count);
  }

  function reveal(focus) {
    unlocked = true;
    choices.hidden = false;
    diamond.setAttribute('aria-expanded', 'true');
    status.textContent = text('Filmvalgene er åpne.', 'Film controls open.');
    update();
    if (focus) choices.querySelector('a').focus({preventScroll:true});
  }

  function close() {
    choices.hidden = true;
    diamond.setAttribute('aria-expanded', 'false');
    diamond.focus({preventScroll:true});
  }

  function tick(direction) {
    if (unlocked) return;
    count += 1;
    angle += direction * .37;
    if (count === 10) return reveal(false);
    update();
    if (count === 7) status.textContent = text('Diamanten er løs. Tre strøk til.', 'The diamond is loose. Three more strokes.');
  }

  function scratchSound(direction, intensity, brake = false) {
    if (!soundOn || !audio || audio.state !== 'running' || performance.now() - lastTick < 65) return;
    lastTick = performance.now();
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();
    const length = brake ? .24 : .095;
    osc.type = 'sawtooth';
    const start = brake ? 430 : direction > 0 ? 110 : 350;
    osc.frequency.setValueAtTime(start + 65 * intensity, now);
    osc.frequency.exponentialRampToValueAtTime(brake ? 30 : direction > 0 ? 390 : 77, now + length);
    filter.type = 'bandpass';
    filter.frequency.value = brake ? 650 : 1350;
    filter.Q.value = .8;
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.075, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + length);
    osc.connect(filter).connect(gain).connect(audio.destination);
    osc.onended = () => {osc.disconnect(); filter.disconnect(); gain.disconnect();};
    osc.start(now);
    osc.stop(now + length);
  }

  window.addEventListener('stemmen:home-audio', ({detail}) => {soundOn = Boolean(detail?.playing);});
  diamond.addEventListener('pointerenter', () => scratchSound(-1, .8, true));
  diamond.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (soundOn && !audio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context) {
        try {audio = new Context(); audio.resume().then(() => scratchSound(-1,.6,true)).catch(()=>{});} catch {}
      }
    }
    if (unlocked) return;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, axis:null, end:0, direction:0};
    diamond.setPointerCapture(event.pointerId);
  });
  diamond.addEventListener('pointermove', event => {
    const g = gesture;
    if (!g || event.pointerId !== g.id || unlocked) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    const threshold = Math.max(10, Math.min(18, diamond.clientWidth * .19));
    if (g.axis === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;
      g.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    const pos = g.axis === 'x' ? dx : dy;
    const direction = Math.sign(pos - g.end);
    if (!direction) return;
    if (g.direction === direction) {g.end = pos; return;}
    if (Math.abs(pos - g.end) < threshold) return;
    scratchSound(direction, Math.min(2, Math.abs(pos - g.end)/threshold));
    g.direction = direction;
    g.end = pos;
    tick(direction);
  });

  function endGesture(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    gesture = null;
    if (count < 7 && !unlocked) {
      count = 0; angle = -.16; update();
    }
  }
  diamond.addEventListener('pointerup', endGesture);
  diamond.addEventListener('pointercancel', endGesture);
  diamond.addEventListener('lostpointercapture', endGesture);
  diamond.addEventListener('click', event => {
    if (event.detail === 0 || unlocked) reveal(event.detail === 0);
    else if (down()) status.textContent = wall.querySelector('#portal-instructions').textContent;
  });
  wall.querySelector('[data-direct-reveal]').addEventListener('click', () => reveal(true));
  choices.querySelector('[data-portal-dismiss]').addEventListener('click', close);
  wall.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !choices.hidden) {event.preventDefault();close();}
  });
  choices.querySelectorAll('[data-portal-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      window.SJFilmPlayer?.openJourney(event, english ? 'en' : 'no', link);
      const player = document.querySelector('dialog.sj-film-dialog[open] video');
      if (player) player.muted = link.dataset.portalFilm === 'quiet';
    });
  });
  window.addEventListener('stemmen:room-selected', () => {
    if (!unlocked && count > 0) {count = 0;angle = -.16;gesture = null;update();}
  });
  const syncFilmLink = () => document.documentElement.classList.toggle('portal-legacy-film', location.hash === '#film');
  window.addEventListener('hashchange', syncFilmLink);
  syncFilmLink();
  document.documentElement.classList.add('portal-enhanced');
  update();

  // A still CSS-cut stone also works when WebGL is unavailable. Load the
  // optical rendering only on screens that can display the stone.
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(e=>e.isIntersecting)) return;
    observer.disconnect();
    import('./portal-gem.mjs').then(({mountGem}) => {
      renderGem = mountGem(diamond, reduced);
      renderGem?.(angle, count);
    }).catch(()=>{});
  });
  observer.observe(diamond);
  window.addEventListener('pagehide', () => { if (audio) {audio.close().catch(()=>{});audio=null;} });
}
