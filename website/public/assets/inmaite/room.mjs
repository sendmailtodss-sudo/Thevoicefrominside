import {pdfButton} from './letters.mjs';
import {addDictation} from './dictation.mjs';
const en=document.documentElement.lang==='en';
const t=(no,english)=>en?english:no;
const home=document.getElementById('help-home');
const appeal=document.getElementById('complaint');
const documents=document.getElementById('case-files');
const form=document.getElementById('complaint-form');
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
const previous=button(t('Tilbake','Back'),()=>show(index-1,true));
const next=button(t('Videre','Continue'),()=>show(index+1,true));next.className='form-next';
const skip=button(t('Hopp over','Skip'),()=>show(index+1,true));
nav.append(previous,next,skip);draft.after(nav);
function show(i,focus=false) {
  index=Math.max(0,Math.min(stages.length-1,i));
  stages.forEach((group,n)=>group.forEach(el=>{el.hidden=index!==n;}));
  step.textContent=t('Steg ','Step ')+(index+1)+t(' av ',' of ')+stages.length;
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
addDictation(text,text.parentElement);
const draftArea=form.querySelector('#complaint-output');
const download=pdfButton(t('Last ned klagen som PDF','Download appeal as PDF'),
  ()=>draftArea.value.trim()?[{title:t('Klage','Appeal'),paragraphs:draftArea.value.split(/\n\s*\n/)}]:[], en?'appeal':'klage');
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
  [t('Ny vurdering','New assessment'),t('Jeg ber om en ny vurdering av vedtaket.','I request a new assessment of the decision.')],
  [t('Endre et vilkår','Change a condition'),t('Jeg ber om at følgende vilkår endres: ','I ask for the following condition to be changed: ')],
  [t('Innsyn i grunnlaget','Access to the grounds'),t('Jeg ber om innsyn i dokumentene som vedtaket bygger på.','I request access to the documents on which the decision is based.')]
]) suggestions.append(button(label,()=>{
  if(!outcome.value.includes(sentence.trim()))outcome.value=[outcome.value.trimEnd(),sentence].filter(Boolean).join('\n');
  outcome.dispatchEvent(new Event('input',{bubbles:true}));outcome.focus();
}));
outcome.after(suggestions);
const extended=document.createElement('details');
const caption=document.createElement('summary');
caption.textContent=t('Legg til dokumenter, saksbehandling eller andre opplysninger','Add documents, procedure or other details');
extended.append(caption);
const moreFields=Array.from(grounds.children).slice(3);
if(moreFields.length){grounds.append(extended);extended.append(...moreFields);}
