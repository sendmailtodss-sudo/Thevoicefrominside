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
const stages=[[decision],[dates],[grounds],[draft]];
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const byId=id=>form.querySelector('#complaint-'+id);
const labelOf=id=>form.querySelector('label[for="complaint-'+id+'"]');
function button(label, handler) {
  const node=el('button','',label);node.type='button';node.addEventListener('click',handler);return node;
}
form.classList.add('klage-enkel');
// Ett spørsmål om gangen. Alle feltene finnes fortsatt; de som sjelden trengs, ligger bak ett trykk.
const titles=[
  [t('Vedtaket','Decision','决定书'),t('Legg inn vedtaket','Add the decision','录入决定书')],
  [t('Fristen','Deadline','期限'),t('Når er fristen?','When is the deadline?','期限是哪天？')],
  [t('Grunnen','Reasons','理由'),t('Hva er feil?','What is wrong?','哪里有错？')],
  [t('Klagen','Appeal','申诉书'),t('Lag klagen','Create the appeal','生成申诉书')]
];
const progress=el('ol','klage-steps');
const tabs=titles.map(([name],i)=>{
  const item=el('li'),tab=button('',()=>show(i,true));
  tab.append(el('b','',String(i+1)),el('span','',name));item.append(tab);progress.append(item);return tab;
});
const step=el('p','tool-stage');step.setAttribute('role','status');
form.prepend(progress,step);
[decision,dates,grounds,draft].forEach((part,i)=>{part.querySelector('legend').textContent=titles[i][1];});
const nav=el('div','form-actions klage-nav');
let index=0;
const previous=button(t('Tilbake','Back','返回'),()=>show(index-1,true));
const next=button(t('Videre','Continue','下一步'),()=>show(index+1,true));next.className='form-next';
nav.append(previous,next);draft.after(nav);nav.before(form.querySelector('#complaint-status'));
function show(i,focus=false) {
  index=Math.max(0,Math.min(stages.length-1,i));
  stages.forEach((group,n)=>group.forEach(part=>{part.hidden=index!==n;}));
  step.textContent=t('Steg ','Step ','第 ')+(index+1)+t(' av ',' of ',' 步，共 ')+stages.length+(zh?' 步':'')+t('. Du kan la felt stå tomme.','. You can leave fields empty.','。可以留空。');
  tabs.forEach((tab,n)=>{if(n===index)tab.setAttribute('aria-current','step');else tab.removeAttribute('aria-current');});
  previous.hidden=index===0;next.hidden=index===3;
  if(index===1)suggest();
  if(focus){const legend=stages[index].at(-1).querySelector('legend');legend.tabIndex=-1;legend.focus({preventScroll:true});progress.scrollIntoView({block:'start'});}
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
    if(n===0) reveal();
    for(let box=target.closest('details');box&&form.contains(box);box=box.parentElement.closest('details'))box.open=true;
  }
  if(home.hidden) home.querySelectorAll('video').forEach(v=>v.pause());
  if(id==='complaint'){requestAnimationFrame(()=>{appeal.focus({preventScroll:true});appeal.scrollIntoView();});}
  if(id==='help-home'){home.focus({preventScroll:true});home.scrollIntoView();}
}
window.addEventListener('hashchange',section);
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

