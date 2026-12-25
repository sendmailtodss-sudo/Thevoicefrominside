import {keyboard} from './soningshjelp-tastatur.mjs';
import {groups, handbook} from './soningshjelp-handbook.mjs';
import {practical} from './soningshjelp-praktisk.mjs';
import {chapterOptions} from './soningshjelp-brevvalg.mjs';
import {saveLetters} from './assets/inmaite/letters.mjs';

// Each entry leads directly to selectable sentences. Numbers are handbook pages.
export const categories = [
  [['NAV, penger og bolig','NAV, money and housing','NAV、经济和住房'],['nav','housing','debt-pause','debt-advice',402,'digital-id','authorisation']],
  [['Helse og rus','Health and substance use','健康与成瘾'],['treatment','provider',175,274]],
  [['Barn, besøk og telefon','Children, visits and calls','孩子、探视和电话'],[360,220,'child-nav','child-private',239,'visitor',387]],
  [['Ansvarsgruppe og løslatelse','Support meetings and release','协调会议与出狱'],['meeting',385,375,465,'network','wayback',519,422]],
  [['Før og under soning','Before and during prison','入狱前与服刑期间'],[83,153,163,115,371,339]],
  [['Klage, kontroll og innsyn','Complaints, searches and records','申诉、检查和查阅档案'],['complaint',168,189,178,210,141,124,472,508]],
  [['Flytting, fotlenke og avbrudd','Transfer, tagging and breaks','转监、电子脚环与暂停服刑'],[296,292,303,320,282,329,345,287]],
  [['Varetekt, dom og advokat','Remand, sentences and legal help','羁押、判决与法律援助'],[33,37,45,61,67,101,'legal-aid','jussbuss',394,524]]
];
const chapters = groups.flatMap(group => group.chapters.map(ch => ({...ch,film:group.film})));
export function entry(id) {
  const related = {nav:449,treatment:261,jussbuss:512}[id];
  if (related) {
    const source = entry(related);
    const task = practical[id];
    const additions = source.options.filter(row=>!task.options.some(other=>other[0]===row[0]));
    return {...source,...task,options:[...task.options,...additions]};
  }
  if (typeof id === 'string') return practical[id];
  const ch = chapters.find(c => c.page === id);
  return {...ch, ...chapterOptions[ch.title[0]]};
}
export function confirmationFor(recipient) {
  return /^(Kontaktbetjenten|Fengselet|Kriminalomsorgen|Barneansvarlig i fengselet|Besøksansvarlig i fengselet|Bergen fengsel,)|\bfengsel$/iu.test(recipient.trim())
    ? 'Ta kontakt med meg direkte og la meg bekrefte at det er jeg som har sendt brevet, og at innholdet stemmer. Gi meg svaret direkte.'
    : '';
}
const types = [
  ['Ønske','Request','请求','Jeg ber om hjelp med følgende.'],
  ['Spørsmål','Question','咨询','Kan dere forklare hvilke muligheter jeg har og hvordan jeg går frem?'],
  ['Krav','Formal request','正式要求','Jeg ber om at dere tar stilling til kravet mitt og gir meg en skriftlig begrunnelse.'],
  ['Klage','Complaint','申诉','Jeg klager på avgjørelsen eller forholdet beskrevet nedenfor og ber om ny vurdering.']
];
const grounds = [
  ['Viktige opplysninger mangler','Important information is missing','遗漏重要信息','Jeg mener at viktige opplysninger mangler. Jeg ber om å få supplere saken før den vurderes på nytt.'],
  ['Jeg er uenig i vurderingen','I disagree with the assessment','我不同意评估结果','Jeg er uenig i vurderingen og ber om at dere vurderer min situasjon individuelt.'],
  ['Jeg forstår ikke begrunnelsen','I do not understand the reasons','我不理解理由','Jeg forstår ikke begrunnelsen. Forklar hva dere har lagt vekt på og hvilke regler dere har brukt.']
];
export function makeLetter(item, type, selections, people = [], reasons = []) {
  const paragraphs = [item === practical.complaint || (type===0 && item===practical.meeting) ? '' : types[type][3], ...reasons.map(i=>grounds[i][3]), ...selections.map(i=>item.options[i][3]),
    ...people.map(i=>item.participants[i][3])];
  if (people.length) paragraphs.push('Avklar med meg hvem som skal inviteres og hva som kan deles før dere tar kontakt.');
  paragraphs.push('Gi meg gjerne beskjed om hvem som følger opp, og om dere trenger noe mer fra meg.');
  return {title:types[type][0]+' – '+item.title[0], body:paragraphs.filter(Boolean).join('\n\n')};
}
export function deliveryNote(sender, helper, recipient, title, date) {
  const line = '____________________________';
  return {title:'Tillatelse til å levere ett brev',paragraphs:[
    'Til: '+(recipient.trim()||line),
    'Fra: '+(sender.trim()||line),
    'Brev: '+title+' · '+date,
    'Jeg gir '+(helper.trim()||line)+' tillatelse til å levere det vedlagte brevet uendret én gang til mottakeren ovenfor.',
    'Tillatelsen gjelder bare levering. Den gir ingen rett til å representere meg, be om innsyn, endre brevet eller motta svar på mine vegne. Den opphører når brevet er levert.',
    'Kontakt meg direkte for å bekrefte at brevet er mitt. Gi bekreftelse på mottak og svar direkte til meg.',
    'Dato og underskrift: '+line
  ]};
}
function el(tag, text = '', cls = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(text, act, cls) {
  const b = el('button',text,cls);
  b.type = 'button';
  b.addEventListener('click',act);
  return b;
}
export function startChoices(view, index, extended) {
  const t = (...strings) => strings[index];
  const root = el('div','','choices');
  view.append(root);
  let category, id, item, selected, people, reasons, kind, name = '', destination, customBody;
  function screen(title, back) {
    root.replaceChildren();
    if (back) root.append(button(t('← Tilbake','← Back','← 返回'),back,'plain'));
    const heading = el('h2',title);
    heading.tabIndex = -1;
    root.append(heading);
    if (back || category) {
      heading.focus({preventScroll:true});
      requestAnimationFrame(()=>{if(root.isConnected)view.scrollIntoView({block:'start'});});
    }
  }
  function menu(items,choose) {
    const grid = el('div','','pick-grid');
    items.forEach(([label,key])=>grid.append(button(label,()=>choose(key),'pick')));
    root.append(grid);
  }
  function home() {
    screen(t('Hva trenger du hjelp med?','What do you need help with?','你需要什么帮助？'));
    menu(categories.map(c=>[c[0][index],c]), c => { category=c; subtopics(); });
  }
  function subtopics() {
    screen(category[0][index],home);
    menu(category[1].map(key=>[entry(key).title[index],key]), key => {
      id=key; item=entry(key); destination=item.recipient; selected=[]; people=[]; reasons=[];
      kind=key==='complaint'?3:0; customBody=undefined; options();
    });
  }
  function checks(label,items,values,changed) {
    const group=el('fieldset');
    group.append(el('legend',label));
    items.forEach((row,i)=>{
      const option=el('label','','option');
      const box=el('input');
      box.type='checkbox'; box.checked=values.includes(i);
      box.onchange=()=>{
        if (box.checked) values.push(i);
        else values.splice(values.indexOf(i),1);
        customBody=undefined;
        changed();
      };
      option.append(box,el('span',row[index]));group.append(option);
    });
    root.append(group);
  }
  function options() {
    screen(item.title[index],subtopics);
    const isComplaint=id==='complaint';
    const next=button(isComplaint?t('Neste →','Next →','下一步 →'):t('Velg brevtype →','Choose letter type →','选择信件类型 →'),isComplaint?complaint:chooseType,'primary next');
    const update=()=>{ next.disabled=!selected.length; };
    checks(t('Velg ett eller flere svar','Choose one or more','可多选'),item.options,selected,update);
    if (item.participants) checks(t('Hvem vil du ha med? (valgfritt)','Who should attend? (optional)','希望谁参加？（可选）'),item.participants,people,update);
    update(); root.append(next);
    if (item.advice) {
      const more=el('details');
      more.append(el('summary',t('Kort forklart og video','Explanation and video','简明说明和视频')),el('p',item.advice[index]));
      const film=button(t('Se kort film om temaet','Watch topic video','观看主题短片'),()=>{
        const v=el('video');
        v.controls=true; v.playsInline=true; v.setAttribute('aria-label',item.title[index]);
        const path='/assets/inmaite/'+item.film+'-'+['nb','en','zh'][index];
        const track=el('track');track.kind='captions';track.srclang=['nb','en','zh-Hans'][index];
        track.default=true;track.src=path+'.vtt';v.append(track);v.src=path+'.mp4';
        film.replaceWith(v); v.play().catch(()=>{});
      });
      const link=el('a',t('Kilde · Jussbuss, side ','Source · Jussbuss, page ','来源 · Jussbuss，第 ')+item.page+' (PDF)');
      link.href=handbook+'#page='+item.page;link.target='_blank';link.rel='noreferrer';
      if (location.protocol==='file:') {
        more.querySelector('summary').textContent=t('Kort forklart','Explanation','简明说明');
      } else more.append(film,link);
      root.append(more);
      more.ontoggle=()=>{if(!more.open) more.querySelector('video')?.pause();};
    }
  }
  function chooseType() {
    screen(t('Hva vil du sende?','What would you like to send?','你想发送什么？'),options);
    root.append(el('p',item.title[index],'progress'));
    menu(types.map((row,i)=>[row[index],i]),i=>{
      if(kind!==i) {customBody=undefined;reasons=[];}
      kind=i;
      if(kind===3) complaint();else preview();
    });
  }
  function complaint() {
    screen(t('Hvorfor klager du?','Why are you complaining?','为什么申诉？'),id==='complaint'?options:chooseType);
    const next=button(t('Se klagen →','Review complaint →','查看申诉 →'),preview,'primary next');
    checks(t('Velg det som passer','Choose what applies','选择适用项'),grounds,reasons,()=>{next.disabled=!reasons.length;});
    next.disabled=!reasons.length;root.append(next);
  }

  function preview() {
    screen(t('Se over brevet','Review the letter','核对信件'),kind===3?complaint:chooseType);
    const draft=makeLetter(item,kind,selected,people,reasons);
    const address=el('label','','field');
    address.append(el('span',t('Til · sjekk mottaker','To · check recipient','收件人 · 请核对')));
    const list=el('select');
    const recipients=[item.recipient,'Kontaktbetjenten','Fengselet','NAV','Helsetjenesten i fengselet','Barneansvarlig i fengselet','Advokat','Kriminalomsorgen','Kommunen'];
    for (const r of new Set(recipients)) list.add(new Option(r,r));
    if (confirmationFor(item.recipient)) {
      list.add(new Option('Bergen fengsel · Dokumentsenter','Bergen fengsel, Dokumentsenter, Postboks 694, 4302 Sandnes'));
      recipients.push(list.lastChild.value);
    }
    list.add(new Option(t('Fyll ut på papir','Fill in on paper','打印后填写'),''));
    list.add(new Option(t('Annen mottaker','Other recipient','其他收件人'),'custom'));
    list.value=destination && !recipients.includes(destination)?'custom':destination;
    const manual=el('input');manual.autocomplete='off';manual.maxLength=180;
    manual.hidden=list.value!=='custom';manual.value=manual.hidden?'':destination;
    manual.setAttribute('aria-label',list.lastChild.textContent);
    manual.oninput=()=>{destination=manual.value;};
    const pad=keyboard(manual,index,list.lastChild.textContent);pad.hidden=manual.hidden;
    list.onchange=()=>{
      manual.hidden=list.value!=='custom';
      pad.hidden=manual.hidden;
      destination=manual.hidden?list.value:manual.value;
    };
    address.append(list);root.append(address,manual,pad);
    const letter=el('article','','paper');
    const body=el('p',customBody??draft.body);
    letter.lang='nb';letter.append(el('h3',draft.title),body);
    const confirmation=el('p');
    function updateConfirmation() {
      confirmation.textContent=confirmationFor(destination);
      confirmation.hidden=!confirmation.textContent;
    }
    manual.addEventListener('input',updateConfirmation);
    list.addEventListener('change',updateConfirmation);
    updateConfirmation();
    letter.append(confirmation);
    const edit=el('details');
    edit.append(el('summary',t('Endre brevet','Edit letter','修改信件')));
    function field(label,control,value,update) {
      const wrapper=el('label','','field');
      control.autocomplete='off';control.value=value;control.oninput=()=>update(control.value);
      wrapper.append(el('span',label),control);edit.append(wrapper);
    }
    const author=el('input');author.maxLength=100;
    const nameLabel=el('label','','field sender');
    nameLabel.append(el('span',t('Ditt navn (valgfritt)','Your name (optional)','你的姓名（可选）')),author);
    author.autocomplete='off';author.value=name;author.spellcheck=false;
    author.oninput=()=>{name=author.value;};
    root.append(nameLabel,keyboard(author,index,t('Navn','Name','姓名')));
    const text=el('textarea');text.rows=10;text.lang='nb';
    field(t('Brevtekst','Letter in Norwegian','挪威语信件'),text,body.textContent,v=>{body.textContent=customBody=v;});
    const signature=el('p',name?'Med vennlig hilsen\n'+name:'');
    author.addEventListener('input',()=>{signature.textContent=name?'Med vennlig hilsen\n'+name:'';});
    letter.append(signature);root.append(letter,edit);
    const date=new Date().toLocaleDateString('nb-NO');
    const delivery=el('label','','option');
    const viaHelper=el('input');viaHelper.type='checkbox';
    delivery.append(viaHelper,el('span',t('Noen leverer for meg','Someone will deliver for me','请他人代交')));
    const helperBlock=el('section');
    const helper=el('input');helper.autocomplete='off';helper.maxLength=100;helper.spellcheck=false;
    const helperLabel=el('label','','field');
    const label=t('Hjelperens navn','Helper’s name','代交人姓名');
    helperLabel.append(el('span',label),helper);
    const note=el('article','','paper');note.lang='nb';
    helperBlock.append(helperLabel,keyboard(helper,index,label),el('p',t(
      'Fyll inn navn og mottaker før du signerer begge ark. Gi dem til en du stoler på. Den som får PDF-en, kan lese brevet.',
      'Fill in both names and the recipient before signing both pages. Give them to someone you trust. Anyone with the PDF can read the letter.',
      '签署两页前请填写双方姓名和收件人。仅交给可信的人，持有 PDF 的人可以阅读信件。'),'note'),note);
    helperBlock.hidden=true;
    root.append(delivery,helperBlock);
    const cover=()=>deliveryNote(name,helper.value,destination,draft.title,date);
    function sheet(doc){
      const out=el('article');out.lang='nb';
      out.append(el('h2',doc.title),...doc.paragraphs.filter(Boolean).map(p=>el('p',p)));
      return out;
    }
    function updateNote(){
      helperBlock.hidden=!viaHelper.checked;
      note.replaceChildren();
      if(viaHelper.checked) note.append(sheet(cover()));
    }
    for (const control of [author,helper,manual]) control.addEventListener('input',updateNote);
    viaHelper.addEventListener('change',updateNote);
    list.addEventListener('change',updateNote);
    const pages=()=>{
      const doc={title:draft.title,paragraphs:['Til: '+(destination.trim()||'_____________________'),
        'Dato: '+date,body.textContent,confirmation.textContent,'Med vennlig hilsen\n'+(name.trim()||'_____________________'),'Underskrift: _____________________']};
      return viaHelper.checked?[doc,cover()]:[doc];
    };
    const status=el('p','','progress');status.setAttribute('role','status');
    const actions=el('div','','deliver');
    const print=button(t('Skriv ut','Print','打印'),()=>{
      document.querySelector('#printout').replaceChildren(...pages().map(sheet));
      window.print();
    },'primary');
    const pdf=button(t('Lagre PDF','Save PDF','保存 PDF'),async()=>{
      pdf.disabled=true;
      try {
        await saveLetters(pages(),'brev');
        status.textContent=t('PDF laget. Brevet er ikke sendt.','PDF created. Not sent.','PDF 已生成，请自行提交。');
      } catch {
        status.textContent=t('Kunne ikke lagre. Prøv utskrift.','Save failed. Try printing.','保存失败，请尝试打印。');
      } finally {pdf.disabled=false;}
    });
    actions.append(print,pdf);
    if (navigator.share) actions.append(button(t('Del brevet …','Share letter …','分享信件…'),async()=>{
      const docs=pages();
      try {
        await navigator.share({title:docs[0].title,text:docs.flatMap(doc=>[doc.title,...doc.paragraphs]).join('\n\n')});
        status.textContent=t('Sjekk leveringen i appen du valgte.','Check delivery in the selected app.','请在所选应用中检查是否发送成功。');
      } catch(error) {
        if(error.name!=='AbortError')status.textContent=t('Deling er sperret. Prøv utskrift.','Sharing blocked. Try printing.','无法分享，请尝试打印。');
      }
    }));
    if (kind===3) root.append(el('p',t('Legg ved vedtaket eller beskriv hendelsen på papir. Sjekk klagefrist og mottaker.','Attach the decision or describe the incident on paper. Check the deadline and recipient.','请附上决定书或在纸上说明事件，并核对申诉期限和收件人。'),'note'));
    root.append(el('p',t('Ikke sendt. Signer og lever på papir, eller bruk mottakerens sikre kanal.','Not sent. Sign and hand in on paper or use the recipient’s secure service.','尚未发送。请签名后递交纸质版，或使用收件人的安全渠道。'),'note'),actions,status);
    if (id==='nav'||id===449) {
      const nav=el('a',t('Åpne NAV for økonomisk sosialhjelp','Open NAV for financial assistance','前往 NAV 申请经济援助'));
      nav.href='https://www.nav.no/okonomisk-sosialhjelp';nav.target='_blank';nav.rel='noreferrer';
      root.append(nav);
    }
    const help=el('details');
    help.append(el('summary',t('Kan du ikke sende selv?','Unable to send?','无法自行提交？')),
      el('p',t('Du kan vise denne beskjeden til en ansatt uten å vise brevet.','Show this message to staff without revealing your letter.','可向工作人员出示以下挪威语说明，无需展示信件。')));
    const show=button(t('Vis bare beskjeden','Show message only','仅显示说明'),()=>{
      const dialog=el('dialog','','delivery-help');
      document.querySelector('#printout').replaceChildren();
      const message=el('p','Jeg trenger hjelp til å skrive ut, signere og levere et brev til riktig mottaker. Hvordan kan jeg gjøre det privat og få bekreftelse på at det er mottatt?');
      message.lang='nb';
      dialog.append(message,button(t('Tilbake til brevet','Back to letter','返回信件'),()=>dialog.close(),'primary'));
      dialog.onclose=()=>dialog.remove();
      root.append(dialog);dialog.showModal();
    });
    help.append(show);root.append(help);
    root.append(button(t('Lag et nytt brev','New letter','新建信件'),home,'plain'));
    const extra=el('details');
    extra.append(el('summary',t('Flere brevvalg','More letter options','更多信件选项')),
      button(t('Flere brev samtidig eller fullmakt','Multiple letters or authorisation','多封信或授权书'),extended));
    root.append(extra);
  }
  home();
}
