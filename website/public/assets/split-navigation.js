/* One world per content-room menu; direction changes return through the homepage. Editorial content remains intact. */
(()=>{'use strict';
 const header=document.querySelector('[data-site-navigation]');
 const en=location.pathname.startsWith('/en/');
 function locale(){return new URL(location.href).searchParams.get('lang')==='zh-Hans'||document.documentElement.lang.startsWith('zh')?'zh':en?'en':'no'}
 function paintNavigation(){const l=locale();document.querySelectorAll('[data-nav-'+l+']').forEach(x=>{const text=x.getAttribute('data-nav-'+l);if(x.textContent!==text)x.textContent=text});}
 function placeDirectionMenu(){if(header)document.documentElement.style.setProperty('--direction-panel-top',Math.max(8,Math.min(header.getBoundingClientRect().bottom+8,innerHeight-240))+'px')}
 document.querySelectorAll('[data-direction-menu]').forEach(d=>d.addEventListener('toggle',placeDirectionMenu));addEventListener('resize',placeDirectionMenu);placeDirectionMenu();
 const direction=window.SFIDirection?.current||document.body.dataset.siteDirection;
 // The public reading pages use the same five direct links as the homepage.
 if(header && /^\/(?:en\/)?(?:dagbok|boken|kunstner|artist|collaborate|om-oss|about|inmaite|klagehjelp|rettsspeil)(?:\/|$)/.test(location.pathname)){
  const nav = header.querySelector('nav');
  if(!nav) return;
  const language = locale();
  const index = {no:0,en:1,zh:2}[language];
  const dictionary = [
   ['Dagboken','Diary','日记','/dagbok/','/en/dagbok/'],
   ['Galleriet','The Gallery','画廊','/kunstfellesskap/','/en/creative-community/'],
   ['InmAIte','InmAIte','InmAIte','/rom/inmaite/','/rom/inmaite/?lang=en'],
   ['Fellesskapet','Community','互助社区','/kunstfellesskap/#forum','/en/creative-community/#forum'],
   ['Boken','Book','书籍','/rom/99-problemer/','/rom/99-problemer/?lang=en']
  ];
  const list = document.createElement('ul');
  for(const item of dictionary){
   const link = document.createElement('a');
   const target = new URL(item[language==='en'?4:3],location.origin);
   if(language==='zh') target.searchParams.set('lang','zh-Hans');
   link.href = target.href;
   link.textContent = item[index];
   if(location.pathname.startsWith('/dagbok/') && item[3]==='/dagbok/' ||
      location.pathname.startsWith('/en/dagbok/') && item[4]==='/en/dagbok/') link.setAttribute('aria-current','location');
   const entry = document.createElement('li');
   entry.append(link);
   list.append(entry);
  }
  header.dataset.compactNavigation = 'true';
  nav.replaceChildren(list);
  nav.setAttribute('aria-label',['Hovedmeny','Main menu','主菜单'][index]);
  const brand = header.querySelector('.sfi-brand > span:last-child');
  if(brand) brand.textContent = ['Forsiden','Home','首页'][index];
  const toggle = header.querySelector('[data-menu-toggle]');
  if(toggle) toggle.textContent = ['Meny','Menu','菜单'][index];
  return;
 }
 if(header&&!['story','art','main'].includes(direction)){
  const nav=header.querySelector('nav');if(nav){const home=document.createElement('a');home.href=window.SFIDirection?.home()||(en?'/en/#top':'/#top');home.textContent=window.SFIDirection?.homeLabel()||(en?'Home · choose direction':'Hovedside · velg retning');home.dataset.changeDirection='home';nav.replaceChildren(home);}
 }
 if(header&&['story','art'].includes(direction)){
  const nav=header.querySelector('nav');if(!nav)return;
  const small=matchMedia('(max-width:780px)'),hover=matchMedia('(hover:hover) and (pointer:fine)');
  const text=(labels)=>labels[({no:0,en:1,zh:2})[locale()]];
  const words=(el,labels)=>{['No','En','Zh'].forEach((l,i)=>el.dataset['nav'+l]=labels[i]);el.textContent=text(labels);return el};
  const node=(tag,cls,labels)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(labels)words(el,labels);return el};
  const target=(no,english)=>{const url=new URL(en?(english||'/en'+no):no,location.origin);if(locale()==='zh')url.searchParams.set('lang','zh-Hans');return url};
  const labels={home:['Hovedside · bytt retning','Home · change direction','主页 · 更换方向'],map:['Romkart','Room map','房间地图'],back:['Tilbake','Back','返回'],close:['Lukk menyen','Close menu','关闭菜单'],here:['Du er her','You are here','您在这里'],task:['Oppgave','Task','任务'],documents:['Du trenger','You need','所需材料'],action:['Handling','Action','操作'],status:['Status','Status','当前状态'],open:['Åpne rommet','Open room','打开房间'],choose:['Velg et rom. Du kan gå rett til innholdet uten å spille filmen.','Choose a room. You can open the content without playing the film.','选择房间，无需播放影片即可打开内容。']};
  const worlds={story:['Stemmen','The Voice','声音'],art:['Fra innsiden','From Inside','来自内部']};
  const descriptions={story:['Dagbok, bok, kilder og juridiske verktøy.','Diary, book, sources and legal tools.','日记、书籍、资料与法律工具。'],art:['Kunst, musikk, litteratur og fellesskap.','Art, music, literature and community.','艺术、音乐、文学与社区。']};
  const groups=[];
  const item=(id,path,english,title,task,docs,status,action)=>({id,path,english,title,task,docs,status,action:action||labels.open});
  const group=(id,world,title,description,items)=>{const g={id,world,title,description,items};groups.push(g);return g};
  const reading=['Publiserte originaltekster.','Published original texts.','已发表的原文。'];
  const readDocs=['Ingen dokumenter eller innlogging nødvendig.','No documents or sign-in required.','无需文件或登录。'];
  group('story-home','story',['Stemmen — hovedside','The Voice — main page','声音——主页'],descriptions.story,[item('story-home','/fengslene-vest-for-loven/',null,worlds.story,descriptions.story,readDocs,reading)]);
  const diaryItems = [
    [14, "/dagbok/hit-men-ikke-lenger/", "260146", "Hit, men ikke lenger", "Hit, men ikke lenger (Norwegian)", "Hit, men ikke lenger（挪威语）", "/dagbok/hit-men-ikke-lenger/"],
    [12, "/dagbok/pa-rastgarden/", "260294", "På rastgården", "På rastgården", "På rastgården"],
    [2, "/dagbok/alarmen/", "250418", "Alarmen!", "Alarmen!", "警报！"],
    [1, "/dagbok/2026-11-12-svar-til-regionen/", "260146", "Svaret mitt til regionen", "My response to the region", "我对地区管理部门的回应"],
    [3, "/dagbok/2026-11-11-o-dog/", "260146", "O-Dog", "O-Dog", "O-Dog"],
    [4, "/dagbok/2026-11-09-vi-krever-svar/", "260146", "Vi krever svar!", "We demand answers!", "我们要求答复！"],
    [5, "/dagbok/2026-11-07-gi-joe/", "260146", "G.I. Joe", "G.I. Joe", "G.I. Joe"],
    [6, "/dagbok/fem-minutter-i-skolegangen/", "250418", "Fem minutter i skolegangen", "Five minutes in the school corridor", "学校走廊里的五分钟"],
    [13, "/boken/normalitetsprinsippet/", "260146", "Normalitetsprinsippet", "The principle of normality", "Normalitetsprinsippet"],
    [7, "/dagbok/trening/", "260146", "Kampsportutstyr · 500 fights", "Martial arts equipment · 500 fights", "500 fights"],
    [8, "/dagbok/nar-dorene-til-kunnskapen-stenges/", "260146", "Når dørene til kunnskapen stenges", "When the doors to knowledge close", "当知识之门关闭时"],
    [9, "/dagbok/skoleplassen/", "260146", "Skolebenken", "The school desk", "10月22日"],
    [10, "/dagbok/treningsbeltet/", "260146", "Treningsbeltet", "The lifting belt", "强大到在挪威监狱中被禁止"],
    [0, "/dagbok/fanger-til-gjenbruk/", "260146", "Fanger til gjenbruk", "Prisoners for Reuse", "被重复利用的囚犯"],
    [11, "/dagbok/lar-bak-murene/", "260146", "LAR bak murene", "LAR behind the walls", "监狱围墙内的替代治疗——当药物成为货币"]
  ].map(([id,path,number,no,english,zh,readingPath])=>item('diary-'+id,path,readingPath,[`Innsatt ${number} · ${no}`,`Inmate ${number} · ${english}`,`囚犯 ${number} · ${zh}`],['Les den publiserte dagbokteksten.','Read the published diary entry.','阅读已发表的日记。'],readDocs,reading));
  group('diary','story',['Dagbok fra innsiden','Diary from Inside','来自内部的日记'],['Tekster og skribenter, med siste publiserte tekster.','Entries and writers, including recent publications.','文章与作者，包括近期发表的内容。'],[item('diary-index','/dagbok/',null,['Alle dagboktekster','All diary entries','全部日记'],['Finn en publisert tekst.','Find a published entry.','查找已发表的文章。'],readDocs,reading),...diaryItems]);
  group('press','story',['Fri presse','Free press','新闻自由'],['Saker, kildebrev og originale dokumenter.','Stories, source letters and original documents.','报道、资料信函与原始文件。'],[item('press','/presse/',null,['Fri presse','Free press','新闻自由'],['Les kildegrunnlaget og de publiserte originalene.','Read the sources and published originals.','阅读资料与已发表的原件。'],readDocs,['Originaldokumenter med bevarte sladdinger.','Original documents with redactions preserved.','保留遮盖信息的原始文件。'])]);
  group('book','story',['Boken','The book','书籍'],['Bokinngang og de publiserte kapitlene.','Book introduction and published chapters.','书籍介绍与已发表的章节。'],[item('book','/boken/',null,['Om boken','About the book','关于本书'],['Se bokprosjektet og velg kapittel.','Explore the book project and choose a chapter.','了解书籍项目并选择章节。'],readDocs,reading),...[['9','Kroppen på gulvet','The Body on the Floor','地板上的身体'],['10','Samme rett til å bli hørt','The Same Right to Be Heard','同样的表达权利'],['11','Fanger til gjenbruk','Prisoners for reuse','被重复利用的囚犯']].map(([n,no,en,zh])=>item('chapter-'+n,'/kapittel-'+n+'/',null,[`Kapittel ${n} · ${no}`,`Chapter ${n} · ${en}`,`第${n}章 · ${zh}`],['Les kapittelet.','Read the chapter.','阅读章节。'],readDocs,reading))]);
  const localStatus=['Lokal arbeidskopi og utkast. Ingen automatisk innsending eller operativ juridisk KI.','Local working copy and drafts. No automatic submission or operational legal AI.','本地工作副本与草稿，不会自动提交，也未启用法律人工智能服务。'];
  const caseDocs=['Vedtak eller brev, saksnummer, faktiske mottaksdatoer og relevante vedlegg. Kontroller mot originalen.','Decision or letter, case reference, actual receipt dates and relevant attachments. Check against the original.','决定或信函、案件编号、实际接收日期与相关附件。请核对原件。'];
  group('legal','story',['Juridisk hjelp','Legal help','法律帮助'],['inmAIte, ferdige innsynskrav og Rettspeilet.','inmAIte, access-request templates and Justice Mirror.','inmAIte、查阅申请模板与正义之镜。'],[
   item('legal-home','/juridisk-motvekt/',null,['Oversikt over juridiske verktøy','Legal tools overview','法律工具概览'],['Velg verktøy etter oppgaven.','Choose a tool for your task.','按任务选择工具。'],readDocs,['Oversikt med driftsstatus. Ingen innsending fra menyen.','Overview with service status. This menu submits nothing.','带服务状态的概览，此菜单不会提交任何内容。']),
   item('custody-support','/soningshjelp/','/en/custody-support/',['Soningshjelp','Custody support','服刑支持'],['Finn hjelp ut fra din egen situasjon.','Find help for your situation.','根据个人情况寻找帮助。'],readDocs,['Forbered og skriv ut ditt eget brev.','Prepare and print your own letter.','准备并打印自己的信件。']),
   item('inmaite','/inmaite/',null,['inmAIte — dokumenter og utkast','inmAIte — documents and drafts','inmAIte——文件与草稿'],['Ordne dokumenter, kontroller datoer og arbeid med eget utkast.','Organise documents, check dates and work on your draft.','整理文件、核对日期并准备自己的草稿。'],caseDocs,localStatus),
   item('access','/innsyn/',null,['Ferdige innsynskrav','Access-request templates','查阅申请模板'],['Velg og last ned en innsynsmal.','Choose and download an access-request template.','选择并下载查阅申请模板。'],['Riktig enhet, tidsrom og opplysninger som gjør forespørselen avgrenset.','The correct agency, date range and enough detail to define the request.','正确的机构、时间范围与界定请求所需的信息。'],['Nedlastbare maler. Fyll ut og send selv til riktig mottaker.','Downloadable templates. Complete and send them yourself to the correct recipient.','可下载的模板。请自行填写并发送至正确收件方。'],['Åpne malene','Open templates','打开模板']),
   item('mirror','/rettsspeil/',null,['Rettspeilet','Justice Mirror','正义之镜'],['Finn kildegrunnlag, gjennomgang og tilgjengelige arbeidsflater.','Find sources, review information and available workspaces.','查找资料、审查信息与可用工作区。'],['Les dokumenterte kilder og status for den enkelte funksjonen.','Read the documented sources and the status of each feature.','阅读有记录的资料与各功能状态。'],['Kilde- og prosjektoversikt. Faglig vurdering er ikke bekreftet gjennom menyen.','Source and project overview. This menu does not confirm professional review.','资料与项目概览。此菜单不表示已完成专业审查。']),
   item('complaint','/inmaite/#complaint',null,['Klagehjelp','Complaint assistance','申诉帮助'],['Forbered, les gjennom og eksporter eget klageutkast.','Prepare, review and export your complaint draft.','准备、检查并导出申诉草稿。'],caseDocs,localStatus,['Åpne klageutkast','Open complaint draft','打开申诉草稿'])
  ]);
  const institutionGroups=[['custody',['Fengsel og tilsyn','Prison and oversight','监狱与监督'],[['Kriminalomsorgen','Correctional Service','惩教署'],['Tilsynsrådet','Supervisory board','监督委员会']]],['welfare',['Velferd og barn','Welfare and children','福利与儿童'],[['NAV','NAV','NAV'],['Barnevern','Child welfare','儿童福利']]],['review',['Klage og kontroll','Complaints and review','申诉与审查'],[['Statsforvalteren','County Governor','郡长'],['Sivilombudet','Parliamentary Ombud','议会监察专员']]]];
  for(const [id,title,names]of institutionGroups)group('institution-'+id,'story',title,['Finn sakstypen din og se hva du trenger til utkastet.','Find your case area and see what you need for your draft.','查找案件领域并查看起草所需材料。'],names.map((name,i)=>({...item(id+'-'+i,'/inmaite/#step-case',null,name,['Velg dette området i inmAIte, og kontroller riktig organ og fremgangsmåte.','Select this area in inmAIte and verify the correct authority and procedure.','在inmAIte中选择此领域，并核对正确机关与程序。'],caseDocs,localStatus,['Åpne og velg område','Open and choose area','打开并选择领域']),noCurrent:true})));
  group('community','art',['Forebygging og ettervern','Prevention and aftercare','预防与后续支持'],['Skaping, tilhørighet og fellesskap.','Creativity, belonging and community.','创作、归属感与社区。'],[item('community','/forebygging-og-forum/',null,['Forebygging og ettervern','Prevention and aftercare','预防与后续支持'],descriptions.art,readDocs,['Offentlig informasjon. Forumstatus står ved hvert område.','Public information. Each area states its forum status.','公开信息。各区域标明论坛状态。'])]);
  group('gallery','art',['Billedkunst og galleri','Visual art and gallery','视觉艺术与画廊'],['Verk, kunstnere og frivillige gallerirom.','Artworks, artists and optional gallery rooms.','作品、艺术家与可选画廊空间。'],[
   item('gallery-home','/kunstsamfunnet/','/en/art-community/',['Kunstfellesskapet','The art community','艺术社区'],['Åpne kunstfellesskapets oversikt.','Open the art community overview.','打开艺术社区概览。'],readDocs,['Offentlig oversikt.','Public overview.','公开概览。']),
   item('all-art','/kunstfellesskap/','/en/creative-community/',['Alle verk','All artworks','全部作品'],['Finn og åpne et verk i den statiske oversikten.','Find and open an artwork in the static overview.','在静态概览中查找并打开作品。'],readDocs,['Originalverk og offentlig kreditering. Ingen automatisk miniatyrvelging.','Original works and public credits. No automatic thumbnail selection.','原作与公开署名，不会自动选择缩略图。']),
   item('exhibitions','/galleri-3d/#utstillinger',null,['Utstillinger','Exhibitions','展览'],['Velg en utstilling på galleriveggen.','Choose an exhibition on the gallery wall.','在展墙上选择展览。'],readDocs,['Utstillingene kan åpnes i bildeoversikten.','You can open exhibitions in the image overview.','您可以在图片概览中打开各个展览。'],['Velg utstilling','Choose an exhibition','选择展览']),
   item('artists','/kunstner/','/en/artist/',['Kunstnere','Artists','艺术家'],['Åpne kunstnerinngangen; velg en faktisk profil fra et verk.','Open the artist entry; choose an actual profile from an artwork.','打开艺术家入口；从作品中选择实际档案。'],readDocs,['Bare tilgjengelige publiserte profiler kan vises.','Only available published profiles can be displayed.','仅显示已有的已发布档案。']),
   item('gallery-room','/galleri-3d/',null,['Gallerirom og valgfri 3D/VR','Gallery room and optional 3D/VR','画廊空间与可选3D/VR'],['Velg bildeoversikt eller et frivillig rom der enheten støtter det.','Choose the image overview or an optional room where supported by your device.','选择图片概览，或在设备支持时选择可选空间。'],readDocs,['Statisk reserve finnes. XR avhenger av enhet og støtte.','A static fallback is available. XR depends on device support.','提供静态备用视图，XR取决于设备支持。']),
   item('rights','/kunstfellesskap/#rettigheter','/en/creative-community/#rettigheter',['Om galleriet og rettigheter','About the gallery and rights','关于画廊与权利'],['Les forskjellen på original, opptak og reproduksjon.','Read the distinction between original, recording and reproduction.','了解原作、记录与复制品的区别。'],readDocs,['Rettigheter må avklares for hver konkret bruk.','Rights must be established for each specific use.','每种具体用途均须确认权利。'])
  ]);
  group('music','art',['Musikk','Music','音乐'],['Musikk og kreativt samarbeid.','Music and creative collaboration.','音乐与创意合作。'],[item('music','/musikk/','/en/music/',['Musikk','Music','音乐'],['Se tilgjengelig musikk og oppgitt tjenestestatus.','See available music and the stated service status.','查看可用音乐与所标明的服务状态。'],readDocs,['Innsending er ikke åpnet. Lokal kladd er ikke sendt.','Submissions are not open. A local draft has not been submitted.','尚未开放提交。本地草稿不代表已发送。'])]);
  group('literature','art',['Litteratur','Literature','文学'],['Publiserte tekster, utdrag og skribenter.','Published texts, excerpts and writers.','已发表的文章、节选与作者。'],[item('literature','/litteratur/','/en/literature/',['Litteratur','Literature','文学'],['Finn en offentlig tekst og fortsett til originalens leseflate.','Find a public text and continue to its original reading page.','查找公开文章并前往原文阅读页。'],readDocs,reading)]);
  group('shop','art',['Kunst og klær','Art and clothing','艺术与服装'],['Produktskisser, verk og faktisk tilgjengelighet.','Product studies, artworks and actual availability.','产品草图、作品与实际供应情况。'],[item('shop','/butikk/','/en/shop/',['Kunst og klær','Art and clothing','艺术与服装'],['Se produkter og tilgjengelighet, eller lag en uforpliktende forespørsel.','See products and availability, or prepare a non-binding enquiry.','查看产品与供应情况，或准备无约束力的咨询。'],readDocs,['Produkters pris, rettighet og bestillingsstatus må leses ved produktet.','Read each product’s price, rights and order status on its page.','请在产品页查看价格、权利与订购状态。'])]);
  group('forums','art',['Forum','Forums','论坛'],['Adskilte områder med tydelig driftsstatus.','Separate areas with clear service status.','分开的区域并明确标示服务状态。'],[['forum-innsatte',['Innsattforum · under utvikling','Prisoner forum · in development','囚犯论坛 · 开发中']],['forum-parorende',['Pårørendeforum · under utvikling','Family forum · in development','家属论坛 · 开发中']]].map(([id,title])=>item(id,'/forebygging-og-forum/#'+id,null,title,['Les om det valgte forumområdet.','Read about the selected forum area.','了解所选论坛区域。'],readDocs,['Under utvikling. Menyen åpner ikke konto, posting eller moderering.','In development. This menu does not enable accounts, posting or moderation.','开发中。此菜单不会启用账户、发帖或管理功能。'])));
  group('participate','art',['Bidra og samarbeide','Contribute and collaborate','贡献与合作'],['Egne bidrag, kontakt og samarbeid.','Your contributions, contact and collaboration.','个人贡献、联系与合作。'],[
   item('contribute','/bidrag/',null,['Bidra','Contribute','贡献'],['Se bidragsvalg og faktisk innsendingsstatus.','See contribution options and actual submission status.','查看贡献方式与实际提交状态。'],['Eget verk og avklarte rettigheter; ikke legg private saksdokumenter i offentlige bidrag.','Your own work and cleared rights; do not put private case documents in public contributions.','请使用自有且权利明确的作品，不要将私人案件文件放入公开贡献。'],['Les aktuell status på siden. Lokal kladd eller e-postutkast er ikke en leveringskvittering.','Read the current page status. A local or email draft is not a delivery receipt.','请查看页面当前状态。本地或电子邮件草稿不是送达回执。']),
   item('collaborate','/collaborate/',null,['Kontakt og samarbeid','Contact and collaboration','联系与合作'],['Finn kontaktvalg og forbered et konkret forslag.','Find contact options and prepare a specific proposal.','查找联系方式并准备具体建议。'],readDocs,['Kontaktutkast åpner egen e-postapp; ingen bekreftet sending fra menyen.','Contact drafts open your email app; this menu does not confirm sending.','联系草稿会打开电子邮件应用，此菜单不会确认已发送。'])
  ]);
  const ownGroups=groups.filter(g=>g.world===direction);
  const ownGroup=id=>ownGroups.find(g=>g.id===id);
  const all=ownGroups.flatMap(g=>g.items.map(i=>({g,i,url:target(i.path,i.english)})));
  const current=all.find(x=>!x.i.noCurrent&&x.url.pathname===location.pathname&&x.url.hash===location.hash)||all.find(x=>!x.i.noCurrent&&x.url.pathname===location.pathname&&!x.url.hash);
  const ul=node('ul'),li=node('li','split-page-navigation'),menu=node('details'),summary=node('summary'),panel=node('ul','split-page-links');
  menu.dataset.sectionMenu=direction;panel.dataset.roomMap='';panel.id='sfi-room-map';
  summary.append(words(node('span'),worlds[direction]));if(current){const here=node('small','split-current-room');here.append(words(node('span'),labels.here),document.createTextNode(' · '),words(node('span'),current.g.title));summary.append(here)}
  summary.setAttribute('aria-controls',panel.id);menu.append(summary,panel);li.append(menu);ul.append(li);nav.replaceChildren(ul);nav.dataset.splitMenu=direction;nav.setAttribute('aria-label',text(labels.map));header.dataset.splitNavigation='ready';
  const toolbar=node('li','split-menu-toolbar'),back=node('button','split-menu-back',labels.close),crumb=node('span','split-menu-crumb',labels.map),content=node('li','split-menu-content'),languages=node('li','split-menu-languages');
  back.type='button';
  const home=words(node('a','split-menu-home'),labels.home);
  home.href=target('/','/en/').href+'#top';home.dataset.changeDirection='home';
  toolbar.append(back,crumb,home);panel.append(toolbar,content,languages);
  for(const [value,flag,label]of [['no','🇳🇴','Norsk'],['zh-Hans','🇨🇳','简体中文'],['en','🇬🇧','English']]){const button=node('button');button.type='button';button.setAttribute('aria-label',label);button.lang=value;button.dataset.menuLocale=value;const flagSpan=node('span');flagSpan.textContent=flag;flagSpan.setAttribute('aria-hidden','true');const name=node('small');name.textContent=label;button.append(flagSpan,name);if(value===({no:'no',en:'en',zh:'zh-Hans'})[locale()])button.setAttribute('aria-current','true');button.addEventListener('click',()=>{save();window.SFISelectLanguage?.(value)});languages.append(button)}
  const storageKey='sfi-room-map-v1:'+direction+':'+locale();let state={view:'root',group:null,selected:null,scrolls:{}};
  // Old menus stored both worlds under either direction's key. Never restore an opposite-world room.
  try{
   const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');
   const g=saved&&ownGroup(saved.group);
   if(saved&&['root','group','detail'].includes(saved.view)&&(saved.view==='root'||g)){
    state.view=saved.view;state.group=state.view==='root'?null:g.id;
    state.selected=g?.items.some(i=>i.id===saved.selected)?saved.selected:null;
    if(saved.scrolls&&typeof saved.scrolls==='object')for(const [k,value]of Object.entries(saved.scrolls)){
     const allowed=k==='root:'||ownGroups.some(g=>k==='group:'+g.id||k==='detail:'+g.id);
     if(allowed&&Number.isFinite(value)&&value>=0)state.scrolls[k]=Math.min(value,10000000);
    }
   }
  }catch{}
  const key=()=>state.view+':'+(state.group||'');
  function persist(){try{sessionStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
  function save(){
   // Closing or replacing a menu level must not record a hidden offset.
   if(menu.open)state.scrolls[key()]=content.scrollTop;
   persist();
  }
  function activeLink(a,i){const url=target(i.path,i.english);a.href=url.href;if(current?.i.id===i.id)a.setAttribute('aria-current','page');return a}
  function showDetail(g,i){state.selected=i.id;const box=node('section','split-menu-explanation');box.dataset.explanation=i.id;const heading=words(node('h3'),i.title);heading.tabIndex=-1;box.append(heading);const dl=node('dl');for(const [k,value]of [['task',i.task],['documents',i.docs],['status',i.status]])dl.append(words(node('dt'),labels[k]),words(node('dd'),value));const action=activeLink(words(node('a','split-menu-action'),i.action),i);const actionTerm=words(node('dt'),labels.action),actionValue=node('dd');actionValue.append(action);dl.append(actionTerm,actionValue);box.append(dl);return box}
  let itemPinned=false,previewTimer=0;
  function cancelPreview(){clearTimeout(previewTimer)}
  function bindItemPreview(button,g,item){
   let lastX=0;
   function schedule(event){
    if(!hover.matches||small.matches||event.pointerType==='touch'||itemPinned)return;
    lastX=event.clientX;
    cancelPreview();
    previewTimer=setTimeout(()=>{
     if(menu.open&&button.isConnected&&!itemPinned&&!content.querySelector('.split-menu-explanation')?.contains(document.activeElement))
      selectItem(g,item,false);
    },250);
   }
   button.addEventListener('pointerenter',schedule);
   button.addEventListener('pointermove',event=>{
    // Crossing several rows diagonally is transit. A settled pointer previews its row.
    if(Math.abs(event.clientX-lastX)>=4)schedule(event);
   });
   button.addEventListener('pointerleave',cancelPreview);
  }
  function render(focus=false,returnId=null){
   cancelPreview();content.replaceChildren();panel.dataset.view=state.view;words(back,state.view==='root'?labels.close:labels.back);const g=ownGroup(state.group);words(crumb,g&&state.view!=='root'?g.title:labels.map);
   if(state.view==='root'||!g){state.view='root';panel.dataset.view='root';const intro=words(node('p','split-map-intro'),labels.choose),worldsEl=node('div','split-map-worlds');content.append(intro,worldsEl);for(const world of [direction]){const section=node('section','split-map-world');section.dataset.world=world;const heading=words(node('h2'),worlds[world]);heading.tabIndex=-1;section.append(heading,words(node('p','split-map-description'),descriptions[world]));const list=node('ul','split-map-rooms');for(const entry of ownGroups){const row=node('li'),button=node('button','split-room-choice');button.type='button';button.dataset.roomGroup=entry.id;button.setAttribute('aria-controls',panel.id);button.append(words(node('strong'),entry.title),words(node('span'),entry.description));if(current?.g.id===entry.id){button.setAttribute('aria-current','location');button.append(words(node('small','split-you-are-here'),labels.here))}button.addEventListener('click',()=>openGroup(entry,true));row.append(button);list.append(row)}section.append(list);worldsEl.append(section)}}
   else{const layout=node('div','split-menu-layout'),list=node('ul','split-room-actions'),selected=g.items.find(i=>i.id===state.selected)||g.items[0];state.selected=selected.id;const listRegion=node('section','split-menu-list'),groupHeading=words(node('h2'),g.title);groupHeading.tabIndex=-1;listRegion.append(groupHeading,words(node('p','split-map-description'),g.description),list);for(const i of g.items){const row=node('li'),button=node('button','split-action-choice',i.title);button.type='button';button.dataset.roomItem=i.id;button.setAttribute('aria-pressed',String(i.id===state.selected));if(current?.i.id===i.id)button.setAttribute('aria-current','page');button.addEventListener('click',()=>selectItem(g,i,true));bindItemPreview(button,g,i);button.addEventListener('focus',()=>{if(!small.matches)selectItem(g,i,false)});row.append(button);list.append(row)}layout.append(listRegion,showDetail(g,selected));content.append(layout);if(state.view==='detail'&&small.matches)listRegion.hidden=true;}
   requestAnimationFrame(()=>{content.scrollTop=Number(state.scrolls[key()])||0;if(returnId){content.querySelector('[data-room-group="'+returnId+'"], [data-room-item="'+returnId+'"]')?.focus({preventScroll:true})}else if(focus){(content.querySelector(state.view==='detail'?'.split-menu-explanation h3':'h2')||back).focus({preventScroll:true})}});
  }
  function openGroup(g,user){if(!g||!ownGroup(g.id))return;itemPinned=false;save();state.view='group';state.group=g.id;state.selected=current?.g.id===g.id?current.i.id:g.items[0].id;pinned=!!user||pinned;render(user);persist()}
  function selectItem(g,i,user){if(!g||!ownGroup(g.id)||!g.items.includes(i))return;if(!small.matches){if(user){itemPinned=true;pinned=true;cancelPreview()}if(state.selected===i.id)return;state.selected=i.id;content.querySelectorAll('[data-room-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.roomItem===i.id)));content.querySelector('.split-menu-explanation')?.replaceWith(showDetail(g,i));save();return}if(!user)return;save();state.view='detail';state.selected=i.id;pinned=true;render(true);persist()}
  let pinned=false,openTimer=0,closeTimer=0;
  function setOpen(open){clearTimeout(openTimer);clearTimeout(closeTimer);if(!open){itemPinned=false;cancelPreview();save()}menu.open=open;if(open){header.removeAttribute('data-scroll-hidden');requestAnimationFrame(()=>{document.documentElement.style.setProperty('--split-menu-top',Math.ceil(summary.getBoundingClientRect().bottom)+'px');content.scrollTop=Number(state.scrolls[key()])||0})}else pinned=false;summary.setAttribute('aria-expanded',String(open))}
  function goBack(){if(state.view==='detail'){const selected=state.selected;save();state.view='group';render(false,selected);persist()}else if(state.view==='group'){const old=state.group;save();state.view='root';state.group=null;state.selected=null;render(false,old);persist()}else{setOpen(false);summary.focus({preventScroll:true})}}
  back.addEventListener('click',goBack);summary.addEventListener('click',event=>{event.preventDefault();if(menu.open&&!pinned){pinned=true;setOpen(true)}else{pinned=!menu.open;setOpen(!menu.open)}});
  summary.addEventListener('pointerenter',event=>{if(hover.matches&&event.pointerType!=='touch'&&!menu.open)openTimer=setTimeout(()=>setOpen(true),250)});
  menu.addEventListener('pointerenter',()=>clearTimeout(closeTimer));menu.addEventListener('pointerleave',event=>{clearTimeout(openTimer);if(hover.matches&&event.pointerType!=='touch'&&!pinned&&!menu.contains(document.activeElement))closeTimer=setTimeout(()=>setOpen(false),300)});
  menu.addEventListener('focusin',()=>{clearTimeout(closeTimer);header.removeAttribute('data-scroll-hidden')});
  menu.addEventListener('toggle',()=>{summary.setAttribute('aria-expanded',String(menu.open));if(!menu.open)save()});
  menu.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){event.preventDefault();event.stopImmediatePropagation();goBack()}});
  document.addEventListener('click',event=>{if(menu.open&&!event.composedPath().includes(menu))setOpen(false)});
  panel.addEventListener('click',event=>{if(event.target.closest('a'))setOpen(false)});
  small.addEventListener('change',()=>{save();if(!small.matches&&state.view==='detail')state.view='group';render();if(menu.open)setOpen(true)});addEventListener('pagehide',save);addEventListener('pageshow',()=>{render();if(menu.open)setOpen(true)});addEventListener('resize',()=>{if(menu.open)document.documentElement.style.setProperty('--split-menu-top',Math.ceil(summary.getBoundingClientRect().bottom)+'px')});
  render();persist();summary.setAttribute('aria-expanded','false');
 }

 paintNavigation();document.addEventListener('change',e=>{if(e.target.matches('[data-sj-language],[data-opening-language]'))queueMicrotask(paintNavigation)});new MutationObserver(paintNavigation).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('#sfi-navigation details[open]').forEach(d=>d.removeAttribute('open'))});
})();

/* Load the public-source Roomguide pilot only in content rooms, never over film. */
(()=>{
 'use strict';
 function start(){
  if(document.querySelector('[data-compact-navigation]') || !['story','art'].includes(document.body?.dataset.siteDirection)){
   window.SFIRoomGuide?.destroy();return;
  }
  if(window.SFIRoomGuide){window.SFIRoomGuide.destroy();window.SFIRoomGuide.init();return}
  if(window.__sfiRoomGuideLoading)return;
  window.__sfiRoomGuideLoading=true;
  const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/room-guide.css';document.head.append(css);
  const script=document.createElement('script');script.src='/assets/room-guide.js';
  script.onload=()=>{window.__sfiRoomGuideLoading=false;window.SFIRoomGuide?.init()};
  script.onerror=()=>{window.__sfiRoomGuideLoading=false};document.head.append(script);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 addEventListener('routechange',start);addEventListener('premium:routechange',start);
})();
