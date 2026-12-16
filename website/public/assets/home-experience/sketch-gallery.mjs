// Extend the mounted gallery. Its media controls and selection remain single instances.
function arrange(root) {
  if (root.classList.contains('sketch-gallery')) return true;
  const stage = root.querySelector('.home-gallery__stage');
  const title = root.querySelector('.home-gallery__title');
  const platforms = root.querySelector('.home-gallery__platforms');
  if (!stage || !title || !platforms) return false;
  const english = document.documentElement.lang.startsWith('en');
  const shareLabel = root.querySelector('.home-gallery__share > summary');
  if (shareLabel) shareLabel.textContent = english ? 'Share' : 'Del';
  const depth = document.createElement('div');
  depth.className = 'sketch-gallery__distance';
  depth.setAttribute('aria-hidden', 'true');
  for (const side of ['left', 'right', 'far-left', 'far-right']) {
    const frame = document.createElement('span');
    frame.dataset.side = side;
    frame.textContent = '?';
    depth.append(frame);
  }
  stage.prepend(depth);
  stage.append(title);

  const sharing = document.createElement('nav');
  sharing.className = 'sketch-gallery__social';
  sharing.setAttribute('aria-label', english ? 'Share this work' : 'Del dette verket');
  // The destination and accessible name always come from the selected, published work.
  function updateSharing() {
    sharing.replaceChildren(...Array.from(platforms.children, link => link.cloneNode(true)));
  }
  updateSharing();
  new MutationObserver(updateSharing).observe(platforms, {childList:true});
  stage.append(sharing);
  root.classList.add('sketch-gallery');
  return true;
}
for (const root of document.querySelectorAll('[data-home-gallery]')) {
  if (!arrange(root)) {
    const observer = new MutationObserver(() => {
      if (root.querySelector('.home-gallery__platforms')) {
        arrange(root);
        observer.disconnect();
      }
    });
    observer.observe(root,{childList:true});
  }
}
