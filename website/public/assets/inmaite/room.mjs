import {pdfButton} from './letters.mjs';
import {mountPhone} from './phone.mjs';
const en=location.pathname.startsWith('/en/');
const zh=new URLSearchParams(location.search).get('lang')==='zh-Hans';
const locale=zh?2:en?1:0;
const t=(no,english,chinese)=>zh?chinese:en?english:no;
const home=document.getElementById('help-home');
const appeal=document.getElementById('complaint');
const documents=document.getElementById('case-files');
const form=document.getElementById('complaint-form');
const backToTools=appeal.querySelector('[data-back-to-tools]');
if(zh){
  backToTools.textContent='← 返回 InmAIte';
  backToTools.href='/rom/inmaite/?lang=zh-Hans';
}
// Keep unfinished work in this tab when returning to the tools.
for(const action of ['input','change']) document.querySelector('.help-room').addEventListener(action,()=>{
  backToTools.target='_blank';
  backToTools.rel='noopener';
  backToTools.textContent=t('← InmAIte i ny fane','← InmAIte in a new tab','← 在新标签页打开 InmAIte');
},{once:true});
const forms=[...form.children].filter(el=>el.tagName==='FIELDSET');
const [route,decision,dates,grounds,draft]=forms;
const stages=[[decision],[route,dates],[grounds],[draft]];
const step=document.createElement('p');
step.className='tool-stage';step.setAttribute('role','status');
form.prepend(step);
const nav=document.createElement('div');nav.className='form-actions';
function button(label, handler) {
  const el=document.createElement('button');el.type='button';el.textContent=label;el.addEventListener('click',handler);return el;
}
let index=0;
const previous=button(t('Tilbake','Back','返回'),()=>show(index-1,true));
const next=button(t('Videre','Continue','下一步'),()=>show(index+1,true));next.className='form-next';
const skip=button(t('Hopp over','Skip','跳过'),()=>show(index+1,true));
nav.append(previous,next,skip);draft.after(nav);
function show(i,focus=false) {
  index=Math.max(0,Math.min(stages.length-1,i));
  stages.forEach((group,n)=>group.forEach(el=>{el.hidden=index!==n;}));
  step.textContent=t('Steg ','Step ','第 ')+(index+1)+t(' av ',' of ',' 步，共 ')+stages.length+(zh?' 步':'');
  previous.hidden=index===0;skip.hidden=index===0||index===3;next.hidden=index===3;
  if(focus){const legend=stages[index][0].querySelector('legend');legend.tabIndex=-1;legend.focus();}
}
function section() {
  const id=location.hash.slice(1);const target=document.getElementById(id);
  const inDocs=target && documents.contains(target);
  const inAppeal=id==='complaint'||(target&&appeal.contains(target));
  home.hidden=Boolean(inAppeal||inDocs);appeal.hidden=!inAppeal;documents.hidden=!inDocs;
  if(inDocs){documents.open=true;requestAnimationFrame(()=>target.scrollIntoView());}
  if(inAppeal&&target&&target!==appeal) {
    const n=stages.findIndex(group=>group.some(el=>el.contains(target)));
    if(n>=0) show(n);
  }
  if(home.hidden) home.querySelectorAll('video').forEach(v=>v.pause());
  if(id==='complaint'){requestAnimationFrame(()=>{appeal.focus({preventScroll:true});appeal.scrollIntoView();});}
  if(id==='help-home'){home.focus({preventScroll:true});home.scrollIntoView();}
}
show(0);section();window.addEventListener('hashchange',section);
form.querySelector('#complaint-clear').addEventListener('click',()=>show(0));
const text=form.querySelector('#complaint-decision');
const lessons=home.querySelectorAll('.lesson video');
const language=['nb','en','zh'][locale];
lessons.forEach((video,i)=>{
  const file='/assets/inmaite/'+['appeal','custody'][i]+'-'+language;
  const track=video.querySelector('track');
  video.querySelector('source').src=file+'.mp4';
  track.src=file+'.vtt';
  track.srclang=zh?'zh-Hans':language;
  track.label=['Norsk','English','简体中文'][locale];
  track.default=true;
  if(zh){
    const name=['申诉帮助','服刑帮助'][i];
    video.setAttribute('aria-label',name);
    video.parentElement.querySelector('button').setAttribute('aria-label','播放'+name+'视频');
  }
});
mountPhone(text,lessons[0],locale);
const draftArea=form.querySelector('#complaint-output');
const download=pdfButton(t('Last ned klagen som PDF','Download appeal as PDF','下载申诉书 PDF'),
  ()=>draftArea.value.trim()?[{title:t('Klage','Appeal','申诉书'),paragraphs:draftArea.value.split(/\n\s*\n/)}]:[], en?'appeal':'klage');
download.className='print-actions';form.querySelector('#complaint-draft').append(download);
home.querySelectorAll('.lesson').forEach(lesson=>{
  const video=lesson.querySelector('video');
  const play=lesson.querySelector('.play-lesson');
  play.hidden=false;
  play.addEventListener('click',()=>{video.play().catch(()=>{video.focus();});});
  video.addEventListener('play',()=>{
    lesson.classList.add('is-playing');play.hidden=true;home.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();});
  });
  video.addEventListener('ended',()=>{lesson.classList.remove('is-playing');play.hidden=false;});
});
const outcome=form.querySelector('#complaint-outcome');
const suggestions=document.createElement('div');
suggestions.className='form-actions';
for (const [label, sentence] of [
  [t('Ny vurdering','New assessment','重新审查'),t('Jeg ber om en ny vurdering av vedtaket.','I request a new assessment of the decision.','我请求重新审查该决定。')],
  [t('Endre et vilkår','Change a condition','修改条件'),t('Jeg ber om at følgende vilkår endres: ','I ask for the following condition to be changed: ','我请求修改以下条件：')],
  [t('Innsyn i grunnlaget','Access to the grounds','查看决定依据'),t('Jeg ber om innsyn i dokumentene som vedtaket bygger på.','I request access to the documents on which the decision is based.','我请求查阅作出该决定所依据的文件。')]
]) suggestions.append(button(label,()=>{
  if(!outcome.value.includes(sentence.trim()))outcome.value=[outcome.value.trimEnd(),sentence].filter(Boolean).join('\n');
  outcome.dispatchEvent(new Event('input',{bubbles:true}));outcome.focus();
}));
outcome.after(suggestions);
const extended=document.createElement('details');
const caption=document.createElement('summary');
caption.textContent=t('Legg til dokumenter, saksbehandling eller andre opplysninger','Add documents, procedure or other details','添加文件、处理过程或其他信息');
extended.append(caption);
const moreFields=Array.from(grounds.children).slice(3);
if(moreFields.length){grounds.append(extended);extended.append(...moreFields);}
