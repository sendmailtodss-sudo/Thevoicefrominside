/* Public literature index: filtering and position stay in this tab. No network calls. */
(()=>{'use strict';
const form=document.querySelector('[data-lit-filters]');if(!form)return;
const key='sfi-literature-index-v1',base=document.body.dataset.litLanguage==='en'?'en':'no';
const zh=new URL(location.href).searchParams.get('lang')==='zh-Hans';
const language=zh?'zh':base;let restore=null;
try{restore=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
const items=[...document.querySelectorAll('[data-lit-item]')];
const kinds = new Set(Array.from(form.querySelectorAll('input[name=kind]:enabled'), input => input.value));
const writers = new Set(Array.from(form.elements.writer.querySelectorAll('option:enabled'), option => option.value));
const count=document.querySelector('[data-lit-count]'),empty=document.querySelector('[data-lit-empty]');
if (zh) {
  for (const link of document.querySelectorAll('a[data-read-link], a[data-lit-destination]')) {
    const target = new URL(link.href);
    target.searchParams.set('lang', 'zh-Hans');
    link.href = target;
  }
}
if(zh){document.documentElement.lang='zh-Hans';document.querySelectorAll('[data-lit-zh]').forEach(e=>{e.textContent=e.dataset.litZh});document.querySelectorAll('[data-zh-original]').forEach(e=>{e.hidden=false})}
function apply(){const kind=form.elements.kind.value,writer=form.elements.writer.value;let n=0;for(const item of items){item.hidden=!((kind==='all'||item.dataset.kind===kind)&&(writer==='all'||item.dataset.writer===writer));if(!item.hidden)n++}count.textContent=language==='zh'?`${n} 篇文本`:`${n} ${language==='en'?'texts':'tekster'}`;empty.hidden=n>0}
function persist(focusId){try{sessionStorage.setItem(key,JSON.stringify({kind:form.elements.kind.value,writer:form.elements.writer.value,scroll:Math.max(0,scrollY),focusId:focusId||null}))}catch{}}
if (restore && typeof restore === 'object') {
  if (kinds.has(restore.kind)) form.elements.kind.value = restore.kind;
  if (writers.has(restore.writer)) form.elements.writer.value = restore.writer;
}
form.addEventListener('change',()=>{apply();persist()});form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('reset',e=>{e.preventDefault();form.elements.kind.value='all';form.elements.writer.value='all';apply();persist()});
for(const a of document.querySelectorAll('[data-read-link]'))a.addEventListener('click',()=>persist(a.closest('[data-lit-item]').id));
function restorePosition(){if(!restore||!Number.isFinite(restore.scroll))return;const nav=performance.getEntriesByType('navigation')[0];if(nav?.type==='back_forward'){requestAnimationFrame(()=>{if(typeof restore.focusId==='string'){const row=document.getElementById(restore.focusId);if(row&&!row.hidden)row.querySelector('a')?.focus({preventScroll:true})}scrollTo(0,Math.max(0,restore.scroll))})}}
apply();restorePosition();
addEventListener('pagehide',()=>persist(document.activeElement?.closest('[data-lit-item]')?.id));
addEventListener('pageshow',e=>{if(e.persisted){apply();restorePosition()}});

/* Transfer a reading anchor only after an explicit language choice in this index. */
const main=document.querySelector('.lit-main'),header=document.querySelector('[data-site-navigation]');
if(!main||!header)return;
const KEY='sfi-literature-language-transfer-v1',paths=['/litteratur/','/en/literature/'];
if(!paths.includes(location.pathname))return;
let reading=null,transfer=null,interacted=false;
const locale=()=>new URL(location.href).searchParams.get('lang')==='zh-Hans'?'zh-Hans':location.pathname.startsWith('/en/')?'en':'no';
function isLanguageControl(element) {
 return header.contains(element) || !!element?.closest('.lit-languages');
}
function snapshot(active = document.activeElement?.closest('[data-lit-item]')) {
 const rows = items.filter(row => !row.hidden);
 const top = Math.max(0, header.getBoundingClientRect().bottom);
 const row = active && !active.hidden ? active : rows.find(item => {
  const rect = item.getBoundingClientRect();
  return rect.bottom > top && rect.top < innerHeight;
 }) || rows[0];
 if (!row) return null;
 const rect = row.getBoundingClientRect();
 const inView = rect.bottom > top && rect.top < innerHeight;
 const offset = inView ? rect.top : reading?.rowId === row.id ? reading.offset : top + 16;
 return {kind:form.elements.kind.value,writer:form.elements.writer.value,rowId:row.id,offset,focusRow:!!active};
}
function remember() {
 if (!isLanguageControl(document.activeElement)) reading = snapshot();
}
main.addEventListener('focusout', event => {
 const row = event.target.closest('[data-lit-item]');
 if (row && !row.hidden) reading = snapshot(row);
});
header.addEventListener('pointerdown',remember,{capture:true});
addEventListener('keydown',event=>{if(event.key==='Tab')remember()},true);
addEventListener('scroll',remember,{passive:true});
main.addEventListener('focusin',remember);main.addEventListener('change',()=>queueMicrotask(remember));
function saveTransfer(target) {
 if (!['no','en','zh-Hans'].includes(target)) return;
 const anchor = isLanguageControl(document.activeElement) ? reading : snapshot();
 if (!anchor) return;
 try{sessionStorage.setItem(KEY,JSON.stringify({...anchor,target,from:location.pathname,at:Date.now()}))}catch{/* Without tab storage, language navigation remains usable and starts normally. */}
}
addEventListener('sfi-before-language-change', event => saveTransfer(event.detail?.locale));
document.addEventListener('click', event => {
 const link = event.target.closest('[data-language-link]');
 if (!link || !isLanguageControl(link) || event.defaultPrevented || event.button !== 0
  || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
 const target = new URL(link.href, location.href);
 if (target.origin !== location.origin || !paths.includes(target.pathname)) return;
 if (target.searchParams.get('lang') === 'zh-Hans') saveTransfer('zh-Hans');
 else saveTransfer(target.pathname.startsWith('/en/') ? 'en' : 'no');
});
try{transfer=JSON.parse(sessionStorage.getItem(KEY)||'null');sessionStorage.removeItem(KEY)}catch{}
const transferRow = transfer && items.find(item => item.id && item.id === transfer.rowId);
const valid = transferRow && paths.includes(transfer.from) && transfer.target === locale()
  && Number.isFinite(transfer.at) && Date.now() - transfer.at >= 0 && Date.now() - transfer.at < 120000
  && kinds.has(transfer.kind) && writers.has(transfer.writer)
  && Number.isFinite(transfer.offset) && Math.abs(transfer.offset) < 100000
  && typeof transfer.focusRow === 'boolean';
const guard=()=>{interacted=true};for(const type of ['pointerdown','keydown','wheel','touchstart'])addEventListener(type,guard,{once:true,capture:true,passive:true});
if(valid){
 // Only this explicit transfer restores; a fresh visit has no pending language anchor.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(interacted)return;
  form.elements.kind.value=transfer.kind;
  form.elements.writer.value=transfer.writer;
  form.dispatchEvent(new Event('change',{bubbles:true}));
  if (transferRow.hidden) return;
  const bounds = transferRow.getBoundingClientRect();
  const offset=Math.min(innerHeight-44,Math.max(-bounds.height+44,transfer.offset));
  scrollBy(0,bounds.top-offset);
  if(transfer.focusRow&&!interacted)transferRow.querySelector('[data-read-link]')?.focus({preventScroll:true});
  reading=snapshot();
 }));
}else requestAnimationFrame(remember);
})();
