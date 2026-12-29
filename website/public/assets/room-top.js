/* Felles topp for alle rommene. Rom, navn og knapper endres bare her. */
(()=>{'use strict';
const T=(nb,en,zh)=>({nb,en,zh});
// Sti: [side, navn, kort linje]. Første treff gjelder.
const ROOMS=[
 [/^\/dagbok\/|^\/en\/dagbok\//,'steel',T('Dagbok fra innsiden','Diary from Inside','狱中日记'),T('Innsatte forteller med egne ord','Prisoners tell it in their own words','囚犯用自己的话讲述')],
 [/^\/(en\/)?boken\//,'steel',T('Boken','The book','这本书'),T('Fengslene vest for loven','Prisons west of the law','法律以西的监狱')],
 [/^\/(en\/)?presse\//,'steel',T('Presse','Press','新闻'),T('Artiklene om fengsel og makt','Articles on prison and power','关于监狱与权力的文章')],
 [/^\/rom\/99-problemer\//,'steel',T('99 problemer','99 Problems','99个问题'),T('Boken innsatte skriver sammen','The book prisoners write together','囚犯共同写的书')],
 [/^\/rom\/inmaite\/|^\/(en\/)?(inmaite|klagehjelp|maite)\//,'steel',T('InmAIte','InmAIte','InmAIte'),T('Forstå vedtaket og skriv klage','Understand the decision and appeal','看懂决定，写申诉')],
 [/^\/soningshjelp\/|^\/en\/custody-support\/|^\/soningsplanlegger\/|^\/en\/sentence-planner\//,'steel',T('Soningshjelp','Custody support','服刑帮助'),T('Hjelp mens du soner','Help while you serve','服刑期间的帮助')],
 [/^\/(en\/)?rettsspeil\//,'steel',T('Rettsspeil','Legal Mirror','法律之镜'),T('Kilder og dokumentasjon til saken din','Sources and records for your case','案件的依据和记录')],
 [/^\/rom\/om-aktivismen\//,'steel',T('Om aktivismen','About the advocacy','关于倡导'),T('Hva vi vil endre, og hvorfor','What we want to change, and why','我们想改变什么，为什么')],
 [/^\/rom\/stott-fengselet\//,'steel',T('Støtt aktivismen','Support the advocacy','支持倡导'),T('Hjelp stemmene ut','Help the voices get out','帮助这些声音传出去')],
 [/^\/stem\//,'steel',T('Avstemningen','The vote','投票'),T('Hva bør endres i fengsel?','What should change in prison?','监狱应该改变什么？')],
 [/^\/norge-bak-muren\//,'steel',T('Norge bak muren','Norway behind the wall','高墙内的挪威'),T('Film og spørsmål om veien ut av fengsel','A film and questions about the way out','关于出狱之路的影片和问题')],
 [/^\/(en\/)?galleri-3d\//,'gold',T('Kunstrommet','The art room','艺术展厅'),T('Verkene i gullrammer','The works in gold frames','金色画框中的作品')],
 [/^\/(en\/)?kunstfellesskap\/verk\/|^\/en\/creative-community\/art\//,'gold',T('Verket','The artwork','作品'),T('Fra kunstfellesskapet','From the art community','来自艺术社区')],
 [/^\/kunstfellesskap\/|^\/en\/creative-community\//,'gold',T('Galleriet','The gallery','画廊'),T('Kunst skapt bak og forbi murene','Art made behind and beyond the walls','高墙内外的艺术创作')],
 [/^\/musikk\/|^\/en\/music\//,'gold',T('Musikk','Music','音乐'),T('Låter og tekster fra innsiden','Songs and lyrics from inside','来自狱中的歌曲和歌词')],
 [/^\/butikk\/|^\/en\/shop\//,'gold',T('Nettbutikk','Shop','网店'),T('Ta kunsten med deg','Take the art with you','把艺术带回家')],
 [/^\/originalverk\/|^\/en\/original-art\//,'gold',T('Originalverk','Original art','原作'),T('Ett verk, ett eksemplar','One work, one copy','一件作品，仅此一件')],
 [/^\/kunstner\/|^\/en\/artist\//,'gold',T('Kunstnerverkstedet','Artist workshop','艺术家工作室'),T('Lag og del kunst og musikk','Make and share art and music','创作并分享艺术和音乐')],
 [/^\/(en\/)?bidrag\//,'gold',T('Skapt fra innsiden','Made from inside','来自内部的创作'),T('Send inn og bidra','Submit work and take part','投稿和参与')],
 [/^\/(en\/)?collaborate\//,'gold',T('Kontakt','Contact','联系'),T('Samarbeid med oss','Work with us','与我们合作')],
 [/^\/rom\/om-galleriet\//,'gold',T('Om galleriet','About the gallery','关于画廊'),T('Hvem galleriet er for','Who the gallery is for','画廊为谁而设')],
 [/^\/rom\/stott-galleriet\//,'gold',T('Støtt galleriet','Support the gallery','支持画廊'),T('Hjelp kunsten videre','Help the art travel','帮助艺术走得更远')],
 [/^\/(en\/)?(juridisk-motvekt)\//,'steel',T('Juridisk motvekt','Legal counterweight','法律制衡'),T('Hjelp til å si imot','Help to push back','帮助你提出异议')],
 [/^\/(en\/)?(innsyn)\//,'steel',T('Krev innsyn','Request records','申请查阅'),T('Maler for egne dokumenter','Templates for your own records','查阅本人资料的模板')],
 [/^\/(en\/)?(analyse|analysis)\//,'steel',T('Analyse','Analysis','分析'),T('Velg hva du deler','Choose what you share','选择你要分享的内容')],
 [/^\/(en\/)?(analyseverksted)\//,'steel',T('Analyseverksted','Analysis workshop','分析工作台'),T('Hvert funn må ha en kilde','Every finding needs a source','每项发现都要有来源')],
 [/^\/(en\/)?(gjennomgang\/lagmannsrett)\//,'steel',T('Lagmannsrettene','Courts of appeal','上诉法院'),T('Hva tallene viser','What the figures show','数字说明了什么')],
 [/^\/(en\/)?(gjennomgang|review)\//,'steel',T('Gjennomgang','Overview','总览'),T('Alle deler samlet','All parts in one place','所有内容汇总')],
 [/^\/(en\/)?(stemmer)\//,'steel',T('Vitnesbyrd','Testimonies','证词'),T('Fortell hva du opplevde','Tell what you experienced','讲述你的经历')],
 [/^\/(en\/)?(advokatvalg|counsel-choice)\//,'steel',T('Advokatvalg','Choice of counsel','选择律师'),T('Ikke åpnet ennå','Not open yet','尚未开放')],
 [/^\/(en\/)?(advokatkonto|lawyer-account)\//,'steel',T('Advokatkonto','Legal account','律师账户'),T('Ikke åpnet ennå','Not open yet','尚未开放')],
 [/^\/(en\/)?(statistikk)\//,'steel',T('Besøk og deling','Visits and sharing','访问与分享'),T('Tall fra siden','Figures from the site','网站数据')],
 [/^\/(en\/)?(den-trojanske-hesten)\//,'steel',T('Den trojanske hesten','The Trojan horse','特洛伊木马'),T('Kompass','Compass','指南针')],
 [/^\/(en\/)?(samtaleregler|discussion-rules)\//,'steel',T('Samtaleregler','Discussion rules','讨论规则'),T('Slik snakker vi sammen','How we talk','我们如何交流')],
 [/^\/(en\/)?(feilrapport|report-an-error)\//,'steel',T('Meld en feil','Report an error','报告错误'),T('Si fra, så retter vi','Tell us and we fix it','告诉我们，我们来改')],
 [/^\/(en\/)?(verksted\/fellesskap|verksted\/community)\//,'gold',T('Fellesverkstedet','Community workshop','共创工作室'),T('Ikke åpnet ennå','Not open yet','尚未开放')],
 [/^\/(en\/)?(verksted)\//,'gold',T('Verkstedet','The workshop','工作室'),T('Gi det du vil endre, en form','Shape what you want to change','让你想改变的事成形')],
 [/^\/(en\/)?(forebygging-og-forum)\//,'gold',T('Forumet','The forum','论坛'),T('Noen å snakke med','Someone to talk to','有人可以倾诉')]
];
const path=location.pathname.endsWith('/')?location.pathname:location.pathname+'/';
const room=ROOMS.find(r=>r[0].test(path));
if(!room||document.querySelector('.room-top'))return;
const [,side,name,line]=room;
// Fengsel og galleri har hver sine knapper og blandes aldri.
const L=(nb,en,zh,href,hrefEn)=>({t:T(nb,en,zh),href,hrefEn});
const PRISON=[L('Dagboken','Diary','日记','/dagbok/','/en/dagbok/'),L('InmAIte','InmAIte','InmAIte','/rom/inmaite/'),L('99 problemer','99 Problems','99个问题','/rom/99-problemer/'),L('Om aktivismen','About','关于','/rom/om-aktivismen/'),L('Støtt','Support','支持','/rom/stott-fengselet/')];
const GALLERY=[L('Kunst','Art','美术','/kunstfellesskap/','/en/creative-community/'),L('Musikk','Music','音乐','/musikk/','/en/music/'),L('Send inn','Submit work','投稿','/bidrag/#send-inn','/en/bidrag/#send-inn'),L('Nettbutikk','Shop','网店','/kunstfellesskap/#shop','/en/creative-community/#shop'),L('Om galleriet','About','关于','/rom/om-galleriet/'),L('Støtt','Support','支持','/rom/stott-galleriet/')];
const INSIDE={inmaite:[L('Soningshjelp','Custody support','服刑帮助','/soningshjelp/','/en/custody-support/'),L('Rettsspeil','Legal Mirror','法律之镜','/rettsspeil/','/en/rettsspeil/')],artist:[L('Bidra','Contribute','参与','/verksted/fellesskap/#creative-studio'),L('3D','3D','3D','/galleri-3d/')]};
let tabs=side==='steel'?PRISON:GALLERY;
if(/inmaite|soningshjelp|custody-support|rettsspeil/.test(path))tabs=tabs.concat(INSIDE.inmaite);
if(/\/(kunstner|artist)\//.test(path))tabs=tabs.concat(INSIDE.artist);
const $=s=>document.querySelector(s);
const lang=()=>{const q=new URL(location.href).searchParams.get('lang'),h=document.documentElement.lang||'';return q==='zh-Hans'||h.startsWith('zh')?'zh':h.startsWith('en')?'en':'nb'};
const el=(tag,props)=>Object.assign(document.createElement(tag),props);
const top=el('div',{className:'room-top rt-'+side});top.setAttribute('translate','no');top.setAttribute('data-no-translate','');
const bar=el('div',{className:'rt-bar'}),home=el('a',{className:'rt-home',href:'/'}),title=el('div',{className:'rt-name'}),flags=el('div',{className:'rt-flags'}),nav=el('nav',{className:'rt-tabs'});
home.append(el('img',{src:'/assets/room-top-krone.png',alt:''}));
title.append(el('b'),el('span'));
for(const [code,label] of [['nb','Norsk bokmål'],['en','English'],['zh','简体中文']]){const b=el('button',{type:'button',onclick:()=>choose(code)});b.dataset.l=code;b.setAttribute('aria-label',label);b.title=label;flags.append(b)}
const all=el('div',{className:'rt-all',hidden:true});
const diaryEntry=/^\/(en\/)?dagbok\/(?!index\.html\/)[^/]+\//.test(path);
if(diaryEntry){
 top.classList.add('rt-entry');
 bar.append(home,el('a',{className:'rt-back'}),flags);
 top.append(bar);
}else{
 bar.append(home,title,flags);
 top.append(bar,nav,all);
}
// Språket byttes med sidens egne kontroller, så hvert rom virker som før.
function choose(code){
 const select=$('#sfi-language-select')||$('[data-primary-language]')||$('#language-select')||$('select#language');
 const want=select&&(select.id==='language'?{nb:'0',en:'1',zh:'2'}[code]:{nb:'no',en:'en',zh:'zh-Hans'}[code]);
 if(select&&[...select.options].some(o=>o.value===want)){select.value=want;select.dispatchEvent(new Event('change',{bubbles:true}));return setTimeout(draw,50)}
 const words={nb:['NO','Norsk'],en:['EN','English'],zh:['中文']}[code];
 const old=[...document.querySelectorAll('body>header a,body>header button,nav.bar.top button,.langs button,[data-rt-old] a,[data-rt-old] button')].find(x=>words.includes(x.textContent.trim()));
 if(old){old.click();return setTimeout(draw,50)}
 const url=new URL(location.href),alt=$('link[rel="alternate"][hreflang="'+(code==='en'?'en':'nb')+'"]')||$('link[rel="alternate"][hreflang="no"]');
 if(code==='zh')url.searchParams.set('lang','zh-Hans');else{url.searchParams.delete('lang');if(alt)url.pathname=new URL(alt.href).pathname;else if(code==='en')url.searchParams.set('lang','en')}
 location.assign(url.href)
}
function words(node,t){const [a,b]=t.split('InmAIte');node.textContent=a;if(b!==undefined){const w=el('span');w.append('Inm',el('em',{className:'rt-ai',textContent:'AI'}),'te');node.append(w,b)}}
function link(t,attrs){const a=el(attrs.href?'a':'button',attrs);words(a,t);if(!attrs.href)a.type='button';return a}
function href(tab,l){const h=l==='en'&&tab.hrefEn?tab.hrefEn:l==='en'&&tab.href.startsWith('/rom/')?tab.href+'?lang=en':tab.href;if(l!=='zh')return h;const u=new URL(h,location.origin);u.searchParams.set('lang','zh-Hans');return u.pathname+u.search+u.hash}
function draw(){
 // An entry with no English edition can still use the English menu.
 const l=diaryEntry && new URLSearchParams(location.search).get('lang')==='en'?'en':lang();
 words(title.firstChild,name[l]);title.lastChild.textContent=line[l];
 home.setAttribute('aria-label',{nb:'Til forsiden',en:'Front page',zh:'返回首页'}[l]);
 [...flags.querySelectorAll('[data-l]')].forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
 if(diaryEntry){
  const back=bar.querySelector('.rt-back');
  back.href=href(PRISON[0],l);
  back.textContent='← '+PRISON[0].t[l];
  home.href=href({href:'/',hrefEn:'/en/'},l);
  return;
 }
 nav.setAttribute('aria-label',name[l]);nav.replaceChildren();
 const parts=document.querySelectorAll('#diarymenu button');
 if(parts.length){
  // Norge bak muren: romdelene vises som knapper.
  const titles=[T('Filmen','The film','影片'),T('Hvem har ansvaret?','Who is responsible?','谁来负责？'),T('Spørsmål og svar','Questions and answers','问答')];
  const at=Math.max(0,['#film','#read','#ask'].indexOf(location.hash));
  parts.forEach((p,i)=>{const b=link(titles[i][l],{onclick:()=>{p.click();setTimeout(draw,50)}});if(i===at)b.setAttribute('aria-current','page');nav.append(b)});
  nav.append(link(PRISON[0].t[l],{href:'/dagbok/'}));
 }else for(const tab of tabs){
  const to=href(tab,l),a=link(tab.t[l],{href:to});
  const at=x=>{const u=new URL(x,location.origin);return path===u.pathname&&(!u.hash||location.hash===u.hash)};
  // En fane med #anker går foran fanen for hele siden.
  if(location.hash==='#delta'?tab.href.startsWith('/bidrag/'):at(to)&&(to.includes('#')||!tabs.some(x=>x!==tab&&href(x,l).includes('#')&&at(href(x,l)))))a.setAttribute('aria-current','page');
  nav.append(a)
 }
 // Alle sider på denne siden av huset, likt i alle rom.
 const more=[...(side==='steel'?PRISON:GALLERY),...(side==='steel'?[L('Juridisk motvekt','Legal counterweight','法律制衡','/juridisk-motvekt/'),...INSIDE.inmaite,L('Norge bak muren','Norway behind the wall','高墙内的挪威','/norge-bak-muren/'),L('Avstemningen','The vote','投票','/stem/')]:[L('Galleri 3D','3D gallery','3D画廊','/galleri-3d/'),L('Forumet','Forum','论坛','/forebygging-og-forum/#forum','/en/forebygging-og-forum/#forum'),L('Originalverk','Original art','原作','/originalverk/','/en/original-art/'),L('Kunstnerverkstedet','Artist workshop','艺术家工作室','/kunstner/','/en/artist/'),L('Skapt fra innsiden','Made from inside','来自内部的创作','/bidrag/','/en/bidrag/'),L('Kontakt','Contact','联系','/collaborate/','/en/collaborate/')])];
 all.replaceChildren(...more.map(x=>{const a=el('a',{href:href(x,l)});words(a,x.t[l]);return a}));
 const b=link({nb:'Alle sider',en:'All pages',zh:'所有页面'}[l],{onclick:()=>{all.hidden=!all.hidden;draw()}});b.setAttribute('aria-expanded',!all.hidden);nav.append(b);
 // På smal skjerm kan raden sveipes: vis det aktive rommet.
 const on=nav.querySelector('[aria-current]');
 if(nav.scrollWidth>nav.clientWidth+2){if(on)nav.scrollLeft+=on.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-on.offsetWidth)/2}
 const fade=()=>nav.classList.toggle('rt-more',nav.scrollLeft+nav.clientWidth<nav.scrollWidth-4);nav.onscroll=fade;fade();
}
function mount(){
 // Gamle topper skjules, men blir liggende så språkvalg og lyd virker.
 for(const old of document.querySelectorAll('body>header,header.wc-brand,header.focus-nav,nav.gallery-links,body>.top'))if(!old.matches('.sfi-header,.room-heading,.diary-reader-heading,.room-top'))old.setAttribute('data-rt-old','');
 const listen=$('[data-rt-old] .listen-room');
 const skip=$('body>a.skip,body>.sfi-skip,body>a[href="#main"]');
 if(skip)skip.after(top);else document.body.prepend(top);
 document.documentElement.classList.add('has-room-top');draw();
 // Lavere topp når man har bladd ned. To grenser, så den ikke blafrer.
 addEventListener('scroll',()=>{const small=top.classList.contains('rt-small');if(small?scrollY<20:scrollY>180)top.classList.toggle('rt-small',!small)},{passive:true});
 if(/^\/stem\//.test(path))document.documentElement.classList.add('rt-stem');
 if(listen){flags.prepend(listen);draw()}
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 addEventListener('hashchange',draw);
 // Den gamle menyen kan bygges etter at siden er lastet.
 setTimeout(draw,600);
}
if(/kunstfellesskap|butikk|shop|galleri-3d|creative-community|original/.test(path))document.documentElement.classList.add('kunst-rolig');
if(side==='gold'){document.documentElement.classList.add('kunst');document.head.append(el('link',{rel:'stylesheet',href:'/assets/galleri-kunst.css'}))}
if(!document.querySelector('link[data-room-top]')){const css=el('link',{rel:'stylesheet',href:'/assets/room-top.css',onload:mount});css.dataset.roomTop='';document.head.append(css)}
})();
