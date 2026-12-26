/* Local contact draft only. No upload, API request, sending or delivery claim. */
(()=>{
 'use strict';
 const host=document.querySelector('[data-contact-draft]');if(!host)return;
 const en=location.pathname.startsWith('/en/'),zh=new URLSearchParams(location.search).get('lang')==='zh-Hans';
 if(zh) for(const node of document.querySelectorAll('.hub-main [data-gallery-zh]')){
   node.textContent=node.dataset.galleryZh;
   const a=node.closest('a[href^="/"]');
   if(a){const url=new URL(a.href);url.searchParams.set('lang','zh-Hans');a.href=url.href;}
 }
 const t=(no,english,chinese)=>zh?chinese:en?english:no;
 const make=(tag,value)=>{const n=document.createElement(tag);if(value)n.textContent=value;return n};
 const recipient='kontakt@thevoicefrominside.dev',KEY='sfi:contact-draft:v1';
 const title=make('h2',t('Forbered en henvendelse','Prepare a message','准备联系邮件'));host.append(title);
 host.append(make('p',t('Mottaker: prosjektet ved '+recipient+'. Du sender selv fra din e-postapp.','Recipient: the project at '+recipient+'. You send the message from your own email app.','收件人：项目团队 '+recipient+'。请在您自己的邮件应用中发送。')));
 const form=make('form');form.noValidate=false;host.append(form);
 const field=(label,node,id)=>{const wrap=make('label',label);wrap.htmlFor=id;node.id=id;wrap.append(node);form.append(wrap);return node};
 const purpose=make('select');
 const option=(value,label)=>{const node=make('option',label);node.value=value;return node;};
 const collaborations=make('optgroup');collaborations.label=t('Samarbeidskategorier','Collaboration categories','合作类别');
 collaborations.append(
  option('funding',t('Finansiering','Funding','资金支持')),
  option('expertise',t('Faglig bidrag','Professional contribution','专业支持')),
  option('equipment',t('Utstyr eller studiotid','Equipment or studio time','设备或录音时间')),
  option('assignment',t('Oppdrag','Commission','委托项目')),
  option('ongoing',t('Langsiktig samarbeid','Long-term collaboration','长期合作'))
 );
 purpose.append(option('',t('Velg formål','Choose a purpose','选择目的')),collaborations,option('correction',t('Rettelse av publisert innhold','Correction to published content','更正已发布内容')),option('other',t('Annen idé eller henvendelse','Another idea or message','其他想法或联系')));
 purpose.required=true;
 field(t('Formål','Purpose','目的'),purpose,'contact-purpose');
 const projectPaths={community:en?'/en/creative-community/':'/kunstfellesskap/',music:en?'/en/music/':'/musikk/',gallery:en?'/en/galleri-3d/':'/galleri-3d/',shop:en?'/en/shop/':'/butikk/'};
 const project=make('select');
 project.append(option('',t('Velg prosjekt','Choose a project','选择项目')),option('community',t('Kunstfellesskapet','Creative community','艺术社区')),option('music',t('Musikk','Music','音乐')),option('gallery',t('Galleri','Gallery','画廊')),option('shop',t('Kunst og klær','Art and clothing','艺术与服装')),option('new',t('Ny idé','New idea','新想法')));
 field(t('Prosjekt','Project','项目'),project,'contact-project');
 const organisation=field(t('Organisasjon · valgfritt','Organisation · optional','组织（可选）'),make('input'),'contact-organisation');organisation.maxLength=120;organisation.autocomplete='organization';
 const organisationLink=field(t('Offentlig organisasjonslenke · valgfritt','Public organisation link · optional','公开组织链接（可选）'),make('input'),'contact-organisation-link');organisationLink.type='url';organisationLink.maxLength=300;
 const timeLabel=t('Foreslåtte møtetider med tidssone · valgfritt','Suggested meeting times with time zone · optional','建议的会面时间和时区（可选）');
 const times=field(timeLabel,make('input'),'contact-times');times.maxLength=200;
 const source=host.closest('main');
 const presentation=make('button',t('Last ned offentlig prosjektomtale','Download the public project overview','下载公开项目简介'));presentation.type='button';
 presentation.addEventListener('click',()=>{
  const sections=source.querySelectorAll(':scope > h1,:scope > p,:scope > .hub-section');
  const content=[...sections].map(section=>section.innerText.trim()).join('\n\n');
  const file=new Blob([content,'\n\n'+location.origin+location.pathname+'\n'],{type:'text/plain;charset=utf-8'});
  const href=URL.createObjectURL(file),download=make('a');download.href=href;download.download='stemmen-fra-innsiden-prosjektomtale.txt';download.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
 });
 host.insertBefore(presentation,form);

 const name=field(t('Navn eller alias · valgfritt','Name or alias · optional','姓名或别名 · 可选'),make('input'),'contact-name');name.maxLength=120;name.autocomplete='name';
 const message=field(t('Melding · påkrevd','Message · required','邮件内容 · 必填'),make('textarea'),'contact-message');message.required=true;message.maxLength=2000;message.rows=8;
 const context=field(t('Offentlig kontekstlenke · valgfritt','Public context link · optional','公开内容链接 · 可选'),make('input'),'contact-context');context.type='url';context.maxLength=300;const artwork=new URLSearchParams(location.search).get('artwork');
 const knownArtwork=artwork&&/^\/(?:kunstfellesskap\/verk|en\/creative-community\/art)\/[a-z0-9-]+\/$/.test(artwork)&&window.SFIDirection?.classify(artwork)==='art';
 context.value=location.origin+(knownArtwork?artwork:location.pathname)+(zh?'?lang=zh-Hans':'');
 const keep=make('input');keep.type='checkbox';const keepLabel=make('label');keepLabel.className='contact-draft-remember';keepLabel.append(keep,document.createTextNode(t(' Bevar kladden i denne nettleserfanen',' Keep the draft in this browser tab',' 在此浏览器标签页中保留草稿')));form.append(keepLabel);
 const status=make('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const actions=make('div');actions.className='contact-draft-actions';const open=make('button',t('Åpne e-postutkast','Open email draft','打开邮件草稿')),copy=make('button',t('Kopier utkast','Copy draft','复制草稿')),clear=make('button',t('Slett kladden','Delete draft','删除草稿'));open.type='submit';copy.type=clear.type='button';actions.append(open,copy,clear);form.append(actions,status);
 host.append(make('p',t('Ingen melding sendes fra nettsiden. Feltene behandles lokalt frem til du åpner e-postappen. Et åpnet e-postutkast er ingen leveringskvittering. Ikke legg sensitive saksopplysninger eller vedlegg i dette skjemaet.','This website does not send the message. Fields stay local until you open your email app. Opening a draft is not a delivery receipt. Do not include sensitive case information or attachments in this form.','网站不会发送邮件。打开邮件应用前，内容仅在本地处理。打开草稿不代表邮件已送达。请勿在此表单中填写敏感案件信息或附件。')));
 const originalContext=context.value;
 function publicContext(){if(!context.value.trim())return '';try{const u=new URL(context.value);const listed=Array.isArray(window.StemmenSearch)?window.StemmenSearch.some(r=>r.path===u.pathname):u.href===originalContext;if(u.origin!==location.origin||[...u.searchParams].some(([k,v])=>k!=='lang'||!['zh-Hans','en','no'].includes(v))||u.hash||!listed||!/^\/(?:[a-z0-9-]+\/)*$/.test(u.pathname)||/\/(?:advokatkonto|gjennomgang|preview|verksted)(?:\/|$)/.test(u.pathname))throw Error();context.setCustomValidity('');return u.href}catch{context.setCustomValidity(t('Bruk en offentlig lenke på dette nettstedet uten personlige parametere.','Use a public link on this site without personal parameters.','请使用本站不含个人参数的公开链接。'));return null}}
 function body(){
  const link=publicContext();if(link===null)return null;
  if(organisationLink.value){
   try{const url=new URL(organisationLink.value);if(url.protocol!=='https:'||url.username||url.password)throw Error();}
   catch{organisationLink.setCustomValidity(t('Bruk en offentlig HTTPS-lenke.','Use a public HTTPS link.','请使用公开的 HTTPS 链接。'));form.reportValidity();return null;}
  }
  const projectPath=projectPaths[project.value];
  const rows=[t('Formål','Purpose','目的')+': '+purpose.selectedOptions[0].textContent];
  if(project.value)rows.push(t('Prosjekt','Project','项目')+': '+project.selectedOptions[0].textContent+(projectPath?' · '+location.origin+projectPath:''));
  if(organisation.value.trim())rows.push(t('Organisasjon','Organisation','组织')+': '+organisation.value.trim());
  if(organisationLink.value.trim())rows.push(t('Organisasjonslenke','Organisation link','组织链接')+': '+organisationLink.value.trim());
  if(times.value.trim())rows.push(timeLabel.split(' · ')[0]+': '+times.value.trim());
  if(name.value.trim())rows.push(t('Navn/alias','Name/alias','姓名/别名')+': '+name.value.trim());
  if(link)rows.push(t('Kontekst','Context','背景')+': '+link);
  return rows.join('\n')+'\n\n'+message.value;
 }

 function persist(){try{if(keep.checked)sessionStorage.setItem(KEY,JSON.stringify({purpose:purpose.value,project:project.value,organisation:organisation.value,organisationLink:organisationLink.value,times:times.value,name:name.value,message:message.value,context:context.value}));else sessionStorage.removeItem(KEY)}catch{status.textContent=t('Fanens lagring er utilgjengelig. Kladden er fortsatt i feltene; kopier den før du går videre.','Tab storage is unavailable. The draft remains in the fields; copy it before leaving.','标签页存储不可用。内容仍在输入框中，离开前请复制。')}}
 try{const d=JSON.parse(sessionStorage.getItem(KEY)||'null');if(d&&typeof d==='object'){if([...purpose.options].some(o=>o.value===d.purpose))purpose.value=d.purpose;if([...project.options].some(o=>o.value===d.project))project.value=d.project;for(const [n,v,max]of [[organisation,d.organisation,120],[organisationLink,d.organisationLink,300],[times,d.times,200],[name,d.name,120],[message,d.message,2000],[context,d.context,300]])if(typeof v==='string')n.value=v.slice(0,max);keep.checked=true}}catch{}
 form.addEventListener('input',()=>{context.setCustomValidity('');organisationLink.setCustomValidity('');persist()});keep.addEventListener('change',persist);
 form.addEventListener('submit',e=>{e.preventDefault();const text=body();if(text===null||!form.reportValidity())return;persist();const subject=t('Stemmen fra innsiden – ','The Voice From Inside – ','来自内部的声音 – ')+purpose.selectedOptions[0].textContent;location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);status.textContent=t('E-postutkastet er klargjort for e-postappen. Ingenting er bekreftet sendt. Kladden er beholdt her.','The draft is prepared for your email app. Nothing is confirmed sent. Your draft remains here.','已为邮件应用准备草稿，尚未确认发送。此处保留草稿。')});
 copy.addEventListener('click',async()=>{const text=body();if(text===null||!form.reportValidity())return;try{await navigator.clipboard.writeText(t('Til','To','收件人')+': '+recipient+'\n\n'+text);status.textContent=t('Utkast kopiert. Ingen melding er sendt.','Draft copied. No message sent.','已复制草稿，未发送邮件。')}catch{status.textContent=t('Kopiering er utilgjengelig. Marker og kopier teksten fra feltene.','Clipboard is unavailable. Select and copy the text from the fields.','无法使用剪贴板。请从输入框选中并复制文字。')}});
 clear.addEventListener('click',()=>{if(!confirm(t('Slette denne kontaktkladden?','Delete this contact draft?','删除此联系草稿？')))return;form.reset();context.value=originalContext;keep.checked=false;context.setCustomValidity('');organisationLink.setCustomValidity('');persist();status.textContent=t('Kladden er slettet.','Draft deleted.','草稿已删除。')});
})();
