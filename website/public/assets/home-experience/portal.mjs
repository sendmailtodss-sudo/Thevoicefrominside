import { mountSensoryLighting, shedStone } from './sketch-sensory.mjs';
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
  const seat=diamond.closest('.diamond-seat');
  mountSensoryLighting(wall);
  let unlocked = false;
  const record = (phase, direction=1, speed=1) => window.dispatchEvent(new CustomEvent('stemmen:turntable',{detail:{phase,direction,speed}}));
  const down = () => wall.dataset.diamondState === 'embedded' && count === 0;

  function update() {
    wall.dataset.diamondState = unlocked ? 'open' : count >= 7 ? 'free' : count ? 'loosening' : 'embedded';
    wall.dataset.scratchCount = String(count);
    const glow = count>=9 ? '#a282ff' : count===8 ? '#75b9ff' : '#88e3b0';
    wall.style.setProperty('--mineral-glow',glow);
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
    record('release');
    diamond.setAttribute('aria-expanded', 'false');
    diamond.focus({preventScroll:true});
  }

  function tick(direction) {
    if (unlocked) return;
    count += 1;
    shedStone(seat,count,direction,reduced);
    angle += direction * .37;
    if (count === 10) return reveal(false);
    update();
    if (count === 7) status.textContent = text('Diamanten er løs. Tre strøk til.', 'The diamond is loose. Three more strokes.');
  }

  diamond.addEventListener('pointerenter', () => record('contact'));
  diamond.addEventListener('pointerleave', () => { if (!gesture) record('release'); });
  diamond.addEventListener('blur', () => record('release'));
  diamond.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    record('contact');
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, axis:null, end:0, direction:0, lastX:event.clientX,lastY:event.clientY,lastTime:event.timeStamp};
    diamond.setPointerCapture(event.pointerId);
  });
  function sampleScratch(event) {
    const g = gesture;
    if (!g || event.pointerId !== g.id || event.timeStamp < g.lastTime) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    const threshold = Math.max(10, Math.min(18, diamond.clientWidth * .19));
    const stepX=event.clientX-g.lastX,stepY=event.clientY-g.lastY;
    const sample=g.axis==='x' || (g.axis===null && Math.abs(stepX)>=Math.abs(stepY)) ? stepX : stepY;
    if (sample) record('move',Math.sign(sample),Math.min(4,Math.abs(sample)/Math.max(1,event.timeStamp-g.lastTime)*1.7));
    g.lastX=event.clientX;g.lastY=event.clientY;g.lastTime=event.timeStamp;
    if (g.axis === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;
      g.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    const pos = g.axis === 'x' ? dx : dy;
    const direction = Math.sign(pos - g.end);
    if (!direction) return;
    if (g.direction === direction) {g.end = pos; return;}
    if (Math.abs(pos - g.end) < threshold) return;
    g.direction = direction;
    g.end = pos;
    tick(direction);
  }
  function readScratch(event) {
    // Browsers can deliver several direction reversals in one rendered frame.
    for (const sample of event.getCoalescedEvents?.() || []) sampleScratch(sample);
    sampleScratch(event);
  }
  diamond.addEventListener('pointermove',readScratch);
  if ('onpointerrawupdate' in window) diamond.addEventListener('pointerrawupdate',readScratch);

  function endGesture(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    gesture = null;
    if (event.pointerType==='touch' || event.type==='pointercancel' || !diamond.matches(':hover')) record('release');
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
    if (getComputedStyle(diamond).getPropertyValue('--has-photographic-diamond').trim()==='1') return;
    import('./portal-gem.mjs').then(({mountGem}) => {
      renderGem = mountGem(diamond, reduced);
      renderGem?.(angle, count);
    }).catch(()=>{});
  });
  observer.observe(diamond);
  window.addEventListener('pagehide', () => record('release'));
}
