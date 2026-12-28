(()=>{
  const gallery=/^\/(en\/)?(kunstfellesskap|creative-community|bidrag|collaborate|rom\/om-galleriet|rom\/stott-galleriet)\//;
  const diary=/^\/(en\/)?dagbok\/(index\.html)?$/;
  const html=document.documentElement;
  if(gallery.test(location.pathname)) html.classList.add('sfi-gallery');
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
