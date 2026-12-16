/* Public diary sources only. Each number and each article retains its recorded identity. */
(()=>{'use strict';
const labels={no:{kicker:'Dagbok fra innsiden',latest:'Sist publisert',authors:'Velg innsattnummer',number:'Innsatt',read:'Les mer →',all:'Alle innlegg',latestLetter:'Vis siste brev',loading:'Henter dagboken …',dateUnknown:'Dato ikke fastslått',imageLabel:'KI-illustrasjon',sourceOnly:'Dette innlegget finnes som dokument eller bilder. Åpne originalen for å lese det.'},en:{kicker:'Diary from inside',latest:'Latest published',authors:'Choose prisoner number',number:'Prisoner',read:'Read more →',all:'All entries',latestLetter:'Show latest letter',loading:'Loading the diary …',dateUnknown:'Date not established',imageLabel:'AI illustration',sourceOnly:'This entry is a document or images. Open the original to read it.'},zh:{kicker:'来自内部的日记',latest:'最近发布',authors:'选择在押者编号',number:'在押者',read:'阅读更多 →',all:'所有文章',latestLetter:'显示最新信件',loading:'正在加载日记 …',dateUnknown:'日期未确定',imageLabel:'AI 插图',sourceOnly:'此文章以文档或图片形式提供，请打开原文阅读。'}};
// Only a generic illustrated exterior is approved; no prisoner-to-institution links are asserted.
const prisonSources=[{id:'unspecified',facade:'/assets/journey/prison-night-ai.webp',prisonerNumbers:null}];
const root=document.querySelector('[data-journey]');if(!root)return;let serial=0;
function current(){return document.documentElement.lang.startsWith('en')?'en':document.documentElement.lang.startsWith('zh')?'zh':'no'}
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
async function fill(section,lang){const seq=++serial,L=labels[lang],diary=lang==='en'?'/en/dagbok/':'/dagbok/',zh=lang==='zh';let selection=0,sourceMetadata={};
 const card=make('article','sj-prison-diary');card.setAttribute('aria-label',L.kicker);const kicker=make('p','sj-prison-diary-kicker',`${L.kicker} · ${L.latest}`),meta=make('p','sj-prison-diary-meta'),title=make('h3','sj-prison-diary-title',L.loading),letter=make('div','sj-prison-diary-excerpt'),more=make('a','sj-prison-diary-more',L.read);letter.tabIndex=0;letter.setAttribute('aria-label',L.kicker);card.setAttribute('aria-live','polite');more.href=diary;card.append(kicker,meta,title,letter,more);
 const authors=make('details','sj-prison-authors'),summary=make('summary','',L.authors),body=make('div','sj-prison-authors-body');authors.append(summary,body);
 const imageLabel=make('small','sj-prison-image-label',L.imageLabel);section.insertBefore(card,section.querySelector('.sj-gateway-enter'));section.append(authors,imageLabel);
 const gate = make('a', 'sj-prison-diary-more', {no:'Åpne Bergen-porten', en:'Open the Bergen gate', zh:'打开卑尔根之门'}[lang]);
 gate.id = 'bergen-port-valg';
 const gateTarget = new URL('/bergen-port/', location.origin);
 gateTarget.searchParams.set('lang', {no:'nb', en:'en', zh:'zh-Hans'}[lang]);
 gate.href = gateTarget.href;
 body.prepend(gate);
 function restoreGateFocus() {
  if (location.hash !== '#bergen-port-valg') return;
  authors.open = true;
  requestAnimationFrame(() => {
   gate.focus({preventScroll:true});
   gate.scrollIntoView({block:'center',behavior:'instant'});
  });
 }
 restoreGateFocus();
 function fromRow(row){const a=row.matches('a[href]')?row:row.querySelector('a[href]');const name=row.querySelector('.diary-entry-title')?.textContent.trim();if(!a||!name)return null;const u=new URL(a.getAttribute('href'),location.origin);if(u.origin!==location.origin)return null;if(zh)u.searchParams.set('lang','zh-Hans');const t=row.querySelector('time'),kind=row.querySelector('.diary-date-kind')?.textContent.trim(),num=row.dataset.diaryAuthor||'',source=sourceMetadata[u.pathname.replace(/^\/en(?=\/)/,'')],sourceDate=source?.date&&/^\d{4}-\d{2}-\d{2}$/.test(source.date)?source.date:'';const typedDate=!t&&sourceDate?[source.kind?.[lang]||source.kind?.no,sourceDate.split('-').reverse().join('.')].filter(Boolean).join(' '):'';return{title:name,url:u.pathname+u.search,num,date:t?.textContent.trim()||typedDate||kind||L.dateUnknown,iso:t?.getAttribute('datetime')||sourceDate,excerpt:row.querySelector('.diary-excerpt')?.textContent.trim()||''}}
 async function select(item,animate){const n=++selection;if(animate)authors.open=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;card.classList.toggle('is-changing',animate&&!reduced);card.setAttribute('aria-busy','true');let paragraphs=[];
 try{const res=await fetch(item.url,{credentials:'same-origin'});if(!res.ok)throw Error('unavailable');const doc=new DOMParser().parseFromString(await res.text(),'text/html');const content=doc.querySelector('main article.reading > div[lang]')||doc.querySelector('main article.reading')||doc.querySelector('main article.page')||doc.querySelector('main div.wide')||doc.querySelector('main div.reading');if(content){paragraphs=[...content.querySelectorAll('p')].filter(p=>!p.closest('figure,nav,footer,form,.share')&&!p.matches('.note,.source-note,.byline,.diary-reader-meta')&&!p.querySelector('time')&&!(p.querySelector('a')&&p.children.length===1&&p.textContent.trim()===p.querySelector('a').textContent.trim())).map(p=>p.textContent.trim()).filter(Boolean).slice(0,2)}}catch{}
 if(animate&&!reduced)await new Promise(resolve=>setTimeout(resolve,360));if(seq!==serial||n!==selection||!section.contains(card))return;
 kicker.textContent=L.kicker;meta.textContent=[item.date,item.num?`${L.number} ${item.num}`:''].filter(Boolean).join(' · ');title.textContent=item.title;more.href=item.url;
 gateTarget.searchParams.set('entry', new URL(item.url, location.origin).pathname);
 gateTarget.searchParams.set('number', item.num);
 gate.href = gateTarget.href;
 letter.replaceChildren();if(paragraphs.length){for(const text of paragraphs)letter.append(make('p','',text))}else letter.append(make('p','',item.excerpt||L.sourceOnly));letter.scrollTop=0;card.removeAttribute('aria-busy');card.classList.remove('is-changing');if(animate){title.tabIndex=-1;title.focus({preventScroll:true})}}
 try{const [response,metadataResponse]=await Promise.all([fetch(diary,{credentials:'same-origin'}),fetch('/assets/diary-index.js',{credentials:'same-origin'}).catch(()=>null)]);if(!response.ok)throw Error('Diary unavailable');if(metadataResponse?.ok){try{const match=(await metadataResponse.text()).match(/const sourceMetadata=(\{[^\n]*\});/);if(match)sourceMetadata=JSON.parse(match[1])}catch{}}const doc=new DOMParser().parseFromString(await response.text(),'text/html');if(seq!==serial||!section.contains(card))return;
 const rows=[...doc.querySelectorAll('[data-diary-entry-row]')],group=new Map();for(const row of rows){const item=fromRow(row);if(!item?.num)continue;if(!group.has(item.num))group.set(item.num,[]);group.get(item.num).push(item)}
 for(const [num,items] of group){const d=make('details','sj-prison-author'),s=make('summary','',`${L.number} ${num}`),ul=make('ul');const all=make('li'),link=make('a','',L.all),u=new URL(diary,location.origin);u.searchParams.set('author',num);if(zh)u.searchParams.set('lang','zh-Hans');link.href=u.pathname+u.search;all.append(link);const latest=items.filter(item=>/^\d{4}-\d{2}-\d{2}$/.test(item.iso)).sort((a,b)=>b.iso.localeCompare(a.iso))[0];if(latest){const li=make('li'),button=make('button','sj-prison-latest',L.latestLetter);button.type='button';button.addEventListener('click',()=>select(latest,true));li.append(button);ul.append(li)}ul.append(all);for(const item of items){const li=make('li'),a=make('a','',`${item.date} · ${item.title}`);a.href=item.url;a.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;event.preventDefault();select(item,true)});li.append(a);ul.append(li)}d.append(s,ul);body.append(d);if(matchMedia('(hover:hover) and (pointer:fine)').matches){d.addEventListener('mouseenter',()=>d.open=true);d.addEventListener('mouseleave',()=>{if(!d.contains(document.activeElement))d.open=false})}}
 const published=rows.filter(r=>r.querySelector('.diary-date-kind')?.textContent.trim().toLowerCase().match(/^(publisert|published|发布日期)$/)&&r.querySelector('time[datetime]')).sort((a,b)=>b.querySelector('time').dateTime.localeCompare(a.querySelector('time').dateTime));const item=published[0]&&fromRow(published[0]);if(item){await select(item,false);if(seq===serial&&section.contains(card))kicker.textContent=`${L.kicker} · ${L.latest}`}else title.textContent=L.kicker;
 }catch{title.textContent=L.kicker}
}
function apply(){const section=root.querySelector('.sj-gateway-story');if(section&&!section.querySelector('.sj-prison-diary')){const source=prisonSources[0];section.dataset.prisonSource=source.id;section.style.setProperty('--sj-prison-facade',`url("${source.facade}")`);fill(section,current())}}
new MutationObserver(apply).observe(root,{childList:true,subtree:true});apply();
})();
