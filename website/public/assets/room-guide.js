/* Public, local-only Roomguide pilot. Searches the site’s public index locally. No model calls or user input transmitted. */
(()=>{
"use strict";
const ROUTES={"/juridisk-motvekt/":"legal","/boken/":"reader","/advokatvalg/":"legal","/innsyn/":"legal","/presse/":"press","/rettsspeil/":"legal","/originalverk/":"art","/kunstfellesskap/":"art","/den-trojanske-hesten/":"reader","/kunstsamfunnet/":"art","/kapittel-9/":"reader","/nytt/":"reader","/kunstner/":"art","/maite/":"legal","/dagbok/":"reader","/innsyn-i-makt/":"legal","/klagehjelp/":"legal","/butikk/":"art","/collaborate/":"community","/fengslene-vest-for-loven/":"reader","/musikk/":"art","/kapittel-11/":"reader","/samtaleregler/":"community","/kapittel-10/":"reader","/inmaite/":"legal","/analyse/":"legal","/stemmer/":"reader","/kapitler/":"reader","/fight-for-whats-right/":"legal","/forebygging-og-forum/":"community","/galleri-3d/":"art","/bidrag/":"community","/verksted/":"community","/boken/normalitetsprinsippet/":"reader","/en/juridisk-motvekt/":"legal","/en/boken/":"reader","/en/innsyn/":"legal","/en/artist/":"art","/en/presse/":"press","/en/rettsspeil/":"legal","/en/discussion-rules/":"community","/en/den-trojanske-hesten/":"reader","/en/creative-community/":"art","/en/kapittel-9/":"reader","/en/art-community/":"art","/en/nytt/":"reader","/en/maite/":"legal","/en/counsel-choice/":"legal","/en/dagbok/":"reader","/en/innsyn-i-makt/":"legal","/en/klagehjelp/":"legal","/en/shop/":"art","/en/collaborate/":"community","/en/fengslene-vest-for-loven/":"reader","/en/kapittel-11/":"reader","/en/kapittel-10/":"reader","/en/inmaite/":"legal","/en/original-art/":"art","/en/analysis/":"legal","/en/music/":"art","/en/stemmer/":"reader","/en/kapitler/":"reader","/en/fight-for-whats-right/":"legal","/en/forebygging-og-forum/":"community","/en/galleri-3d/":"art","/en/bidrag/":"community","/en/verksted/":"community","/en/boken/normalitetsprinsippet/":"reader","/en/creative-community/art/book-page-348/":"art","/en/creative-community/art/book-page-352/":"art","/en/creative-community/art/book-page-184/":"art","/en/creative-community/art/book-page-224/":"art","/en/creative-community/art/gjenbruk/":"art","/en/creative-community/art/book-page-344/":"art","/en/creative-community/art/book-page-34/":"art","/en/creative-community/art/book-page-14/":"art","/en/creative-community/art/kampsport-diary/":"art","/en/creative-community/art/fri-presse/":"art","/en/creative-community/art/lar-bak-murene/":"art","/en/creative-community/art/fem-minutter-i-skolegangen/":"art","/en/creative-community/art/book-page-358/":"art","/en/creative-community/art/book-page-42/":"art","/en/creative-community/art/skoleplassen-diary/":"art","/en/creative-community/art/book-page-340/":"art","/en/creative-community/art/book-page-122/":"art","/en/creative-community/art/book-page-256/":"art","/en/creative-community/art/book-page-18/":"art","/en/creative-community/art/book-page-218/":"art","/en/creative-community/art/book-page-384/":"art","/en/creative-community/art/book-page-38/":"art","/en/creative-community/art/book-page-22/":"art","/en/creative-community/art/book-page-12/":"art","/en/creative-community/art/book-page-336/":"art","/en/creative-community/art/book-page-324/":"art","/en/creative-community/art/book-page-366/":"art","/en/art-community/art/book-page-348/":"art","/en/art-community/art/book-page-352/":"art","/en/art-community/art/book-page-184/":"art","/en/art-community/art/book-page-224/":"art","/en/art-community/art/gjenbruk/":"art","/en/art-community/art/book-page-344/":"art","/en/art-community/art/book-page-34/":"art","/en/art-community/art/book-page-14/":"art","/en/art-community/art/kampsport-diary/":"art","/en/art-community/art/fri-presse/":"art","/en/art-community/art/lar-bak-murene/":"art","/en/art-community/art/fem-minutter-i-skolegangen/":"art","/en/art-community/art/book-page-358/":"art","/en/art-community/art/book-page-42/":"art","/en/art-community/art/skoleplassen-diary/":"art","/en/art-community/art/book-page-340/":"art","/en/art-community/art/book-page-122/":"art","/en/art-community/art/book-page-256/":"art","/en/art-community/art/book-page-18/":"art","/en/art-community/art/book-page-218/":"art","/en/art-community/art/book-page-384/":"art","/en/art-community/art/book-page-38/":"art","/en/art-community/art/book-page-22/":"art","/en/art-community/art/book-page-12/":"art","/en/art-community/art/book-page-336/":"art","/en/art-community/art/book-page-324/":"art","/en/art-community/art/book-page-366/":"art","/en/dagbok/2026-11-09-vi-krever-svar/":"reader","/en/dagbok/2026-11-07-gi-joe/":"reader","/en/dagbok/treningsbeltet/":"reader","/en/dagbok/fanger-til-gjenbruk/":"reader","/en/dagbok/skoleplassen/":"reader","/en/dagbok/lar-bak-murene/":"reader","/en/dagbok/fem-minutter-i-skolegangen/":"reader","/en/dagbok/nar-dorene-til-kunnskapen-stenges/":"reader","/en/dagbok/alarmen/":"reader","/en/dagbok/2026-11-12-svar-til-regionen/":"reader","/en/dagbok/2026-11-11-o-dog/":"reader","/en/dagbok/trening/":"reader","/en/dagbok/musikkrommet/":"reader","/en/verksted/community/":"community","/kunstfellesskap/verk/book-page-348/":"art","/kunstfellesskap/verk/book-page-352/":"art","/kunstfellesskap/verk/book-page-184/":"art","/kunstfellesskap/verk/book-page-224/":"art","/kunstfellesskap/verk/gjenbruk/":"art","/kunstfellesskap/verk/book-page-344/":"art","/kunstfellesskap/verk/book-page-34/":"art","/kunstfellesskap/verk/book-page-14/":"art","/kunstfellesskap/verk/kampsport-diary/":"art","/kunstfellesskap/verk/fri-presse/":"art","/kunstfellesskap/verk/lar-bak-murene/":"art","/kunstfellesskap/verk/fem-minutter-i-skolegangen/":"art","/kunstfellesskap/verk/book-page-358/":"art","/kunstfellesskap/verk/book-page-42/":"art","/kunstfellesskap/verk/skoleplassen-diary/":"art","/kunstfellesskap/verk/book-page-340/":"art","/kunstfellesskap/verk/book-page-122/":"art","/kunstfellesskap/verk/book-page-256/":"art","/kunstfellesskap/verk/book-page-18/":"art","/kunstfellesskap/verk/book-page-218/":"art","/kunstfellesskap/verk/book-page-384/":"art","/kunstfellesskap/verk/book-page-38/":"art","/kunstfellesskap/verk/book-page-22/":"art","/kunstfellesskap/verk/book-page-12/":"art","/kunstfellesskap/verk/book-page-336/":"art","/kunstfellesskap/verk/book-page-324/":"art","/kunstfellesskap/verk/book-page-366/":"art","/kunstsamfunnet/verk/book-page-348/":"art","/kunstsamfunnet/verk/book-page-352/":"art","/kunstsamfunnet/verk/book-page-184/":"art","/kunstsamfunnet/verk/book-page-224/":"art","/kunstsamfunnet/verk/gjenbruk/":"art","/kunstsamfunnet/verk/book-page-344/":"art","/kunstsamfunnet/verk/book-page-34/":"art","/kunstsamfunnet/verk/book-page-14/":"art","/kunstsamfunnet/verk/kampsport-diary/":"art","/kunstsamfunnet/verk/fri-presse/":"art","/kunstsamfunnet/verk/lar-bak-murene/":"art","/kunstsamfunnet/verk/fem-minutter-i-skolegangen/":"art","/kunstsamfunnet/verk/book-page-358/":"art","/kunstsamfunnet/verk/book-page-42/":"art","/kunstsamfunnet/verk/skoleplassen-diary/":"art","/kunstsamfunnet/verk/book-page-340/":"art","/kunstsamfunnet/verk/book-page-122/":"art","/kunstsamfunnet/verk/book-page-256/":"art","/kunstsamfunnet/verk/book-page-18/":"art","/kunstsamfunnet/verk/book-page-218/":"art","/kunstsamfunnet/verk/book-page-384/":"art","/kunstsamfunnet/verk/book-page-38/":"art","/kunstsamfunnet/verk/book-page-22/":"art","/kunstsamfunnet/verk/book-page-12/":"art","/kunstsamfunnet/verk/book-page-336/":"art","/kunstsamfunnet/verk/book-page-324/":"art","/kunstsamfunnet/verk/book-page-366/":"art","/dagbok/2026-11-09-vi-krever-svar/":"reader","/dagbok/2026-11-07-gi-joe/":"reader","/dagbok/treningsbeltet/":"reader","/dagbok/fanger-til-gjenbruk/":"reader","/dagbok/skoleplassen/":"reader","/dagbok/lar-bak-murene/":"reader","/dagbok/fem-minutter-i-skolegangen/":"reader","/dagbok/nar-dorene-til-kunnskapen-stenges/":"reader","/dagbok/alarmen/":"reader","/dagbok/2026-11-12-svar-til-regionen/":"reader","/dagbok/2026-11-11-o-dog/":"reader","/dagbok/trening/":"reader","/dagbok/musikkrommet/":"reader","/verksted/fellesskap/":"community","/dagbok/pa-rastgarden/":"reader","/en/dagbok/pa-rastgarden/":"reader","/litteratur/":"reader","/en/literature/":"reader"};
const COPY={
 no:{open:'Spør Romguiden',title:'Romguiden',roles:{reader:'Lesefølget',press:'Kildeguiden',legal:'Arbeidshjelperen',art:'Kunstverten',community:'Fellesskapsguiden'},off:'KI-svar er ikke aktivert',intro:'Finn offentlige sider med lokalt søk. Dette er ikke en samtale med KI.',privacy:'Spørsmål og utkast behandles i denne fanen. Velg «Bevar i denne fanen» for å ta med teksten til neste rom. Unngå sensitive opplysninger og saksdokumenter.',unavailable:'Faneøktlagring er utilgjengelig. Teksten bevares bare mens denne siden er åpen.',question:'Hva vil du finne?',find:'Finn offentlige kilder',draft:'Ditt utkast · sendes ikke',scope:'Søk i',story:'Stemmen',art:'Fra innsiden',both:'Begge retninger',close:'Lukk',clear:'Slett spørsmål og utkast',confirm:'Slette spørsmål og utkast i denne fanen?',sources:'Offentlige kilder',excerpt:'Kildeutdrag',suggestion:'Verktøyforslag · ikke et KI-svar',hint:'Bruk korte stikkord for å finne en side. Åpne kilden og kontroller sammenhengen. Utkastet er ditt eget; ingen tekst genereres eller sendes her.',empty:'Ingen treff i dette utvalget. Prøv færre stikkord eller bytt retning på hovedsiden.',loading:'Henter den offentlige søkeindeksen …',missing:'Søkeindeksen kunne ikke lastes. Velg «Finn offentlige kilder» for å prøve igjen.',askHere:'Spør om dette',thisSource:'Kilden på denne siden',original:'Originalspråk',count:'Treff',cleared:'Spørsmål og utkast er slettet.'},
 en:{open:'Ask the Room Guide',title:'Room Guide',roles:{reader:'Reading companion',press:'Source guide',legal:'Work assistant',art:'Art host',community:'Community guide'},off:'AI answers are not enabled',intro:'Find public pages with local search. This is not an AI conversation.',privacy:'Questions and drafts are handled within this tab. Choose “Keep in this tab” to take them to the next room. Avoid sensitive information and case documents.',unavailable:'Tab session storage is unavailable. Text is preserved only while this page remains open.',question:'What would you like to find?',find:'Find public sources',draft:'Your draft · not sent',scope:'Search in',story:'The Voice',art:'From Inside',both:'Both directions',close:'Close',clear:'Delete question and draft',confirm:'Delete the question and draft in this tab?',sources:'Public sources',excerpt:'Source excerpt',suggestion:'Tool suggestion · not an AI answer',hint:'Use short keywords to find a page. Open the source and check its context. The draft is yours; no text is generated or sent here.',empty:'No matches in this selection. Try fewer keywords or change direction on the homepage.',loading:'Loading the public search index …',missing:'The search index could not be loaded. Select “Find public sources” to try again.',askHere:'Ask about this',thisSource:'Source on this page',original:'Original language',count:'Matches',cleared:'Question and draft deleted.'},
 zh:{open:'询问房间向导',title:'房间向导',roles:{reader:'阅读伙伴',press:'来源向导',legal:'工作助手',art:'艺术主人',community:'社区向导'},off:'尚未启用人工智能回答',intro:'通过本地搜索查找公开页面。这不是人工智能对话。',privacy:'问题和草稿在此标签页中处理。选择“保留在此标签页”可在切换房间后继续查看。请勿输入敏感信息或案件文件。',unavailable:'标签页会话存储不可用。文字仅在此页面保持打开时保留。',question:'您想查找什么？',find:'查找公开来源',draft:'您的草稿 · 不会发送',scope:'搜索范围',story:'声音',art:'来自内部',both:'两个方向',close:'关闭',clear:'删除问题和草稿',confirm:'删除此标签页中的问题和草稿？',sources:'公开来源',excerpt:'来源摘录',suggestion:'工具建议 · 非人工智能回答',hint:'使用简短关键词查找页面。打开来源并核实上下文。草稿由您撰写；这里不会生成或发送文字。',empty:'此范围内没有匹配结果。请减少关键词或在主页更换方向。',loading:'正在加载公开搜索索引……',missing:'无法加载搜索索引。请选择“查找公开来源”重试。',askHere:'询问此内容',thisSource:'本页来源',original:'原文语言',count:'匹配结果',cleared:'问题和草稿已删除。'}
};
const MEMORY={
 no:{save:'Bevar i denne fanen',view:'Vis lagret tekst',empty:'Ingen tekst lagret i denne fanen.',saved:'Teksten er lagret i denne fanen.'},
 en:{save:'Keep in this tab',view:'View saved text',empty:'No text is saved in this tab.',saved:'Your text is saved in this tab.'},
 zh:{save:'保留在此标签页',view:'查看已保存的文字',empty:'此标签页中没有保存的文字。',saved:'文字已保存在此标签页中。'}
};
const ART_HOST={
 no:{workText:'Ord i den publiserte illustrasjonen',interpretation:'Én mulig tolkning',reading:'Større tekst i panelet',contact:'Forbered kontakt om verket'},
 en:{workText:'Words in the published illustration',interpretation:'One possible reading',reading:'Larger text in this panel',contact:'Prepare a message about this work'},
 zh:{workText:'已发布插图中的原文',interpretation:'一种可能的解读',reading:'放大此面板的文字',contact:'准备关于此作品的联系草稿'}
};
const KEY='sfi-roomguide-tab-v1';
let state=null;
let indexRequest=null;
function loadIndex(){
 if(!indexRequest){
  indexRequest=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='/site-search-data.js';
   script.onload=()=>{
    script.remove();
    if(Array.isArray(window.StemmenSearch))resolve();
    else reject(new Error('Invalid public search index'));
   };
   script.onerror=()=>{script.remove();reject(new Error('Public search index unavailable'));};
   document.head.append(script);
  }).finally(()=>{indexRequest=null;});
 }
 return indexRequest;
}
const norm=v=>v.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const path=()=>location.pathname.replace(/index\.html$/,'');
function safeRecord(r){
 if(!r||typeof r.path!=='string'||!Object.prototype.hasOwnProperty.call(ROUTES,r.path)||typeof r.title!=='string'||typeof r.body!=='string')return false;
 if(!['no','en','zh-Hans'].includes(r.lang))return false;
 const role=ROUTES[r.path];
 const inArtWorld=['art','community'].includes(role)||['/litteratur/','/en/literature/'].includes(r.path);
 const expected=inArtWorld?'art':'story';
 // Rules pages are shared public context, but never admit private/account routes.
 const sharedRules=r.direction==='shared'&&['/samtaleregler/','/en/discussion-rules/'].includes(r.path);
 if(r.direction!==expected&&!sharedRules)return false;
 const u=new URL(r.path,location.origin);
 return u.origin===location.origin&&u.pathname===r.path&&!u.search&&!u.hash;
}
function init(){
 if(state)return true;
 const direction=document.body?.dataset.siteDirection;
 const role=ROUTES[path()];
 if(!['story','art'].includes(direction)||!role||typeof HTMLDialogElement==='undefined')return false;
 const language=new URLSearchParams(location.search).get('lang')==='zh-Hans'?'zh':location.pathname.startsWith('/en/')?'en':'no';
 const c=COPY[language],m=MEMORY[language];
 const languageNames=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([language==='no'?'nb':language],{type:'language'}):null;
 const root=document.createElement('div');root.className='sfi-rg';root.dataset.direction=direction;root.lang=language==='zh'?'zh-Hans':language==='no'?'nb':'en';
 const el=(tag,cls,txt,parent=root)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;parent.append(n);return n;};
 const button=(txt,parent,cls='sfi-rg__button')=>{const n=el('button',cls,txt,parent);n.type='button';return n;};
 const launch=button('',root,'sfi-rg__launch');launch.setAttribute('aria-label',c.open);launch.title=c.open;
 const launchIcon=el('span','sfi-rg__launch-icon','?',launch);launchIcon.setAttribute('aria-hidden','true');
 el('span','sfi-rg__launch-text',c.open,launch);launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-expanded','false');
 const dialog=el('dialog','sfi-rg__dialog');dialog.setAttribute('aria-labelledby','sfi-rg-title');launch.setAttribute('aria-controls','sfi-rg-dialog');dialog.id='sfi-rg-dialog';
 const header=el('header','sfi-rg__header',null,dialog);
 const heading=el('h2','sfi-rg__title',c.title+' · '+c.roles[role],header);heading.id='sfi-rg-title';
 const close=button(c.close,header);
 el('p','sfi-rg__status',c.off,dialog);el('p','',c.intro,dialog);
 if(role==='art'){
  const art=ART_HOST[language];
  const reading=button(art.reading,dialog);reading.setAttribute('aria-pressed','false');
  reading.addEventListener('click',()=>reading.setAttribute('aria-pressed',String(dialog.classList.toggle('sfi-rg__large-text'))));
  const work=document.querySelector('main[data-selected-art]');
  if(work?.dataset.selectedArt==='lar-bak-murene'){
   const editorial=el('section','sfi-rg__art-reading',null,dialog);
   el('h3','',art.workText,editorial);
   const quote=el('blockquote','','Hvem kontrollerer kontrollen?',editorial);quote.lang='nb';
   const artwork=el('a','sfi-rg__source-link',work.querySelector('h1').textContent.trim(),editorial);artwork.href=path()+(language==='zh'?'?lang=zh-Hans':'')+'#main';
   el('h3','',art.interpretation,editorial);
   const interpretation={no:'Flere av figurene øverst dekker til øynene, ørene eller munnen. Det kan leses som et spørsmål om hvem som ser eller forteller om følgene for menneskene under.',en:'Several figures above cover their eyes, ears or mouths. This may be read as a question about who sees or speaks about the consequences for the people below.',zh:'上方一些人物遮住了眼睛、耳朵或嘴。这样的构图可以被解读为一个问题：谁看见了下方人群承受的后果，谁又愿意说出来？'};
   el('p','',interpretation[language],editorial);
  }
  if(work){
   const contact=el('a','sfi-rg__source-link sfi-rg__art-contact',art.contact,dialog);
   const target=new URL(location.pathname.startsWith('/en/')?'/en/collaborate/':'/collaborate/',location.origin);
   target.searchParams.set('artwork',path());
   if(language==='zh')target.searchParams.set('lang','zh-Hans');
   contact.href=target.pathname+target.search+'#contact';
  }
 }
 const privacy=el('p','sfi-rg__notice',c.privacy,dialog);privacy.id='sfi-rg-privacy';
 const storageNotice=el('p','sfi-rg__notice','',dialog);storageNotice.hidden=true;
 const form=el('form','sfi-rg__form',null,dialog);
 const label=(text,id)=>{const n=el('label','sfi-rg__label',text,form);n.htmlFor=id;};
 label(c.question,'sfi-rg-question');const question=el('textarea','sfi-rg__input',null,form);question.id='sfi-rg-question';question.rows=2;question.maxLength=2000;question.setAttribute('aria-describedby',privacy.id);
 label(c.scope,'sfi-rg-scope');const scope=el('select','sfi-rg__input',null,form);scope.id='sfi-rg-scope';
 for(const v of [direction]){const opt=el('option','',c[v],scope);opt.value=v;}scope.value=direction;
 const home=el('a','sfi-rg__home',window.SFIDirection?.homeLabel()||c.close,form);home.href=window.SFIDirection?.home()||(location.pathname.startsWith('/en/')?'/en/#top':'/#top');home.dataset.changeDirection='home';
 const find=button(c.find,form);find.type='submit';
 label(c.draft,'sfi-rg-draft');const draft=el('textarea','sfi-rg__input',null,form);draft.id='sfi-rg-draft';draft.rows=4;draft.maxLength=20000;
 const save=button(m.save,dialog);save.id='sfi-rg-save';
 const memory=el('details','sfi-rg__notice',null,dialog);memory.id='sfi-rg-memory';
 el('summary','',m.view,memory);
 const memoryQuestion=el('p','',null,memory);
 const memoryDraft=el('p','',null,memory);
 const clear=button(c.clear,dialog);clear.id='sfi-rg-clear';
 const storageStatus=el('p','sfi-rg__notice',null,dialog);storageStatus.setAttribute('role','status');
 const message=el('p','sfi-rg__notice','',dialog);message.setAttribute('role','status');message.setAttribute('aria-live','polite');
 const currentSource=el('p','sfi-rg__notice','',dialog);
 currentSource.hidden=true;
 el('h3','',c.suggestion,dialog);el('p','',c.hint,dialog);
 el('h3','',c.sources,dialog);const results=el('div','sfi-rg__results',null,dialog);
 document.body.append(root);
 const pageHeading=document.querySelector('main h1, [role="main"] h1');
 let contextRoot=null;
 let contextButton=null;
 let opener=launch;
 let searchVersion=0;
 if(pageHeading){
  contextRoot=document.createElement('div');
  contextRoot.className='sfi-rg';
  contextRoot.dataset.direction=direction;
  contextRoot.lang=root.lang;
  contextButton=button(c.askHere,contextRoot);
  contextButton.setAttribute('aria-haspopup','dialog');
  contextButton.setAttribute('aria-controls',dialog.id);
  contextButton.setAttribute('aria-expanded','false');
  pageHeading.after(contextRoot);
 }
 let saved=null;
 function noStorage(){save.disabled=true;storageNotice.textContent=c.unavailable;storageNotice.hidden=false;}
 function renderMemory(){
  memoryQuestion.textContent=saved?.question ? c.question+' '+saved.question : '';
  memoryDraft.textContent=saved?.draft ? c.draft+': '+saved.draft : '';
  if(!saved?.question&&!saved?.draft)memoryQuestion.textContent=m.empty;
 }
 try{
  const stored=JSON.parse(sessionStorage.getItem(KEY)||'null');
  // User-requested storage replaces any legacy automatically saved draft.
  if(stored?.explicit===true){
   saved={question:typeof stored.question==='string'?stored.question.slice(0,2000):'',draft:typeof stored.draft==='string'?stored.draft.slice(0,20000):''};
   question.value=saved.question;draft.value=saved.draft;
  }else if(stored!==null){
   question.value=typeof stored.question==='string'?stored.question.slice(0,2000):'';
   draft.value=typeof stored.draft==='string'?stored.draft.slice(0,20000):'';
   sessionStorage.removeItem(KEY);
  }
 }catch{noStorage();}
 renderMemory();
 save.addEventListener('click',()=>{
  const snapshot={question:question.value,draft:draft.value};
  try{
   sessionStorage.setItem(KEY,JSON.stringify({...snapshot,explicit:true}));
   saved=snapshot;renderMemory();storageStatus.textContent=m.saved;
  }catch{noStorage();}
 });
 async function search(){
  const version=++searchVersion;
  results.replaceChildren();
  if(!Array.isArray(window.StemmenSearch)){
   message.textContent=c.loading;
   try{await loadIndex();}
   catch{if(version===searchVersion&&dialog.open)message.textContent=c.missing;return;}
   if(version!==searchVersion||!dialog.open||!root.isConnected)return;
  }
  scope.value=direction;
  const rows=window.StemmenSearch.filter(safeRecord).filter(r=>(r.direction===direction||!['story','art'].includes(r.direction))&&(!window.SFIDirection||window.SFIDirection.allows(r.path)));
  // Chinese may use a marked original when this public catalog has no Chinese translation.
  let pool=rows.filter(r=>r.lang===(language==='zh'?'zh-Hans':language));
  const fallback=language==='zh'&&!pool.length;if(fallback)pool=rows.filter(r=>r.lang==='no');
  const terms=norm(question.value.trim()).split(/\s+/).filter(Boolean).slice(0,8);
  let matches;
  try{if(typeof window.SFIContentSearch?.query==='function'){
   const found=window.SFIContentSearch.query(pool,{query:question.value,lang:fallback?'no':language==='zh'?'zh-Hans':language,scope:scope.value});
   // Use original validated catalog records, never result bodies or URLs supplied by another tool.
   matches=(found?.results||[]).map(r=>pool.find(p=>p.path===r.path&&p.lang===r.lang)).filter(Boolean);
  }}catch{/* Fall back to the same local public index. */}
  if(!Array.isArray(matches))matches=pool.filter(r=>terms.every(t=>norm(r.title+' '+r.body).includes(t))).sort((a,b)=>terms.reduce((n,t)=>n+Number(norm(b.title).includes(t))-Number(norm(a.title).includes(t)),0));
  matches=[...new Map(matches.map(r=>[r.path,r])).values()];
  if(!terms.length){
   const priority=r=>r.path===path()?0:ROUTES[r.path]===role?1:2;
   matches.sort((a,b)=>priority(a)-priority(b));
  }
  message.textContent=matches.length?c.count+': '+matches.length:c.empty;
  for(const r of matches.slice(0,6)){
   if(window.SFIDirection&&!window.SFIDirection.allows(r.path))continue;
   const item=el('article','sfi-rg__source',null,results);
   const a=el('a','sfi-rg__source-link',r.title,item);
   const u=new URL(r.path,location.origin);if(language==='zh')u.searchParams.set('lang','zh-Hans');a.href=u.pathname+u.search;
   const sourceLanguage=r.originalLanguage==='sv'?'sv':fallback?r.lang:null;
   let languageLabel='';
   if(sourceLanguage){
    languageLabel=' · '+c.original+': '+(languageNames?.of(sourceLanguage)||sourceLanguage);
   }
   el('p','sfi-rg__meta',c.excerpt+languageLabel,item);
   const first=terms.length?Math.max(0,norm(r.body).indexOf(terms[0])-45):0;
   el('p','sfi-rg__excerpt',(first?'… ':'')+r.body.slice(first,first+220)+(r.body.length>first+220?' …':''),item);
  }
 }
 function openGuide(trigger){
  opener=trigger;
  currentSource.replaceChildren();
  currentSource.hidden=trigger!==contextButton;
  if(!currentSource.hidden){
   el('span','',c.thisSource+' · ',currentSource);
   const source=el('a','sfi-rg__source-link',pageHeading.innerText.trim(),currentSource);
   const publicUrl=new URL(path(),location.origin);
   if(language==='zh')publicUrl.searchParams.set('lang','zh-Hans');
   source.href=publicUrl.pathname+publicUrl.search;
  }
  dialog.showModal();
  trigger.setAttribute('aria-expanded','true');
  search();
 }
 launch.addEventListener('click',()=>openGuide(launch));
 contextButton?.addEventListener('click',()=>openGuide(contextButton));
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{++searchVersion;opener.setAttribute('aria-expanded','false');if(opener.isConnected)opener.focus({preventScroll:true});});
 form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();search();});
 scope.addEventListener('change',search);
 clear.addEventListener('click',()=>{
  if(!window.confirm(c.confirm))return;
  try{sessionStorage.removeItem(KEY);}catch{noStorage();return;}
  question.value='';draft.value='';scope.value=direction;saved=null;
  renderMemory();search();storageStatus.textContent=c.cleared;question.focus();
 });
 state={root,dialog,contextRoot};return true;
}
function destroy(){if(!state)return;if(state.dialog.open)state.dialog.close();state.root.remove();state.contextRoot?.remove();state=null;}
window.SFIRoomGuide={init,destroy};
// Explicit integration only: loading these assets does not inject controls on any page.
})();
