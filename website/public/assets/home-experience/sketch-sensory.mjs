// Transient debris belongs to this one gesture. Nodes are removed when their
// animation ends so interacting with the diamond never accumulates DOM work.
export function shedStone(seat, count, direction, reduced) {
  if (reduced.matches || !seat.animate) return;
  const pieces = count < 7 ? 3 : count < 10 ? 2 : 9;
  for (let i=0;i<pieces;i++) {
    const spark = document.createElement('i');
    spark.className = count >= 10 ? 'portal-light-particle' : 'portal-stone-chip';
    spark.setAttribute('aria-hidden','true');
    seat.append(spark);
    const theta = (i*2.39996+count*.87) * direction;
    const distance = count>=10 ? 32+i*3 : 11+count*2+i*4;
    const x=Math.cos(theta)*distance, y=Math.sin(theta)*distance;
    spark.animate([
      {opacity:.94, transform:'translate(-50%,-50%) scale(.4)'},
      {opacity:.86,offset:.38},
      {opacity:0,transform:'translate('+x+'px,'+(y+8)+'px) rotate('+Math.round(theta*30)+'deg) scale(.22)'}
    ],{duration:380+i*28,easing:'cubic-bezier(.17,.65,.35,1)'}).finished.then(()=>spark.remove(),()=>spark.remove());
  }
}

export function mountSensoryLighting(wall) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const css=new URL('./sketch-sensory.css',import.meta.url).href;
  if (!Array.from(document.styleSheets).some(sheet=>sheet.href===css)) {
    const link=document.createElement('link');link.rel='stylesheet';link.href=css;document.head.append(link);
  }
  const seat=wall.querySelector('.diamond-seat');
  const halo=document.createElement('span');
  halo.className='portal-mineral-light';halo.setAttribute('aria-hidden','true');seat.prepend(halo);
  window.addEventListener('stemmen:room-cue', ({detail}) => {
    if (reduced.matches || !['open','close'].includes(detail?.kind)) return;
    const shutter = document.querySelector('.prison-shutter');
    if (!shutter?.animate) return;
    shutter.animate([{filter:'brightness(1)'},{filter:'brightness(1.24)',offset:.22},{filter:'brightness(1)'}],
      {duration:210,delay:Math.max(0,detail.delayMs),easing:'ease-out'});
  });
  let lastButton, lastTime=0;
  function ringAt(item) {
    const ring=document.createElement('span');ring.className='gallery-light-ring';ring.setAttribute('aria-hidden','true');
    item.append(ring);
    ring.animate([{transform:'translate(-50%,-50%) scale(.16)',opacity:.65},{transform:'translate(-50%,-50%) scale(1.68)',opacity:0}],
      {duration:630,easing:'ease-out'}).finished.then(()=>ring.remove(),()=>ring.remove());
  }
  function ripple(event) {
    const item=event.target.closest?.('.home-gallery__frame-actions > a, .home-gallery__frame-actions > button, .home-gallery__frame-actions > details > summary');
    if (!item || reduced.matches || !item.animate) return;
    if (item===lastButton && performance.now()-lastTime<190) return;
    if (event.relatedTarget && item.contains(event.relatedTarget)) return;
    lastButton=item;lastTime=performance.now();
    ringAt(item);
  }
  const labels='.home-gallery__frame-actions > a,.home-gallery__frame-actions > button,.home-gallery__frame-actions > details > summary';
  for (const gallery of document.querySelectorAll('[data-home-gallery]')) {
    let entered=false;
    new MutationObserver(() => {
      const engaged=gallery.dataset.engaged==='true' || gallery.dataset.pinned==='true';
      if (engaged && !entered && !reduced.matches) {
        let count=0;
        for (const button of gallery.querySelectorAll(labels)) {
          if (!button.getClientRects().length) continue;
          setTimeout(()=>{if (entered && !reduced.matches && button.isConnected) ringAt(button);},280+count++*36);
        }
      }
      entered=engaged;
    }).observe(gallery,{attributes:true,attributeFilter:['data-engaged','data-pinned']});
  }
  for(const name of ['pointerover','pointerdown','focusin']) document.addEventListener(name,ripple,{passive:true});
}
