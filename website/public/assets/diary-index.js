/* Diary register only. Public filters/row/scroll live in this tab; no notes or article text. */
(()=>{'use strict';
 const canonicalAuthor=value => typeof value==='string' && /^2601[-‐‑–]46$/.test(value) ? '260146' : value;
 const sourceMetadata={"/dagbok/pa-rastgarden/":{"date":"2026-11-23","number":"260294","kind":{"no":"Publisert","en":"Published","zh":"发布日期"}},"/dagbok/alarmen/":{"date":"2026-11-16","number":"250418","kind":{"no":"Publisert","en":"Published","zh":"发布日期"}},"/dagbok/2026-11-12-svar-til-regionen/":{"date":"2026-11-12","number":"260146","kind":{"no":"Datert tekst","en":"Dated text","zh":"文本日期"}},"/dagbok/2026-11-11-o-dog/":{"date":"2026-11-11","number":"260146","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/2026-11-09-vi-krever-svar/":{"date":"2026-11-09","number":"260146","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/2026-11-07-gi-joe/":{"date":"2026-11-07","number":"260146","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/fem-minutter-i-skolegangen/":{"date":"2026-11-04","number":"250418","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/trening/":{"date":"2026-11-01","number":"260146","kind":{"no":"Innsendt","en":"Submitted","zh":"提交日期"}},"/dagbok/nar-dorene-til-kunnskapen-stenges/":{"date":"2026-10-23","number":"260146","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/skoleplassen/":{"date":"2026-10-22","number":"260146","kind":{"no":"Dagbokdato","en":"Diary date","zh":"日记日期"}},"/dagbok/treningsbeltet/":{"date":"2026-10-21","number":"260146","kind":{"no":"Innsendt","en":"Submitted","zh":"提交日期"}},"/dagbok/lar-bak-murene/":{"date":"2026-08-11","number":"260146","kind":{"no":"Kildedato","en":"Source date","zh":"来源日期"}},"/boken/normalitetsprinsippet/":{"date":"2026-11-02","number":"260146","kind":{"no":"Dokumentversjon","en":"Document version","zh":"文档版本"}},"/dagbok/fanger-til-gjenbruk/":{"date":"2026-10-17","number":"260146","kind":{"no":"Dokumentdato","en":"Document date","zh":"文档日期"}}};
 function initReading(){
  if(!/^\/(?:en\/)?dagbok\/[^/]+\/?$/.test(location.pathname)&&!/^\/(?:en\/)?boken\/normalitetsprinsippet\/?$/.test(location.pathname))return;
  const article=document.querySelector('main>.reading,main>.wide,article.page');if(!article||document.querySelector('main .diary-read-tools'))return;
  document.body.dataset.diaryReading='';const en=location.pathname.startsWith('/en/'),zh=new URL(location.href).searchParams.get('lang')==='zh-Hans';
  const tools=document.createElement('nav');tools.className='diary-read-tools';tools.setAttribute('aria-label',zh?'阅读工具':en?'Reading controls':'Lesekontroller');
  const back=document.createElement('a'),index=(en?'/en':'')+'/dagbok/'+(zh?'?lang=zh-Hans':'');back.href=index;back.className='diary-return';back.textContent=zh?'返回日记目录':en?'Back to the diary':'Tilbake til dagboken';
  // These pages use no-referrer. Preserve the exact index URL and filters even there.
  const listKey = 'sfi-diary-index-v1:' + (en ? '/en' : '') + '/dagbok/' + (zh ? ':zh-Hans' : '');
  let visit;
  try { visit = JSON.parse(sessionStorage.getItem(listKey) || 'null'); } catch {}
  let previousList;
  if (visit?.article === location.pathname && typeof visit.list === 'string') {
    try { previousList = new URL(visit.list, location.origin); } catch {}
  }
  if (previousList?.origin === location.origin && previousList.pathname === (en ? '/en' : '') + '/dagbok/') {
    back.href = previousList.href;
    back.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const nav = window.navigation;
      const previous = nav?.entries().find(entry => entry.index === nav.currentEntry.index - 1);
      if (previous?.url === previousList.href) {
        event.preventDefault();
        history.back();
      } else {
        try { sessionStorage.setItem(listKey + ':return', previousList.href); } catch {}
      }
    });
  }
  tools.append(back);
  const key='sfi-diary-text-size',status=document.createElement('p');status.className='diary-read-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');let size=18;try{const saved=Number(localStorage.getItem(key));if(saved>=16&&saved<=26)size=saved}catch{}
  function applySize(){article.style.setProperty('--diary-font',size+'px');article.style.fontSize=size+'px'}
  if(!article.querySelector('.premium-reader'))for(const [label,delta,aria]of[['A−',-1,zh?'缩小文字':en?'Smaller text':'Mindre tekst'],['A+',1,zh?'放大文字':en?'Larger text':'Større tekst']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-label',aria);button.addEventListener('click',()=>{size=Math.max(16,Math.min(26,size+delta));applySize();try{localStorage.setItem(key,String(size))}catch{}status.textContent=zh?'文字大小：'+size:en?'Text size: '+size:'Tekststørrelse: '+size});tools.append(button)}
  tools.append(status);if(!article.querySelector('.premium-reader'))applySize();const title=article.querySelector('h1')||document.querySelector('main>.hero h1'),headingHost=title?.closest('.hero')||article,lead=article.querySelector(':scope>figure:first-child'),route=location.pathname.replace(/^\/en(?=\/)/,'').replace(/\/?$/,'/'),metadata=sourceMetadata[route];
  if(metadata){const authorLink=document.createElement('a');const target=new URL(index,location.origin);target.searchParams.set('author',metadata.number);authorLink.href=target.pathname+target.search;authorLink.className='diary-author-entries';authorLink.textContent=zh?'此编号的所有文章':en?'More from prisoner '+metadata.number:'Flere innlegg fra innsatt '+metadata.number;tools.append(authorLink)}
  if(title&&metadata){const heading=document.createElement('header');heading.className='diary-reader-heading';const date=document.createElement('span');date.className='diary-date-field';const time=document.createElement('time');time.dateTime=metadata.date;time.textContent=metadata.date.split('-').reverse().join('.');const kind=document.createElement('span');kind.className='diary-date-kind';kind.textContent=metadata.kind[zh?'zh':en?'en':'no'];date.append(time,kind);const identity=document.createElement('span');identity.className='diary-author';identity.textContent=(zh?'囚犯 ':en?'Prisoner ':'Innsatt ')+metadata.number+(['250418','260146','260294'].includes(metadata.number)?(zh?' · 卑尔根监狱':en?' · Bergen Prison':' · Bergen fengsel'):'');heading.append(date,identity,title);headingHost.prepend(heading);heading.after(tools);
   if(route==='/boken/normalitetsprinsippet/'||route==='/dagbok/fanger-til-gjenbruk/'){const note=document.createElement('p');note.className='diary-date-provenance';note.textContent=zh?'这是已核实的文档日期，不是发布日期、日记日期或事件日期。':en?'Verified source-document date; publication, diary and event dates are not established.':'Kontrollert dokumentdato; publiserings-, dagbok- og hendelsesdato er ikke fastslått.';heading.append(note)}
  }else if(title)title.after(tools);else article.prepend(tools);
  // Reuse the original title and artwork nodes; no source paragraph is replaced.
  if(lead&&title)tools.after(lead);
 }
 const root=document.querySelector('body[data-diary-index] [data-diary-directory]');if(!root){if(document.readyState==='loading')addEventListener('DOMContentLoaded',initReading,{once:true});else initReading();return;}
 const enPage=location.pathname.startsWith('/en/'),zhPage=new URL(location.href).searchParams.get('lang')==='zh-Hans';
 const heading=root.closest('main').querySelector('h1'),kicker=document.createElement('p');kicker.className='diary-room-kicker';kicker.textContent=zhPage?'声音 · 日记':enPage?'The Voice · Diary':'Stemmen · Dagbok';heading.before(kicker);
 const context=document.createElement('details');context.className='diary-context';const summary=document.createElement('summary');summary.textContent=zhPage?'日期与筛选说明':enPage?'About dates and filters':'Om datoer og filtre';context.append(summary);
 for(const note of root.querySelectorAll('.diary-directory-note,#diary-theme-note'))context.append(note);
 root.querySelector('.diary-entry-list').before(context);

 const documentEntry=root.querySelector('#entry-normalitetsprinsippet');
 if(documentEntry && !documentEntry.querySelector("time")){const metadata=documentEntry.querySelector('.diary-entry-meta'),date=document.createElement('time');date.dateTime='2026-11-02';date.textContent='02.11.2026';metadata.prepend(date);metadata.querySelector('.diary-date-kind').textContent=enPage?'Document version':'Dokumentversjon';const note=documentEntry.querySelector('.diary-source-note');note.textContent+=' '+(enPage?'The matching source document version is dated 02.11.2026; this is not a publication date.':'Dokumentversjonen av samme tekst er datert 02.11.2026; dette er ikke en publiseringsdato.')}
 const pdfEntry=root.querySelector('#entry-fanger-til-gjenbruk');
 if(pdfEntry && !pdfEntry.querySelector("time")){const metadata=pdfEntry.querySelector('.diary-entry-meta'),date=document.createElement('time');date.dateTime='2026-10-17';date.textContent='17.10.2026';metadata.prepend(date);metadata.querySelector('.diary-date-kind').textContent=enPage?'Document date':'Dokumentdato';pdfEntry.querySelector('.diary-source-note').textContent+=' '+(enPage?'The matching PDF reading copy was created on 17.10.2026; this is not a publication or diary date.':'Den samsvarende PDF-lesekopien ble opprettet 17.10.2026; dette er ikke en publiserings- eller dagbokdato.')}
 const entryList=root.querySelector('.diary-entry-list');[...entryList.children].sort((a,b)=>(b.querySelector('time')?.dateTime||'').localeCompare(a.querySelector('time')?.dateTime||'')).forEach(row=>entryList.append(row));
 // New direct order: the date field and verified prisoner identity precede every title.
 for(const row of root.querySelectorAll('[data-diary-entry-row]')){
  const meta=row.querySelector('.diary-entry-meta'),kind=meta.querySelector('.diary-date-kind'),date=meta.querySelector('time'),cell=document.createElement('span');cell.className='diary-date-field';
  if(date)cell.append(date);cell.append(kind);meta.prepend(cell);
 }
 const rows=[...root.querySelectorAll('[data-diary-entry-row]')],controls=root.querySelector('[data-diary-filters]'),author=root.querySelector('[data-diary-author-filter]'),theme=root.querySelector('[data-diary-theme]'),count=root.querySelector('[data-diary-count]'),empty=root.querySelector('[data-diary-empty]');
 if(!controls||!author||!theme)return;
 const zh=new URL(location.href).searchParams.get('lang')==='zh-Hans',en=location.pathname.startsWith('/en/');
 const newest = root.querySelector('a[href*="/hit-men-ikke-lenger/"] .diary-excerpt');
 if(newest && (en || zh)) newest.textContent = zh
  ? '服刑人员 260146 追问监狱作出决定时掌握了哪些信息，以及这些决定如何影响他和他的孩子。'
  : 'Prisoner 260146 looks at what the prisons knew when they made their decisions and how those decisions affected him and his child.';
 const key='sfi-diary-index-v1:'+location.pathname+(zh?':zh-Hans':'');let selected='';
 const normalize=text=>text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
 const corpus=new Map(rows.map(row=>[row,normalize(row.querySelector('.diary-entry-title').textContent+' '+row.querySelector('.diary-excerpt').textContent)]));
 function save() {
  const row = rows.find(entry => entry.id === selected);
  const state = {author: author.value, theme: theme.value.slice(0,100), row: selected,
    y: Math.max(0, Math.round(scrollY)), article: row && new URL(row.href).pathname, list: location.href};
  try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {}
  try { history.replaceState({...history.state, diaryRegister: state}, ''); } catch {}
  return state;
 }
 function apply(){const words=normalize(theme.value).split(' ').filter(Boolean);let visible=0;for(const row of rows){row.hidden=Boolean(author.value&&row.dataset.diaryAuthor!==author.value)||!words.every(word=>corpus.get(row).includes(word));if(!row.hidden)visible++}empty.hidden=visible!==0;count.textContent=zh?`显示 ${visible} / ${rows.length} 篇；未翻译内容保留原文。`:en?`${visible} of ${rows.length} entries`:`${visible} av ${rows.length} tekster`}
 function restore(returned){
  let state = history.state?.diaryRegister;
  if (!state) try { state = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
  if (!state || typeof state !== 'object') return;
  author.value=[...author.options].some(option=>option.value===canonicalAuthor(state.author))?canonicalAuthor(state.author):'';theme.value=typeof state.theme==='string'?state.theme.slice(0,100):'';selected=typeof state.row==='string'&&rows.some(row=>row.id===state.row)?state.row:'';apply();
  for(const row of rows)row.toggleAttribute('data-diary-returned',row.id===selected);
  if(returned&&Number.isFinite(state.y)&&state.y>=0){requestAnimationFrame(()=>requestAnimationFrame(()=>{const row=rows.find(row=>row.id===selected&&!row.hidden);row?.focus({preventScroll:true});window.scrollTo({top:state.y,behavior:'instant'})}))}
 }
 if(zh){
  const labels=root.querySelectorAll('label');labels[0].textContent='作者';labels[1].textContent='主题／标题或摘要中的词语';author.options[0].textContent='所有作者';root.querySelector('[data-diary-reset]').textContent='显示全部';root.querySelector('#diary-theme-note').textContent='在现有标题和摘要中搜索。尚未登记编辑主题标签。';empty.textContent='没有符合筛选条件的文章。请更改词语或选择“显示全部”。';
  const note=document.createElement('p');note.className='diary-filter-note';note.lang='zh-Hans';note.textContent=en?'部分界面和标题已在本地翻译。未翻译的标题、摘要和日期说明保留英语原文。':'部分界面和标题已在本地翻译。未翻译的标题、摘要和日期说明保留挪威语原文。';root.insertBefore(note,controls);
 }
 controls.hidden=false;apply();restore(false);
 // A direct author link from the entrance takes precedence over saved filters.
 const requestedAuthor=canonicalAuthor(new URL(location.href).searchParams.get('author'));
 if(requestedAuthor && !history.state?.diaryRegister && !isExplicitReturn() && [...author.options].some(option=>option.value===requestedAuthor)){
  author.value=requestedAuthor;theme.value='';selected='';apply();save();
 }

 function clearSelection(){selected='';rows.forEach(row=>row.removeAttribute('data-diary-returned'))}
 author.addEventListener('change',()=>{clearSelection();apply();save()});theme.addEventListener('input',()=>{clearSelection();apply();save()});
 root.querySelector('[data-diary-reset]').addEventListener('click',()=>{author.value='';theme.value='';selected='';rows.forEach(row=>row.removeAttribute('data-diary-returned'));apply();save()});
 root.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link)return;const row=link.closest('[data-diary-entry-row]')||rows.find(row=>new URL(row.href).pathname===new URL(link.href).pathname);if(!row)return;selected=row.id;save()});
 function isExplicitReturn() {
  try { return sessionStorage.getItem(key + ':return') === location.href; } catch { return false; }
 }
 addEventListener('pagehide', save);
 addEventListener('pageshow', event => {
  const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const requested = isExplicitReturn();
  if (requested) try { sessionStorage.removeItem(key + ':return'); } catch {}
  restore(event.persisted || back || requested);
 });
})();
