(()=>{
  const gallery=/^\/(en\/)?(kunstfellesskap|creative-community|bidrag|collaborate|rom\/om-galleriet|rom\/stott-galleriet)\//;
  const diary=/^\/(en\/)?dagbok\/(index\.html)?$/;
  const html=document.documentElement;
  if(gallery.test(location.pathname)) html.classList.add('sfi-gallery');
  if(!diary.test(location.pathname)) return;
  html.classList.add('sfi-diary');
  const start=()=>{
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