/* Steg 1: tre måter å få inn vedtaket på. */
const file=byId('file'),typing=text.parentElement,phone=typing.previousElementSibling;
const lead=el('p','klage-lead',t('Hvordan vil du legge det inn?','How do you want to add it?','您想怎样录入？'));
const ways=el('div','klage-ways');
const analyze=form.querySelector('#complaint-analyze');
analyze.textContent=t('Finn frist og datoer i teksten','Find the deadline and dates in the text','在文字中查找期限和日期');
const later=[typing,phone,analyze.parentElement];
const icons={
  file:'M14 3H6v18h12V7zM14 3v4h4M12 17v-6m-3 3 3-3 3 3',
  pen:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  phone:'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'
};
function way(icon,name,note,action) {
  const node=button('',action),ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',icons[icon]);svg.append(path);
  const words=el('span');words.append(el('b','',name),el('small','',note));
  node.append(svg,words);ways.append(node);return node;
}
function reveal(){later.forEach(part=>{part.hidden=false;});lead.hidden=true;ways.classList.add('is-chosen');}
way('file',t('Åpne fil','Open a file','打开文件'),t('PDF med tekst, eller .txt','PDF with text, or .txt','含文字的 PDF 或 .txt'),()=>file.click());
way('pen',t('Skriv selv','Type it','自己输入'),t('Eller lim inn','Or paste it','或粘贴'),()=>{phone.open=false;reveal();text.focus();});
way('phone',t('Les opp','Read aloud','朗读'),t('Med mikrofon','With a microphone','使用麦克风'),()=>{reveal();phone.open=true;phone.querySelector('summary').focus();});
decision.querySelector('legend').after(lead,ways);
labelOf('file').hidden=true;file.classList.add('klage-file');file.tabIndex=-1;file.setAttribute('aria-hidden','true');
file.addEventListener('change',()=>{if(file.files.length||text.value)reveal();});
labelOf('decision').textContent=t('Teksten i vedtaket','Text of the decision','决定书正文');
typing.querySelector('.complaint-help').textContent=t('Ta med delen om klage og frist. Bilder kan ikke leses her.','Include the part about appeals and deadlines. Images cannot be read here.','请包括有关申诉和期限的部分。此处无法读取图片。');

/* Steg 2: fristen først. */
const field=id=>byId(id).parentElement;
function fold(caption,...parts) {
  const box=el('details','klage-more');box.append(el('summary','',caption),...parts);return box;
}
const ask=(id,no,english,chinese)=>{labelOf(id).textContent=t(no,english,chinese);};
ask('deadlineDate','Klagefrist (står i vedtaket)','Appeal deadline (stated in the decision)','申诉期限（见决定书）');
ask('decisionDate','Dato på vedtaket','Date of the decision','决定书日期');
ask('receivedDate','Når fikk du eller fullmektigen beskjed?','When were you or your representative notified?','您或代理人何时收到通知？');
ask('deadlineTime','Klokkeslett for fristen','Time of the deadline','期限的具体时间');
ask('receivedTime','Klokkeslett da du fikk beskjed','Time you were notified','收到通知的时间');
ask('caseRef','Hva gjelder vedtaket? Ta med saksnummer','What is the decision about? Include the case number','决定涉及什么？请写明案号');
ask('sector','Hvem gjelder klagen?','Who is the appeal about?','申诉针对哪个机构？');
const deadlineStatus=form.querySelector('#complaint-deadline-status');
const oldHelp=deadlineStatus.nextElementSibling;
const urgent=el('p','klage-warn',t('Noen frister i fengsel er svært korte, for eksempel 48 timer. Sjekk vedtaket.','Some prison deadlines are very short, for example 48 hours. Check the decision.','监狱中的某些期限很短，例如 48 小时。请核对决定书。'));
const grid=(...parts)=>{const box=el('div','complaint-grid');box.append(...parts);return box;};
const times=fold(t('Legg til klokkeslett (viktig ved korte frister)','Add times (important for short deadlines)','添加具体时间（期限很短时很重要）'),grid(field('deadlineTime'),field('receivedTime')));
const oldGrids=[...dates.querySelectorAll(':scope > .complaint-grid')];
const sector=byId('sector'),sectorHelp=form.querySelector('#complaint-sector-help');
const routeBox=fold(t('Gjelder det ikke Kriminalomsorgen? Velg her','Not about the Correctional Service? Choose here','不是惩教署的决定？请在此选择'),labelOf('sector'),sector,sectorHelp);
dates.querySelector('legend').after(urgent,field('deadlineDate'),deadlineStatus,times,
  grid(field('decisionDate'),field('receivedDate')),field('caseRef'),field('authority'),routeBox,
  fold(t('Om frister og klagevei','About deadlines and appeal routes','关于期限和申诉途径'),oldHelp));
