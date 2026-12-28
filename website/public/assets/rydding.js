(()=>{
  const gallery=/^\/(en\/)?(kunstfellesskap|creative-community|bidrag|collaborate|rom\/om-galleriet|rom\/stott-galleriet)\//;
  const diary=/^\/(en\/)?dagbok\/(index\.html)?$/;
  const html=document.documentElement;
  if(gallery.test(location.pathname)) html.classList.add('sfi-gallery');
  /* Daniel 28.12: dagboken og Om aktivismen har samme fengselsbakgrunn som de andre fengselsrommene. */
  if(/^\/(en\/)?(dagbok|rom\/om-aktivismen)\//.test(location.pathname)) html.classList.add('sfi-murrom');
  if(!diary.test(location.pathname)) return;
  html.classList.add('sfi-diary');

  /* Samme kanaler og Facebook-deling som på forsiden. Ingen oppdiktede tall. */
  const social=async()=>{
    const list=document.querySelector('.diary-entry-list');
    if(!list||document.querySelector('.fb-linje')) return;
    const links=[...document.querySelectorAll('.diary-entry-row')].map(row=>{
      const line=document.createElement('div');line.className='fb-linje';
      const a=document.createElement('a');a.target='_blank';a.rel='noopener noreferrer';
      a.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(new URL(row.getAttribute('href'),'https://thevoicefrominside.dev/').href);
      line.append(a);row.after(line);return a;
    });
    let nav=null;
    try{
      const front=new DOMParser().parseFromString(await (await fetch('/')).text(),'text/html');
      nav=front.querySelector('nav.kanaler-fengsel');
      if(nav){nav=document.importNode(nav,true);list.before(nav);}
    }catch{}
    const name=()=>{const l=html.lang,i=l.startsWith('zh')?2:l.startsWith('en')?1:0;
      links.forEach(a=>a.textContent=['↗ Del på Facebook','↗ Share on Facebook','↗ 分享到 Facebook'][i]);
      const b=nav&&nav.querySelector('[data-folg]');if(b)b.textContent=['Følg dagboken','Follow the diary','关注日记'][i];};
    name();new MutationObserver(name).observe(html,{attributes:true,attributeFilter:['lang']});
  };
  const start=()=>{
    social();
    const filters=document.querySelector('.diary-filters');
    if(!filters||filters.closest('.diary-sok')) return;
    const box=document.createElement('details');box.className='diary-sok';
    const label=document.createElement('summary');box.append(label);
    filters.before(box);box.append(filters);
    const name=()=>{const l=html.lang;label.textContent=l.startsWith('zh')?'搜索日记':l.startsWith('en')?'Search the diary':'Søk i tekstene';};
    name();new MutationObserver(name).observe(html,{attributes:true,attributeFilter:['lang']});
  };
  document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start();
})();
(()=>{const p=location.pathname;if(!/^\/(en\/)?(advokatkonto|lawyer-account|advokatvalg|counsel-choice|verksted\/fellesskap|verksted\/community)\//.test(p))return;
 const go=()=>{const main=document.querySelector('main');if(!main||main.querySelector('.sfi-ikke-apnet'))return;document.documentElement.classList.add('sfi-lukket');
  const n=document.createElement('p');n.className='sfi-ikke-apnet';main.prepend(n);
  const say=()=>{const l=document.documentElement.lang;n.textContent=l.startsWith('zh')?'此房间尚未开放。这里不会发送任何内容。':l.startsWith('en')?'This room is not open yet. Nothing is sent from here.':'Dette rommet er ikke åpnet ennå. Ingenting sendes herfra.'};
  say();new MutationObserver(say).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})};
 document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
(()=>{const p=location.pathname,rs=false,st=/^\/rom\/stott-fengselet\//.test(p);if(!rs&&!st)return;
 const T=rs?['Under utvikling. Verktøyet er ikke ferdig ennå.','Under development. The tool is not finished yet.','开发中。该工具尚未完成。']:['Støtte med Vipps kommer snart','Support with Vipps is coming soon','即将支持 Vipps 捐助'];
 const go=()=>{const main=document.querySelector('main');if(!main||main.querySelector('[data-sfi-merke]'))return;
  const n=document.createElement(rs?'p':'button');n.dataset.sfiMerke='';n.className='sfi-ikke-apnet'+(rs?'':' sfi-vipps');if(!rs){n.type='button';n.disabled=true}main.prepend(n);
  const say=()=>{const l=new URL(location.href).searchParams.get('lang')||document.documentElement.lang;n.textContent=T[l.startsWith('zh')?2:l.startsWith('en')?1:0]};
  say();new MutationObserver(say).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})};
 document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
/* Daniel 28.12 (skissen): fengselsrommene har bilder av ulike norske fengsler og et fotjern bak innholdet. */
(()=>{
  const go=()=>{
    const fengsel=document.body.classList.contains('sfi-fengsel')||document.documentElement.classList.contains('sfi-murrom');
    if(!fengsel||document.querySelector('.sfi-bg')) return;
    /* Bildene ligger på siden (lastet ned fra Wikimedia Commons 28.12), så besøk ikke meldes dit. Kreditering nederst. */
    const B='/design-assets/fengsler/';
    const bilder=['halden.jpg','oslo.jpg','ullersmo.jpg','bergen.jpg'];
    const jern='fotjern.jpg';
    /* hvert rom får sin egen rekkefølge, så de ikke ser like ut */
    const nr=[...location.pathname.replace(/^\/en/,'')].reduce((s,c)=>s+c.charCodeAt(0),0)%4;
    const bg=document.createElement('div');bg.className='sfi-bg';bg.setAttribute('aria-hidden','true');
    for(let k=0;k<4;k++){const i=document.createElement('i');i.style.backgroundImage=`url(${B+bilder[(nr+k)%4]})`;bg.append(i);}
    const b=document.createElement('b');b.style.backgroundImage=`url(${B+jern})`;b.className=nr%2?'venstre':'';bg.append(b);
    const kr=document.createElement('p');kr.className='sfi-kreditt';
    const si=()=>{const l=document.documentElement.lang,n=l.startsWith('zh')?2:l.startsWith('en')?1:0;
      kr.innerHTML=['Bilder','Pictures','图片'][n]+': Espen Franck-Nielsen (Halden, CC BY 4.0) · Premeditated (Oslo, CC BY-SA 4.0) · Tommy Gildseth (Ullersmo, CC BY-SA 4.0) · '+['ukjent fotograf','unknown photographer','摄影者不详'][n]+' (Bergen, CC BY 4.0) · Francis White ('+['fotjern','leg irons','脚镣'][n]+', CC BY 4.0). <a href="https://commons.wikimedia.org/" rel="noopener" target="_blank">Wikimedia Commons</a>, '+['gjort svart-hvitt og tonet ned.','converted to black and white and darkened.','已转为黑白并调暗。'][n];};
    si();new MutationObserver(si).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    document.body.append(bg,kr);document.documentElement.classList.add('sfi-bilder');
    // The case page must end on its recipient status link, so the credit sits just above it.
    const status=location.pathname.endsWith('/hit-men-ikke-lenger/')&&document.querySelector('main a[href="Mottakerstatus.html"]:last-of-type');
    if(status) (status.closest('footer')||status).before(kr);
  };
  document.readyState==='loading'?addEventListener('DOMContentLoaded',go):addEventListener('load',go);
})();

/* Daniel 28.12: «bak» i «Norge bak muren» er rødt i menyer og overskrifter på alle språk. */
(()=>{
  const re=/(Norge )(bak)( muren)|(NORGE )(BAK)( MUREN)|(Norway )(behind)( the wall)|(NORWAY )(BEHIND)( THE WALL)|(高墙)(背后|内)(的挪威)/;
  const merk=()=>{for(const el of document.querySelectorAll('h1,h2,h3,.room-top a,.room-top strong,.room-top b,.room-top span,nav a')){
    for(const t of [...el.childNodes]){if(t.nodeType!==3)continue;const m=re.exec(t.data);if(!m)continue;
      const g=m.slice(1).findIndex(x=>x!==undefined)+1,s=document.createElement('span');s.className='sfi-bak';s.textContent=m[g+1];
      t.replaceWith(t.data.slice(0,m.index)+m[g],s,m[g+2]+t.data.slice(m.index+m[0].length));}}};
  const start=()=>{merk();new MutationObserver(merk).observe(document.body,{childList:true,subtree:true,characterData:true});};
  document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start();
})();
