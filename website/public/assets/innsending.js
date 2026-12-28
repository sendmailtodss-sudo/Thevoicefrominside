/* Enkel innsending uten konto. Sender til /api/innsending og sier bare «mottatt» når tjeneren har svart. */
(()=>{'use strict';
const root=document.getElementById('community-root');if(!root)return;
const zh=new URLSearchParams(location.search).get('lang')==='zh-Hans',en=location.pathname.startsWith('/en/');
const t=(no,e,c)=>zh?c:en?e:no;
const el=(tag,text,props)=>Object.assign(document.createElement(tag),text?{textContent:text}:{},props);
const box=el('section','',{className:'inn',id:'send-inn'}),form=el('form');
box.append(el('h2',t('Send inn ditt bidrag','Send us your contribution','提交你的作品')),
  el('p',t('Ingen konto trengs. Ingenting publiseres før det er lest og godkjent.','No account needed. Nothing is published until it has been read and approved.','无需注册账户。经审阅同意之前不会公开任何内容。')),form);
function field(label,node,name){const wrap=el('label',label,{htmlFor:'inn-'+name});node.id='inn-'+name;node.name=name;wrap.append(node);form.append(wrap);return node}
const kind=field(t('Hva sender du?','What are you sending?','你要提交什么？'),el('select'),'type');
for(const [v,l] of [['dagbok',t('Innlegg til dagboken','A diary entry','日记稿件')],['kunst',t('Tegning, kunst eller musikk','Drawing, art or music','绘画、艺术或音乐')],['annet',t('Noe annet','Something else','其他')]])kind.append(el('option',l,{value:v}));
field(t('Innsattnummer (valgfritt)','Prisoner number (optional)','囚犯编号（选填）'),el('input','',{maxLength:20,autocomplete:'off'}),'nummer');
field(t('Fengsel (valgfritt)','Prison (optional)','监狱（选填）'),el('input','',{maxLength:80,autocomplete:'off'}),'fengsel');
field(t('Tittel','Title','标题'),el('input','',{maxLength:120,required:true}),'tittel');
const text=field(t('Teksten din','Your text','正文'),el('textarea','',{rows:9,maxLength:40000}),'tekst');
const files=field(t('Bilder av brevet, PDF eller lyd (valgfritt)','Photos of your letter, PDF or audio (optional)','信件照片、PDF 或音频（选填）'),el('input','',{type:'file',multiple:true,accept:'image/jpeg,image/png,image/webp,application/pdf,audio/mpeg,audio/mp4,audio/wav'}),'filer');
field(t('Hvordan kan vi svare deg? (valgfritt)','How can we reply? (optional)','如何回复你？（选填）'),el('input','',{maxLength:200}),'svar');
const ok=el('input','',{type:'checkbox',required:true,id:'inn-ok',name:'samtykke'}),agree=el('label','',{className:'inn-ok'});
agree.append(ok,el('span',t('Dette er mitt eget, og prosjektet kan lese det og vurdere det for publisering.','This is my own work, and the project may read it and consider it for publication.','这是我本人的作品，项目可以阅读并考虑发表。')));
const send=el('button',t('Send inn','Send','提交'),{type:'submit'}),status=el('p','',{className:'inn-status'});status.setAttribute('role','status');
form.append(agree,send,status);
const MB=1024*1024;
const read=f=>new Promise((yes,no)=>{const r=new FileReader();r.onload=()=>yes({navn:f.name,data:r.result.split(',')[1]});r.onerror=no;r.readAsDataURL(f)});
const say=(msg,bad)=>{status.textContent=msg;status.classList.toggle('bad',!!bad)};
form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const list=[...files.files];
  if(!text.value.trim()&&!list.length){say(t('Skriv en tekst eller legg ved en fil.','Write a text or attach a file.','请填写正文或添加文件。'),true);text.focus();return}
  if(list.length>10||list.some(f=>f.size>8*MB)||list.reduce((a,f)=>a+f.size,0)>25*MB){say(t('Høyst 10 filer, 8 MB hver og 25 MB til sammen.','At most 10 files, 8 MB each and 25 MB in total.','最多 10 个文件，每个 8 MB，总计 25 MB。'),true);return}
  send.disabled=true;say(t('Sender …','Sending …','正在提交……'));
  try{
    const body=Object.fromEntries([...form.elements].filter(e=>e.name&&e.type!=='file').map(e=>[e.name,e.type==='checkbox'?e.checked:e.value]));
    body.filer=await Promise.all(list.map(read));
    const r=await fetch('/api/innsending',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.kvittering)throw new Error(d.error||r.status);
    form.reset();say(t('Mottatt. Kvitteringsnummeret ditt er ','Received. Your receipt number is ','已收到。您的回执编号是 ')+d.kvittering+'.');
  }catch(e){
    say(e.message==='filtype'?t('En av filene har en type vi ikke kan ta imot. Bruk JPG, PNG, WebP, PDF, MP3, M4A eller WAV.','One of the files is a type we cannot accept. Use JPG, PNG, WebP, PDF, MP3, M4A or WAV.','其中一个文件类型无法接收。请使用 JPG、PNG、WebP、PDF、MP3、M4A 或 WAV。')
      :t('Ikke sendt. Teksten din står fortsatt her. Prøv igjen senere.','Not sent. Your text is still here. Try again later.','未提交成功。您的内容仍保留在此，请稍后再试。'),true);
  }finally{send.disabled=false}
});
// Mottakeren finnes bare i den lokale forhåndsvisningen. På nettet er skjemaet stengt til den er på plass.
if(!['localhost','127.0.0.1'].includes(location.hostname))box.replaceChildren(
  el('h2',t('Innsending er ikke åpnet ennå','Submissions are not open yet','投稿功能尚未开放')),
  el('p',t('Behold teksten din hos deg så lenge. Ingenting kan sendes herfra ennå.','Please keep your work with you for now. Nothing can be sent from this page yet.','请暂时自行保存好您的稿件。目前无法从本页提交任何内容。')));
const css=el('link','',{rel:'stylesheet',href:'/assets/innsending.css'});document.head.append(css);
const hero=document.querySelector('#main>.hero');hero?hero.after(box):root.before(box);root.hidden=true;
if(location.hash==='#send-inn')addEventListener('load',()=>setTimeout(()=>box.scrollIntoView(),300));
})();