oldGrids.forEach(box=>{if(!box.children.length)box.remove();});
route.hidden=true;route.disabled=true;
function deadlineSoon(){
  const days=(Date.parse(byId('deadlineDate').value)-Date.now())/864e5;
  if(days<2)times.open=true;
}
byId('deadlineDate').addEventListener('change',deadlineSoon);

/* Datoer og saksnummer fra vedtaket er forslag. Brukeren velger selv. */
const months={januar:1,january:1,februar:2,february:2,mars:3,march:3,april:4,mai:5,may:5,juni:6,june:6,juli:7,july:7,august:8,september:9,oktober:10,october:10,november:11,desember:12,december:12};
function iso(value) {
  let m=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m){m=value.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);if(m)m=[0,m[3],m[2],m[1]];}
  if(!m){m=value.toLowerCase().match(/^(\d{1,2})\.?\s+(\p{L}+)\s+(\d{4})$/u);if(m)m=[0,m[3],months[m[2]],m[1]];}
  if(!m||!m[2])return '';
  const result=[m[1],String(m[2]).padStart(2,'0'),String(m[3]).padStart(2,'0')].join('-');
  return window.SFIComplaints.dateStatus(result)==='invalid'?'':result;
}
const chipRows=['deadlineDate','decisionDate','caseRef'].map(id=>{
  const row=el('div','klage-chips');row.translate=false;byId(id).after(row);return [id,row];
});
function suggest() {
  const found=window.SFIComplaints.analyzeDecision(text.value);
  const list=[...new Set(found.dates.map(iso).filter(Boolean))].slice(0,5);
  for(const [id,row] of chipRows) {
    const values=id==='caseRef'?found.caseReferences.slice(0,3).map(ref=>ref.replace(/\s*:\s*/,' ').replace(/^\p{Lu}/u,c=>c.toLowerCase()).replace(/[.,]$/,'')):list;
    row.replaceChildren();row.hidden=!values.length;
    if(!values.length)continue;
    row.append(el('span','',t('Fra vedtaket:','From the decision:','决定书中：')));
    values.forEach(value=>row.append(button(id==='caseRef'?value:value.split('-').reverse().join('.'),()=>{
      const input=byId(id);input.value=value;
      input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
    })));
  }
}

/* Steg 3: to spørsmål. Resten bak ett trykk. */
ask('reasons','Hvorfor er vedtaket feil?','Why is the decision wrong?','为什么该决定有错？');
ask('outcome','Hva vil du at de skal gjøre?','What do you want them to do?','您希望他们怎么做？');
outcome.parentElement.querySelector('.complaint-help').remove();
grounds.querySelector('legend').after(field('reasons'),field('outcome'));
const rest=[...grounds.children].slice(3);
const stay=byId('stay').parentElement,cut=rest.indexOf(stay);
const hurry=fold(t('Haster det? Be om at vedtaket utsettes','Is it urgent? Ask for the decision to be put on hold','情况紧急？请求暂缓执行'),...rest.slice(cut));
const more=fold(t('Legg til mer: feil i fakta, saksbehandling, bevis, tidligere klager','Add more: factual errors, procedure, evidence, prior complaints','补充：事实错误、程序、证据、以往申诉'),...rest.slice(0,cut));
grounds.append(hurry,more);

