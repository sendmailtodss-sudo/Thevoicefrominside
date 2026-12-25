(()=>{'use strict';async function init(){
 const initialUrl=new URL(location.href);let catalog=null;
 try{if(!window.ExperienceCollections)await import('/experience-collections.js')}catch{}
 try{const response=await fetch('/galleri-3d/catalog.json',{credentials:'same-origin'});if(response.ok){const data=await response.json();if(Array.isArray(data.items)){catalog=data.items.filter(x=>x&&typeof x.id==='string'&&x.name?.no&&x.name?.en&&typeof x.image==='string'&&x.image.startsWith('/')&&typeof x.thumbnail==='string'&&x.thumbnail.startsWith('/'));const books=Array.isArray(window.BookArt)?window.BookArt:[];if(catalog.length)window.GalleryArt=catalog.map(x=>{const book=books.find(b=>Number.isInteger(x.page)&&b.page===x.page);return book?{...book,id:x.id,src:x.thumbnail,full:x.image,artistId:x.artistId,artistName:x.artistName}:{id:x.id,src:x.thumbnail,full:x.image,no:x.name.no,en:x.name.en,tagNo:'Redaksjonell illustrasjon',tagEn:'Editorial illustration',editorial:true,previewAuthorized:x.previewAuthorized===true,artistName:x.artistName||'Innsatt 260146'};});}}}catch{}if(!catalog?.length){catalog=null;window.GalleryArt=Array.isArray(window.BookArt)?window.BookArt.filter(x=>x&&x.src&&x.full&&Number.isInteger(x.page)):[];}window.PremiumGallery.init(document);history.replaceState(null,'',initialUrl);
 const host=document.querySelector('#immersive-gallery');if(!host)return;
 const ui=value=>window.SFITranslate?.(value)||value;
 const en=location.pathname.startsWith('/en/'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let room=null;
 const lang=new URL(location.href).searchParams.get('lang')==='zh-Hans'?'zh':en?'en':'no';
 const text=(no,en,zh)=>lang==='zh'?zh:lang==='en'?en:no;
 const credit = item => (item.artistName || 'Innsatt 260146').replace(/^Innsatt /,text('Innsatt ','Inmate ','服刑人员 '));
 if(lang==='zh'){
  document.querySelector('.focus-nav nav a:last-child').textContent='画廊';
  document.querySelector('h1').textContent='画廊';
  host.setAttribute('aria-label','画廊');
 }
 const style=document.createElement('link');style.rel='stylesheet';style.href='/gallery-wall.css';document.head.append(style);
 const wall=document.createElement('section');wall.className='gallery-wall';wall.setAttribute('aria-label',text('Gallerivegg','Gallery wall','画廊展墙'));
 const rail=document.createElement('nav');rail.className='gallery-wall-rail';rail.setAttribute('aria-label',text('Galleri','Gallery','画廊'));
 const pictures=document.createElement('div');pictures.className='gallery-wall-pictures';
 const all=document.createElement('button');all.type='button';all.textContent=text('Alle verk','All works','全部作品');
 const artist=document.createElement('select');artist.setAttribute('aria-label',text('Velg kunstnernummer','Select artist number','选择艺术家编号'));artist.add(new Option(text('Alle kunstnere','All artists','全部艺术家'),''));
 for(const [id,name] of new Map((catalog||[]).map(x=>[x.artistId,x.artistName])))if(id)artist.add(new Option(name,id));
 const featured=window.PremiumGallery.featuredIds;
 const themes=window.ExperienceCollections?.galleryThemes?.(text)||[];
 const scope=document.createElement('select');
 scope.id='utstillinger';
 scope.setAttribute('aria-label',text('Velg utstilling','Choose an exhibition','选择展览'));
 scope.add(new Option(text('Utvalgte verk','Featured works','精选作品'),'featured'));
 scope.add(new Option(text('Hele samlingen','Complete collection','全部藏品'),'all'));
 for(const theme of themes)scope.add(new Option(theme[3],theme[0]));
 const bookWorks=window.BookArt||[];
 let activeScope='featured';
 const collectionLabel=document.createElement('p');
 collectionLabel.className='gw-collection-count';
 collectionLabel.setAttribute('role','status');
 const about=document.createElement('button');about.type='button';about.textContent=text('Om kunstneren','About the artist','关于艺术家');
 const overview=document.createElement('button');overview.type='button';overview.textContent=text('Bildeoversikt og søk','Image overview and search','图片概览与搜索');
 const dialog=document.createElement('dialog');dialog.className='gallery-wall-about';const paragraph=document.createElement('p');paragraph.textContent=text('Kunstnerens egen presentasjonstekst er ennå ikke levert. Verkene er kreditert Innsatt 260146.','The artist’s own statement has not yet been supplied. The works are credited to Innsatt 260146.','艺术家尚未提供个人介绍。这些作品署名为 Innsatt 260146。');const close=document.createElement('button');close.type='button';close.textContent=text('Lukk','Close','关闭');close.addEventListener('click',()=>dialog.close());dialog.append(paragraph,close);document.body.append(dialog);about.addEventListener('click',()=>dialog.showModal());
 const contentNotice=document.createElement('dialog');
 contentNotice.className='gallery-wall-about';
 const noticeTitle=document.createElement('h2');noticeTitle.id='gw-content-title';
 noticeTitle.textContent=text('Før du går inn','Before you enter','进入前');
 contentNotice.setAttribute('aria-labelledby',noticeTitle.id);
 const noteCopy=document.createElement('p');noteCopy.textContent=window.ExperienceCollections?.galleryContentNote?.(text)||'';
 const enterTheme=document.createElement('button'),cancelTheme=document.createElement('button');
 enterTheme.type=cancelTheme.type='button';
 enterTheme.textContent=text('Gå inn i utstillingen','Enter the exhibition','进入展览');
 cancelTheme.textContent=text('Tilbake til de andre rommene','Return to the other rooms','返回其他展览');
 contentNotice.append(noticeTitle,noteCopy,enterTheme,cancelTheme);document.body.append(contentNotice);
 const languageLink=document.querySelector('[data-gallery-language]');
 function writeContext(id,view){
  const url=new URL(location.href);
  for(const [key,value] of [['exhibition',activeScope==='featured'?null:activeScope],['artist',artist.value],['art',id],['view',view]]){
   if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
  }
  history.replaceState(history.state,'',url);
  if(languageLink)languageLink.href=(en?'/galleri-3d/':'/en/galleri-3d/')+url.search+url.hash;
 }
 function selectedWorks(){
  const works=catalog||[];
  const selected=activeScope==='featured'
   ?featured.map(id=>works.find(item=>item.id===id)).filter(Boolean)
   :activeScope==='all'?works:bookWorks.filter(item=>item.tagNo===activeScope)
      .map(book=>works.find(item=>item.page===book.page)).filter(Boolean);
  return selected.filter(item=>!artist.value||item.artistId===artist.value);
 }
 function wallButton(id){return Array.from(pictures.querySelectorAll('button')).find(item=>item.dataset.artId===id)}
 function openWallArtwork(item,trigger){
  if(!item)return false;
  const overviewWasHidden=host.hidden;
  const onClose=id=>{
   host.hidden=overviewWasHidden;wall.hidden=false;writeContext(id,'2d');
   const target=wallButton(id)||trigger||scope;
   target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  return host.openGalleryArtwork?.(item.id,trigger||wallButton(item.id)||scope,{ids:selectedWorks().map(x=>x.id),onClose});
 }
 function paint(){
  const works=selectedWorks();pictures.replaceChildren();
  for(const item of works){
   const figure=document.createElement('figure'),open=document.createElement('button');
   const image=document.createElement('img'),caption=document.createElement('figcaption');
   const name=en?item.name.en:item.name.no;
   open.type='button';open.dataset.artId=item.id;open.setAttribute('aria-label',text('Åpne ','Open ','打开 ')+name);
   image.src=item.thumbnail;image.alt=name;image.loading='lazy';open.append(image);caption.textContent=name+' · '+credit(item);
   open.addEventListener('click',()=>openWallArtwork(item,open));figure.append(open,caption);pictures.append(figure);
  }
  collectionLabel.textContent=scope.selectedOptions[0].text+' · '+text(works.length+' verk',works.length+(works.length===1?' artwork':' artworks'),works.length+' 件作品');
  host.setGalleryCollection?.(!catalog||activeScope==='all'&&!artist.value?null:works.map(item=>item.id));
 }
 function chooseScope(value){
  activeScope=value;scope.value=value;paint();writeContext(null,null);
 }
 let afterConsent=null;
 function askConsent(after){
  afterConsent=after;scope.value=activeScope;contentNotice.showModal();cancelTheme.focus();
 }
 enterTheme.addEventListener('click',()=>{const follow=afterConsent;afterConsent=null;contentNotice.close();chooseScope('Mennesket');if(follow)follow();else scope.focus()});
 cancelTheme.addEventListener('click',()=>contentNotice.close());
 contentNotice.addEventListener('close',()=>{if(afterConsent){afterConsent=null;scope.focus()}});
 scope.addEventListener('change',()=>{
  if(scope.value==='Mennesket'){askConsent(()=>scope.focus());return}
  chooseScope(scope.value);
 });
 artist.addEventListener('change',()=>{paint();writeContext(null,null)});
 all.addEventListener('click',()=>{artist.value='';chooseScope('all');host.hidden=true;wall.hidden=false});
 overview.addEventListener('click',()=>{host.hidden=!host.hidden;overview.setAttribute('aria-expanded',String(!host.hidden));if(!host.hidden)host.querySelector('input[type=search]')?.focus()});
 overview.setAttribute('aria-controls',host.id);overview.setAttribute('aria-expanded','false');
 rail.append(scope,all,artist,about,overview,collectionLabel);wall.append(rail,pictures);host.before(wall);host.hidden=true;
 const desired=initialUrl.searchParams.get('exhibition');
 if(desired&&Array.from(scope.options).some(option=>option.value===desired)&&desired!=='Mennesket')activeScope=desired;
 const requestedArtist=initialUrl.searchParams.get('artist');
 if(Array.from(artist.options).some(option=>option.value===requestedArtist))artist.value=requestedArtist;
 if(initialUrl.searchParams.has('art')&&!desired&&!selectedWorks().some(item=>item.id===initialUrl.searchParams.get('art')))activeScope='all';
 scope.value=activeScope;paint();history.replaceState(history.state,'',initialUrl);
 if(languageLink)languageLink.href=(en?'/galleri-3d/':'/en/galleri-3d/')+initialUrl.search+initialUrl.hash;
 const button=document.createElement('button');button.type='button';button.className='gw-enter';button.textContent=text('Se i 3D','View in 3D','3D 展厅');rail.append(button);
 for (const [path, label] of [
  [en ? '/en/collaborate/' : '/collaborate/', text('Kontakt og samarbeid','Contact and collaboration','联系与合作')],
  [en ? '/en/creative-community/#rettigheter' : '/kunstfellesskap/#rettigheter', text('Om galleriet','About the gallery','关于画廊')]
 ]) {
  const link = document.createElement('a');
  const destination = new URL(path, location.origin);
  if (lang === 'zh') destination.searchParams.set('lang','zh-Hans');
  link.href = destination.href;
  link.textContent = label;
  rail.append(link);
 }
 const options=document.createElement('details');
 options.className='wall-options';
 const summary=document.createElement('summary');
 summary.textContent=text('Flere valg','More options','更多选项');
 const choices=document.createElement('div');
 choices.append(scope,artist,all,about,...rail.querySelectorAll('a'));
 options.append(summary,choices);
 rail.append(button,options,collectionLabel);
 const note=document.createElement('p');note.className='gw-note';note.setAttribute('role','status');wall.append(note);
 const unavailable=text('Gallerirommet kunne ikke lastes. Bruk bildeoversikten og søket nedenfor.','The gallery room could not load. Use the image overview and search below.','画廊空间暂时无法加载。请使用下方的图片概览与搜索。');
 const update=()=>{if(reduced.matches&&room){room.destroy();room=null}button.hidden=!catalog;button.disabled=reduced.matches;all.disabled=scope.disabled=artist.disabled=about.disabled=!catalog;note.textContent=!catalog?unavailable:reduced.matches?text('Redusert bevegelse er valgt. Galleriveggen er statisk.','Reduced motion is enabled. The gallery wall is static.','已启用减少动态效果。展墙保持静止。'):'';if(!catalog){wall.hidden=false;host.hidden=false}};update();reduced.addEventListener('change',update);
 const enter=async()=>{if(reduced.matches||!catalog||button.disabled)return;button.disabled=true;try{
  const {createRoom}=await import('/gallery-webgl.mjs');if(reduced.matches){update();return}if(!catalog)throw Error('catalog unavailable');
  const items=selectedWorks().map(x=>({id:x.id,no:x.name.no,en:x.name.en,src:x.thumbnail,full:x.image,page:x.page,artistName:x.artistName}));
  if(!items.length)throw Error('empty catalog');
  const requested=new URLSearchParams(location.search).get('art');
  const initialIndex=Math.max(0,items.findIndex(x=>x.id===requested));
  const exit=selected=>{
   room=null;host.hidden=true;wall.hidden=false;button.hidden=false;button.disabled=reduced.matches;
   const id=selected?.id||requested;
   writeContext(id,'2d');const target=wallButton(id)||button;target.focus();
  };
  room=createRoom(host,items,{en,initialIndex,onExit:exit,onOpen:item=>{
   room.destroy();openWallArtwork(item,wallButton(item.id));
  }});
  host.hidden=true;wall.hidden=true;button.hidden=false;note.textContent='';
  const exitButton=host.previousElementSibling?.querySelector('.gw-exit');if(exitButton)exitButton.textContent=text('Bildeoversikt','Image overview','图片概览');
  writeContext(items[initialIndex].id,'3d');
  } catch {
   button.disabled=reduced.matches;
   wall.hidden=false;
   host.hidden=true;
   note.textContent=unavailable;
   const id=new URL(location.href).searchParams.get('art');
   const item=selectedWorks().find(work=>work.id===id);
   writeContext(id,'2d');
   if(item)openWallArtwork(item,wallButton(id));
  }
 };button.addEventListener('click',enter);
 function openRequested(){
  const id=initialUrl.searchParams.get('art');
  if(id&&!selectedWorks().some(item=>item.id===id)&&catalog){
   if(!desired&&!artist.value&&host.openGalleryArtwork?.(id)){host.hidden=false;return}
   note.textContent=text('Verket i lenken ble ikke funnet i denne utstillingen.','The linked artwork was not found in this exhibition.','当前展览中未找到链接所指的作品。');return;
  }
  if(initialUrl.searchParams.get('view')==='3d'&&!reduced.matches){writeContext(id,'3d');enter();return}
  if(!id)return;
  if(catalog)openWallArtwork(selectedWorks().find(item=>item.id===id),wallButton(id));
  else{host.hidden=false;host.openGalleryArtwork?.(id)}
 }
 function focusExhibitions(){
  if(location.hash!=='#utstillinger'||scope.disabled)return;
  room?.destroy();
  scope.focus({preventScroll:true});scope.scrollIntoView({block:'center',behavior:'instant'});
 }
 addEventListener('hashchange',focusExhibitions);
 if(desired==='Mennesket'&&themes.some(theme=>theme[0]===desired))askConsent(openRequested);
 else if(initialUrl.hash==='#utstillinger'&&!initialUrl.searchParams.has('art')&&!initialUrl.searchParams.has('view'))focusExhibitions();
 else openRequested();

 }if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()})();
