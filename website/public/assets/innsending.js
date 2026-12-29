/* Enkel tekstinnsending uten konto. Sender til /api/innsending og sier bare «sendt» når tjeneren har bekreftet det.
   Ingenting lagres i nettleseren. */
(()=>{'use strict';
const root=document.getElementById('community-root');if(!root)return;
const zh=new URLSearchParams(location.search).get('lang')==='zh-Hans',en=location.pathname.startsWith('/en/');
const t=(no,e,c)=>zh?c:en?e:no;
const el=(tag,text,props)=>Object.assign(document.createElement(tag),text?{textContent:text}:{},props);
const box=el('section','',{className:'inn',id:'send-inn'}),form=el('form');
const intro=[el('h2',t('Send inn teksten din','Send us your writing','提交你的文字')),
  el('p',t('For deg som har sittet i fengsel. Ingen konto trengs. Ingenting publiseres før det er lest og godkjent.','For people who have been in prison. No account needed. Nothing is published until it has been read and approved.','面向曾经服刑的人。无需注册账户。经阅读并同意之前不会公开任何内容。')),
  el('p',t('Du kan være anonym. Publiserer vi teksten, står du bare med innsattnummer eller som anonym, aldri med navn. Ikke skriv navnet ditt eller andres navn i teksten.','You can be anonymous. If we publish your text, you appear only by prisoner number or as anonymous, never by name. Do not write your own or anyone else’s name in the text.','你可以匿名。如果发表，只会显示囚犯编号或“匿名”，绝不显示姓名。请不要在文中写下自己或他人的姓名。'))];
function field(label,node,name){const wrap=el('label',label,{htmlFor:'inn-'+name});node.id='inn-'+name;node.name=name;wrap.append(node);form.append(wrap);return node}
field(t('Innsattnummer (valgfritt – la stå tomt for å være anonym)','Prisoner number (optional – leave empty to be anonymous)','囚犯编号（选填，留空即匿名）'),el('input','',{maxLength:20,autocomplete:'off'}),'nummer');
field(t('Fengsel (valgfritt)','Prison (optional)','监狱（选填）'),el('input','',{maxLength:80,autocomplete:'off'}),'fengsel');
field(t('Tittel','Title','标题'),el('input','',{maxLength:120,required:true}),'tittel');
const text=field(t('Teksten din (høyst 40 000 tegn)','Your text (at most 40,000 characters)','正文（最多 40,000 个字符）'),el('textarea','',{rows:9,maxLength:40000,required:true}),'tekst');
field(t('E-post eller annen måte å svare deg på (valgfritt)','E-mail or another way to reply to you (optional)','电子邮件或其他回复方式（选填）'),el('input','',{maxLength:200,autocomplete:'off'}),'svar');
// Felle for roboter. Mennesker ser den ikke.
const trap=el('input','',{name:'nettside',tabIndex:-1,autocomplete:'off',className:'inn-felle'});trap.setAttribute('aria-hidden','true');form.append(trap);
const info=el('details','',{className:'inn-personvern'});
info.append(el('summary',t('Personvern: hva skjer med teksten?','Privacy: what happens to your text?','隐私说明：你的文字会如何处理？')),
  ...[
    t('Behandlingsansvarlig er Daniel Steine Strønen (kontakt@thevoicefrominside.dev). Når du trykker «Send inn», går teksten og det du har fylt ut som e-post til kontakt@thevoicefrominside.dev. Nettstedet har ingen database for innsendinger og lagrer ikke teksten i nettleseren din.','The data controller is Daniel Steine Strønen (kontakt@thevoicefrominside.dev). When you press “Send”, your text and the fields you filled in go by e-mail to kontakt@thevoicefrominside.dev. The website has no database for submissions and does not save your text in your browser.','数据控制者为 Daniel Steine Strønen（kontakt@thevoicefrominside.dev）。点击“提交”后，你的文字和所填内容会以电子邮件发送到 kontakt@thevoicefrominside.dev。本网站没有投稿数据库，也不会把文字保存在你的浏览器中。'),
    t('E-posten sendes med Resend (USA), som beholder en kopi i 30 dager, videresendes av ImprovMX og ligger deretter i prosjektets e-postkasse. Nettstedet driftes av Vercel, som behandler IP-adressen din i tekniske logger. IP-adressen legges ikke ved teksten.','The e-mail is sent with Resend (USA), which keeps a copy for 30 days, is forwarded by ImprovMX and then stays in the project’s mailbox. The website is run by Vercel, which processes your IP address in technical logs. Your IP address is not attached to the text.','邮件通过 Resend（美国）发送，该服务保留副本 30 天；邮件经 ImprovMX 转发后存放在项目邮箱中。网站由 Vercel 运营，其技术日志会处理你的 IP 地址。IP 地址不会附在文字上。'),
    t('Teksten leses av prosjektet. Navn og opplysninger som kan kjenne igjen noen, kan sladdes, og trusler fjernes. Publiseres den ikke, sletter vi e-posten senest seks måneder etter innsending.','The project reads your text. Names and details that could identify someone may be redacted, and threats are removed. If it is not published, we delete the e-mail no later than six months after you sent it.','项目方会阅读你的文字。姓名和可识别他人的信息可能会被遮盖，威胁性内容会被删除。如不发表，我们最迟在投稿六个月后删除该邮件。'),
    t('Du kan når som helst trekke samtykket, be om innsyn, retting eller sletting: skriv til kontakt@thevoicefrominside.dev og oppgi kvitteringsnummeret. Da sletter vi teksten og tar den av siden. Kopier andre alt har lagret eller delt, kan vi ikke hente tilbake. Du kan også klage til Datatilsynet.','You can withdraw your consent, or ask for access, correction or deletion at any time: write to kontakt@thevoicefrominside.dev with your receipt number. We then delete the text and take it off the site. We cannot recall copies others have already saved or shared. You may also complain to the Norwegian Data Protection Authority (Datatilsynet).','你可以随时撤回同意，或要求查阅、更正、删除：请写信至 kontakt@thevoicefrominside.dev 并注明回执编号。我们会删除文字并从网站撤下。他人已保存或转发的副本无法追回。你也可以向挪威数据保护局（Datatilsynet）投诉。')
  ].map(p=>el('p',p)));
const ok=el('input','',{type:'checkbox',required:true,id:'inn-ok',name:'samtykke'}),agree=el('label','',{className:'inn-ok'});
agree.append(ok,el('span',t('Teksten er min egen. Prosjektet kan lese den og publisere den på nettsiden uten navnet mitt. Jeg kan trekke samtykket senere.','The text is my own. The project may read it and publish it on the website without my name. I can withdraw my consent later.','这是我本人的文字。项目可以阅读并在网站上发表，不显示我的姓名。我以后可以撤回同意。')));
const send=el('button',t('Send inn','Send','提交'),{type:'submit'}),status=el('p','',{className:'inn-status'});status.setAttribute('role','status');
form.append(info,agree,send,status);
const say=(msg,bad)=>{status.textContent=msg;status.classList.toggle('bad',!!bad)};
// Samme id ved nytt forsøk på samme tekst, så den ikke sendes to ganger.
let id='';form.addEventListener('input',()=>{id=''});
form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  if(!text.value.trim()){say(t('Skriv en tekst først.','Write your text first.','请先填写正文。'),true);text.focus();return}
  const body=Object.fromEntries([...form.elements].filter(e=>e.name).map(e=>[e.name,e.type==='checkbox'?e.checked:e.value]));
  body.id=id||=crypto.randomUUID();body.sprak=zh?'zh-Hans':en?'en':'nb';
  const locked=[...form.elements];locked.forEach(e=>e.disabled=true);say(t('Sender …','Sending …','正在提交……'));
  try{
    const r=await fetch('/api/innsending',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.kvittering)throw new Error(r.status);
    form.reset();id='';say(t('Sendt. Ta vare på kvitteringsnummeret: ','Sent. Keep your receipt number: ','已发送。请保存回执编号：')+d.kvittering);
  }catch(e){
    say(e.message==='429'?t('Ikke sendt. Det har kommet for mange forsøk. Teksten står fortsatt her. Vent ti minutter og prøv igjen.','Not sent. There have been too many attempts. Your text is still here. Wait ten minutes and try again.','未发送。尝试次数过多。内容仍保留在此，请十分钟后再试。')
      :t('Vi fikk ikke bekreftet at teksten er sendt. Den står fortsatt her. Kopier den for sikkerhets skyld, og prøv igjen senere.','We could not confirm that your text was sent. It is still here. Copy it to be safe, and try again later.','无法确认文字已发送。内容仍保留在此。为保险起见请先复制保存，稍后再试。'),true);
  }finally{locked.forEach(e=>e.disabled=false)}
});
// Skjemaet vises bare når tjeneren kan sende e-post. Ellers sies det at ingenting kan sendes.
const closed=[el('h2',t('Innsending er ikke åpnet ennå','Submissions are not open yet','投稿功能尚未开放')),
  el('p',t('Behold teksten din hos deg så lenge. Ingenting kan sendes herfra ennå.','Please keep your work with you for now. Nothing can be sent from this page yet.','请暂时自行保存好您的稿件。目前无法从本页提交任何内容。'))];
const css=el('link','',{rel:'stylesheet',href:'/assets/innsending.css'});document.head.append(css);
const hero=document.querySelector('#main>.hero');hero?hero.after(box):root.before(box);root.hidden=true;
const jump=()=>{if(location.hash==='#send-inn')setTimeout(()=>box.scrollIntoView(),300)};
fetch('/api/innsending',{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>r.json()).catch(()=>({})).then(d=>{
  d.open===true?box.replaceChildren(...intro,form):box.replaceChildren(...closed);
  document.readyState==='complete'?jump():addEventListener('load',jump);
});
})();