/* Steg 4: én hovedknapp, og en tydelig beskjed om at brukeren må sende selv. */
ask('name','Navnet ditt (eller fullmektig)','Your name (or representative)','您的姓名（或代理人）');
const short=form.querySelector('#complaint-short'),full=form.querySelector('#complaint-full');
const choices=short.parentElement,longNote=choices.previousElementSibling;
full.classList.add('form-next');choices.prepend(full);
const sendNote=el('p','klage-warn',t('Nettsiden sender ikke klagen. Send den selv før fristen, og be om kvittering.','This site does not send the appeal. Send it yourself before the deadline and ask for a receipt.','本网站不会代为寄出申诉书。请在期限前自行寄出，并索取回执。'));
choices.after(sendNote,fold(t('Kort klage, frist og kontrollorgan','Short appeal, deadlines and oversight bodies','简短申诉、期限和监督机构'),longNote));
const save=byId('download').parentElement;save.prepend(download.querySelector('button'));
byId('print').textContent=t('Skriv ut','Print','打印');
const gaps=el('p','klage-gaps');gaps.setAttribute('role','status');
draftArea.parentElement.prepend(gaps);
function countGaps() {
  const count=(draftArea.value.match(/\[[^\]\n]+\]/g)||[]).length;
  gaps.textContent=count?t('Mangler: ','Missing: ','待填写：')+count+t(count===1?' sted merket med [ ]. Fyll det ut under.':' steder merket med [ ]. Fyll dem ut under.',count===1?' place marked with [ ]. Fill it in below.':' places marked with [ ]. Fill them in below.',' 处标有 [ ]。请在下方填写。'):t('Ingen tomme felt igjen. Les gjennom før du sender.','No blanks left. Read it through before you send it.','没有空白处了。寄出前请通读一遍。');
}
draftArea.addEventListener('input',countGaps);
[short,full,form.querySelector('#complaint-restore')].forEach(node=>node.addEventListener('click',countGaps));
[short,full].forEach(node=>node.addEventListener('click',()=>{gaps.scrollIntoView({block:'center'});}));

/* complaints.js setter egne tekster ved valg av mottaker. Vanlig klage får korte ord; kontrollorgan beholder sine. */
function sectorChanged() {
  const oversight=window.SFIComplaints.getSectorRoute(sector.value).oversight;
  if(!oversight){
    ask('authority','Hvem skal klagen sendes til? Se vedtaket','Who should the appeal be sent to? See the decision','申诉书寄给谁？请看决定书');
    full.textContent=t('Lag klagen','Create the appeal','生成申诉书');
    short.textContent=t('Det haster: lag en kort klage','Urgent: create a short appeal','情况紧急：生成简短申诉书');
  }
  hurry.hidden=oversight;
  if(oversight)more.open=true;
}
sector.addEventListener('change',sectorChanged);

/* Sletting krever to trykk, siden den ikke kan angres. */
const clear=form.querySelector('#complaint-clear');
const clearLabel=t('Slett alt jeg har skrevet','Delete everything I have written','删除我填写的全部内容');
let armed=0;
const disarm=()=>{clearTimeout(armed);armed=0;clear.textContent=clearLabel;};
clear.textContent=clearLabel;
clear.addEventListener('click',event=>{
  if(!armed){
    event.stopImmediatePropagation();
    clear.textContent=t('Trykk en gang til for å slette alt','Press again to delete everything','再按一次即可全部删除');
    armed=setTimeout(disarm,6000);return;
  }
  disarm();setTimeout(start);
},true);
function start() {
  const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo'}).format(new Date());
  byId('letterDate').value=parts;
  later.forEach(part=>{part.hidden=true;});lead.hidden=false;ways.classList.remove('is-chosen');
  [times,routeBox,hurry,more].forEach(box=>{box.open=false;});
  sectorChanged();show(0);
}
if(zh){
  appeal.querySelector(':scope > h2').textContent='对决定提出申诉';
  appeal.querySelector(':scope > .legal-data-tip > summary').textContent='文件、授权书和指南';
}
const notes=appeal.querySelectorAll(':scope > .room-note');
notes[0].remove();
notes[1].textContent=t('Det du skriver, blir i denne fanen. Last ned klagen før du lukker den.','What you write stays in this tab. Download the appeal before you close it.','您填写的内容只保留在此标签页中。关闭前请下载申诉书。');
start();section();
