(() => {
 'use strict';
 const byId = id => document.getElementById(id);
 const room = byId('gate-room'), number = byId('number'), entry = byId('entry');
 const paper = byId('diary'), read = byId('read'), status = byId('announce');
 const params = new URLSearchParams(location.search);
 const code = params.get('lang') || 'no';
 const lang = code.startsWith('en') ? 'en' : code.startsWith('zh') ? 'zh' : 'no';
 const words = {
  no:['Dagbok fra innsiden','Tilbake til inngangene','Værbevegelse','Tordenlyd','Innsattnummer','Innlegg','Åpne lesesiden','Bergen fengsel · dramatisert portmotiv','Innsatt','Originalen åpnes på lesesiden.','Ingen publiserte innlegg','Vises på originalspråket'],
  en:['Diary from inside','Back to the entrances','Weather motion','Thunder audio','Prisoner number','Entry','Open reading page','Bergen Prison · dramatised scene','Prisoner','Open the reading page for the original.','No published entries','Shown in the original language'],
  zh:['来自内部的日记','返回入口','天气动态','雷声','在押者编号','日记','打开阅读页','卑尔根监狱 · 艺术化场景','在押者','请打开阅读页查看原文。','暂无已发表的日记','以原文显示']
 }[lang];
 document.documentElement.lang = {no:'nb',en:'en',zh:'zh-Hans'}[lang];
 document.querySelector('h1').textContent=words[0]; document.title=words[0]+' · Bergen fengsel';
 byId('back').querySelector('span').textContent=words[1];
 byId('weather').textContent=words[2]; byId('sound').textContent=words[3];
 byId('number-label').textContent=words[4]; byId('entry-label').textContent=words[5];
 read.firstChild.textContent=words[6]+' '; byId('credit').textContent=words[7];
 const canonical='https://thevoicefrominside.dev';
 const failures = {
  no:['Kunne ikke hente nyeste brev. Viser lagret utgave.', 'Prøv igjen'],
  en:['Could not load the latest letter. Showing the saved version.', 'Retry'],
  zh:['无法加载最新信件，当前显示已保存版本。', '重试']
 }[lang];
 byId('load-message').textContent=failures[0];
 byId('retry').textContent=failures[1];
 function showSourceStatus(item){
  byId('load-error').hidden=window.gateDiaryStatus!=='fallback' && !['cached-error','unavailable'].includes(item?.contentStatus);
 }
 const home = {no:'/', en:'/en/', zh:'/?lang=zh-Hans'};
 byId('back').href = home[lang] + '#bergen-port-valg';
 byId('chooser').addEventListener('submit', e=>e.preventDefault());
 function option(value,label){return new Option(label,value);}
 function make(tag,message){const el=document.createElement(tag);el.textContent=message;return el;}
 function safeSource(url){
  try{const value=new URL(url);return value.origin===canonical && /^\/(en\/)?(dagbok|boken)\/[\w-]+\/$/.test(value.pathname)?value.pathname:null;}catch{return null;}
 }
 let items=[],selected=null,pending=null,cycling=false,revision=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const beat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--beat'))||400;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function paint(item){
  selected=item;showSourceStatus(item);
  byId('entry-title').textContent=item.title;
  const date=item.date&&/^\d{4}-\d{2}-\d{2}$/.test(item.date)?item.date.split('-').reverse().join('.'):'';
  byId('byline').textContent=[words[8]+' '+item.number,[item.dateKind,date].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
  paper.lang=item.lang||'nb';
  const body=byId('entry-body'); body.replaceChildren();
  if(lang!=='no'||/^sv/.test(paper.lang))body.append(make('small',words[11]));
  if(item.note){const p=make('p',item.note);p.className='source-note';body.append(p);}
  const paragraphs=item.paragraphs||[];
  for(const [i,p] of paragraphs.entries())body.append(make(item.sections?.includes(i)?'h3':'p',p));
  if(!paragraphs.length)body.append(make('p',words[9]));
  const href=(lang==='en'&&safeSource(item.enUrl))||safeSource(item.url);
  if(href){read.href=href + (lang==='zh'?'?lang=zh-Hans':'');read.hidden=false;}else{read.hidden=true;}
  status.textContent=item.number+' · '+item.title;paper.scrollTop=0;
 }
 function requestEntry(item,animate){
  if(!item)return;
  const version=++revision; const choice={item,version};pending=choice;
  if(!animate||reduced.matches){pending=null;room.removeAttribute('data-closed');paint(item);}
  else if(!cycling)void cycle();
  if(document.documentElement.dataset.integrated==='true' && window.readGateDiaryEntry){
   window.readGateDiaryEntry(item).then(full=>{
    if(version!==revision||!full)return;
    if(pending?.version===version)pending.item=full;
    else if(selected?.url===full.url && (full.enUrl!==selected.enUrl || full.contentStatus!==selected.contentStatus || JSON.stringify(full.paragraphs)!==JSON.stringify(selected.paragraphs)))paint(full);
   }).catch(()=>{});
  }
 }
 async function cycle(){
  cycling=true;
  while(pending){
   room.dataset.closed=''; room.setAttribute('aria-busy','true');
   await wait(reduced.matches?0:4*beat);
   if(pending){const next=pending;pending=null;paint(next.item);}
   room.removeAttribute('data-closed');
   await wait(reduced.matches?0:4*beat);
  }
  cycling=false;room.removeAttribute('aria-busy');
 }
 function entriesForNumber(preferred){
  const group=items.filter(i=>i.number===number.value);
  entry.replaceChildren(...group.map(i=>option(i.url,i.title)));
  const wanted=group.find(i=>i.url===preferred || safeSource(i.url)===preferred || (i.enUrl && safeSource(i.enUrl)===preferred));
  if(wanted)entry.value=wanted.url;
  return group.find(i=>i.url===entry.value);
 }
 function populate(collection){
  items=collection.filter(i=>i.number&&safeSource(i.url));
  const prior=params.get('entry') || entry.value;
  const requested=params.get('number') || number.value;
  const priorNumber=/^2601[-‐‑–]46$/.test(requested)?'260146':requested;
  number.replaceChildren(...[...new Set(items.map(i=>i.number))].map(n=>option(n,n)));
  if(items.some(i=>i.number===priorNumber))number.value=priorNumber;
  const item=entriesForNumber(prior); number.disabled=entry.disabled=!item;
  if(!item){byId('entry-title').textContent=words[10];byId('byline').textContent='';byId('entry-body').replaceChildren();read.hidden=true;return;}
  if(!cycling && (item.url!==selected?.url || item.enUrl!==selected?.enUrl))requestEntry(item,false);
 }
 function choose(item) {
  if(!item)return;
  params.set('number',item.number);
  params.set('entry',safeSource(item.url));
  history.replaceState(history.state,'',location.pathname+'?'+params);
  requestEntry(item,true);
 }
 number.addEventListener('change',()=>choose(entriesForNumber()));
 entry.addEventListener('change',()=>choose(items.find(i=>i.url===entry.value)));
 populate(window.gateDiaryEntries||[]);
 async function refresh() {
  if(document.documentElement.dataset.integrated!=='true'||!window.loadGateDiary)return;
  const data=await window.loadGateDiary();
  populate(data);
  showSourceStatus(selected);
  const item=items.find(i=>i.url===entry.value);
  if(item && selected?.url===item.url && window.gateDiaryStatus==='ready')requestEntry(item,false);
 }
 byId('retry').addEventListener('click',refresh);
 void refresh();
 window.addEventListener('online',refresh);
 window.BergenGateAtmosphere?.mount(document.querySelector('.weather'),{soundButton:byId('sound'),motionButton:byId('weather')});
})();
