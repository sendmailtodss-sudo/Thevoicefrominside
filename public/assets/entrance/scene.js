(() => {
  const root = document.querySelector('.entrance');
  if (!root) return;
  const en = document.documentElement.lang === 'en';
  const gallery = root.querySelector('.gallery');
  const prison = root.querySelector('.prison');
  const works = [...gallery.querySelectorAll('.entrance-work')];
  const scroll = prison.querySelector('.entrance-scroll');
  const letter = scroll.querySelector('p');
  const letters = [letter.textContent, en ? 'Tonight the light stayed on a little longer. I folded the page and started again.' : 'I kveld ble lyset stående litt lenger. Jeg brettet arket og begynte på nytt.'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = root.querySelector('[data-motion]');
  let paused = motion.matches;
  let selected = null;
  let last = null;
  let artTime = 0;
  let paperTime = 0;
  let visible = true;
  let frame = 0;
  function label() {
    toggle.textContent = paused ? (en ? 'Resume motion' : 'Start bevegelse') : 'Pause';
    toggle.setAttribute('aria-pressed', String(paused));
  }
  function paint() {
    const phase = artTime % 7300;
    const index = Math.floor(artTime / 7300) % works.length;
    const leaving = Math.min(1, Math.max(0, (phase - 5000) / 900));
    const arriving = Math.min(1, Math.max(0, (phase - 6200) / 1100));
    works.forEach((work, i) => {
      const incoming = phase >= 6200;
      work.hidden = i !== (incoming ? (index + 1) % works.length : index) || (phase >= 5900 && !incoming);
      if (work.hidden) return;
      const depth = incoming ? 1 - arriving : leaving;
      work.style.opacity = String(1 - depth);
      work.style.transform = 'translateX(' + (incoming ? 70 * depth : 0) + '%) scale(' + (1 - .76 * depth) + ')';
    });
    const cycle = paperTime % 7200;
    const closed = cycle < 6400 ? 0 : 1 - Math.abs(cycle - 6800) / 400;
    scroll.style.transform = 'scaleY(' + (1 - closed) + ')';
    const content = letters[Math.floor((paperTime + 400) / 7200) % letters.length];
    if (letter.textContent !== content) letter.textContent = content;
  }
  function tick(now) {
    frame = 0;
    if (paused || document.hidden || !visible) { last = null; return; }
    const elapsed = last === null ? 0 : now - last;
    last = now;
    if (selected !== gallery) artTime += elapsed;
    if (selected !== prison) paperTime += elapsed;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = null;
    frame = requestAnimationFrame(tick);
  }
  for (const room of [prison, gallery]) {
    room.addEventListener('pointerenter', () => { selected = room; });
    room.addEventListener('pointerleave', () => { selected = root.contains(document.activeElement) ? document.activeElement.closest('.entrance-room') : null; });
    room.addEventListener('focusin', () => { selected = room; });
    room.addEventListener('focusout', () => { selected = null; });
    room.addEventListener('pointerdown', () => { selected = room; });
  }
  toggle.onclick = () => { paused = !paused; label(); restart(); };
  root.querySelector('[data-next]').onclick = () => { artTime += 7300 - artTime % 7300; paint(); };
  root.querySelector('[data-read]').onclick = () => { paperTime = (Math.floor((paperTime + 400) / 7200) + 1) * 7200; paint(); };
  motion.addEventListener('change', () => { paused = motion.matches; label(); restart(); });
  document.addEventListener('visibilitychange', restart);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restart(); }).observe(root);
  const audio = root.querySelector('audio');
  let url;
  root.querySelector('[data-audio]').onchange = event => {
    const file = event.target.files[0];
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(file);
    audio.src = url;
    audio.hidden = false;
    audio.play().catch(() => {});
  };
  label();
  paint();
  restart();
})();
