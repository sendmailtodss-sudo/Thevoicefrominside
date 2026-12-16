/* Art gallery. Local book assets and an optional read-only public artist catalogue. No uploads or analytics. */
(()=>{'use strict';
let art=Array.isArray(window.BookArt)?window.BookArt.filter(x=>x&&x.src&&x.full&&Number.isInteger(x.page)):[];
const credit='KI-assistert · Innsatt 260146';let dispose=[];
function el(tag,cl,text){const n=document.createElement(tag);if(cl)n.className=cl;if(text)n.textContent=text;return n}
function listen(target,event,fn,opt){target.addEventListener(event,fn,opt);dispose.push(()=>target.removeEventListener(event,fn,opt))}
function routeOf(root){return root.dataset?.premiumRoute||window.__existingPreview?.route||location.pathname}
function language(root){return routeOf(root).startsWith('/en/')}
function label(item,en){const value=en?item.en:item.no;if(new URL(location.href).searchParams.get('lang')==='zh-Hans')return item.no||value;return item.creative?value:(window.SFITranslate?.(value)||value)}
function ui(value){return window.SFITranslate?.(value)||value}
function sourceLabel(item,en){if(item.editorial)return ui(en?'Editorial illustration':'Redaksjonell illustrasjon');if(item.creative)return ui(en?'Published artist contribution':'Publisert kunstnerbidrag');const original=window.BookArtSourceLabel?.(item,en);if(original){if(new URL(location.href).searchParams.get('lang')==='zh-Hans')return ui(original).replace(/^(R[0-9]+) · (?:PDF-side|PDF page) /,'$1 · PDF页 ');return original}return ui(en?'R8 · PDF page':'R8 · PDF-side')+' '+item.page}
function asset(path){return typeof window.__premiumResolveAsset==='function'?window.__premiumResolveAsset(path):path}
function signature(){return el('span','pg-credit',credit)}
function button(text,aria){const b=el('button','pg-button',text);b.type='button';b.setAttribute('aria-label',aria);return b}
function mountHome(root,en){const hero=root.querySelector('.hero');if(!hero)return;const wrap=el('section','pg-home');wrap.setAttribute('aria-label',en?'Book illustrations':'Bokillustrasjoner');const view=el('div','pg-home-view');const a=el('img','pg-slide is-active'),b=el('img','pg-slide');for(const im of [a,b]){im.alt='';im.decoding='async';view.append(im)}if(!art.length)return;a.src=asset(art[0].src);const shade=el('div','pg-shade');view.append(shade);const info=el('div','pg-home-info');const counter=el('span','pg-counter');const caption=el('strong','pg-caption');info.append(counter,caption,signature());const controls=el('div','pg-controls');const prev=button('←',en?'Previous illustration':'Forrige illustrasjon'),play=button(en?'Pause':'Pause',en?'Pause rotation':'Stans rotasjon'),next=button('→',en?'Next illustration':'Neste illustrasjon');play.classList.add('pg-play');controls.append(prev,play,next);wrap.append(view,info,controls);hero.append(wrap);hero.classList.add('pg-hero-split');dispose.push(()=>hero.classList.remove('pg-hero-split'));dispose.push(()=>wrap.remove());let index=0,active=0,timer=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,hover=false,focused=false,alive=true,token=0,ahead=null;const imgs=[a,b];
function update(){counter.textContent=String(index+1).padStart(2,'0')+' / '+String(art.length).padStart(2,'0');caption.textContent=label(art[index],en);play.textContent=playing?'Pause':(en?'Play':'Spill');play.setAttribute('aria-label',playing?(en?'Pause rotation':'Stans rotasjon'):(en?'Play rotation':'Start rotasjon'));}
function clear(){if(timer){clearTimeout(timer);timer=0}}dispose.push(()=>{alive=false;token++;clear();ahead=null});
function schedule(){clear();if(alive&&playing&&visible&&!hover&&!focused&&!document.hidden)timer=setTimeout(()=>show(index+1),18000)}
function preload(i){const src=asset(art[i].src);if(ahead?.src===src)return ahead;const image=new Image();image.decoding='async';const ready=new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Image unavailable'))});image.src=src;ahead={src,image,ready};return ahead}
async function show(n){const nextIndex=(n+art.length)%art.length;if(nextIndex===index){schedule();return}clear();const request=++token;const pending=preload(nextIndex);try{await pending.ready;if(pending.image.decode)await pending.image.decode();if(!alive||request!==token)return;const next=1-active;imgs[next].src=pending.src;imgs[next].classList.add('is-active');imgs[active].classList.remove('is-active');active=next;index=nextIndex;ahead=null;preload((index+1)%art.length).ready.catch(()=>{});update();schedule()}catch{if(alive&&request===token){playing=false;update();clear()}}}

function pause(){playing=false;update();clear()}function step(n){pause();show(index+n)}listen(prev,'click',()=>step(-1));listen(next,'click',()=>step(1));listen(play,'click',()=>{playing=!playing;update();schedule()});listen(wrap,'mouseenter',()=>{hover=true;clear()});listen(wrap,'mouseleave',()=>{hover=false;schedule()});listen(wrap,'focusin',()=>{focused=true;clear()});listen(wrap,'focusout',()=>{focused=wrap.contains(document.activeElement);schedule()});listen(wrap,'pointerdown',()=>{clear()});listen(document,'visibilitychange',schedule);const media=matchMedia('(prefers-reduced-motion: reduce)');listen(media,'change',()=>{if(media.matches)pause()});if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting||false;schedule()},{threshold:.08});observer.observe(wrap);dispose.push(()=>observer.disconnect())}update();preload(1).ready.catch(()=>{});schedule()}
function mountGallery(root,en){const community=root.querySelector('#community-root');if(!community)return;const old=community.querySelector('#community-gallery');if(!old||!art.length)return;const section=el('section','pg-gallery');section.id='book-art-gallery';const kicker=el('p','pg-kicker',en?'The book · visual interpretation':'Boken · visuell tolkning');const heading=el('h2','',en?'Illustrations from the book':'Illustrasjoner fra boken');const intro=el('p','pg-intro',en?'Curated book art. These are illustrations, not documentary photographs or reader submissions.':'Kuratert bokkunst. Dette er illustrasjoner, ikke dokumentarfoto eller leserbidrag.');const search=el('input','pg-search');search.type='search';search.placeholder=en?'Search illustrations':'Søk i illustrasjoner';search.setAttribute('aria-label',search.placeholder);const filters=el('div','pg-filters');const grid=el('div','pg-grid');const count=el('p','pg-count');count.setAttribute('role','status');const shop=el('aside','pg-shop');const shopCopy=el('div');shopCopy.append(el('p','pg-kicker',en?'Art beyond the gallery':'Kunsten videre fra galleriet'),el('h3','',en?'Wear it. Hang it. Make your mark.':'På kroppen. På veggen. I ditt eget rom.'),el('p','',en?'Explore T-shirts, custom wallpaper and painting stencils. Only selected artwork is offered for products; contributing to the gallery does not grant permission to sell your work.':'Utforsk T-skjorter, veggtapet og malingssjablonger. Bare utvalgte motiver inngår i produktene. Å bidra i galleriet gir ikke tillatelse til å selge kunsten din.'));const shopLink=el('a','pg-button pg-shop-link',en?'Explore art products →':'Se kunstproduktene →');shopLink.href=en?'/en/shop/':'/butikk/';shopCopy.append(shopLink);const shopImage=el('img','pg-shop-image');shopImage.src=asset('/design-assets/approved-illustrations/gjenbruk-16872400f1db5e2c943824b4540506faf285e00bbc1e056b30cc09573a1b36e9.png');shopImage.alt=en?'Gjenbruk — artwork reference':'Gjenbruk – motivreferanse';shopImage.loading='lazy';shop.append(shopCopy,shopImage);const tourLink=el('a','pg-button pg-tour-link',en?'Enter the 3D art room →':'Gå inn i kunstrommet i 3D →');tourLink.href=en?'/en/galleri-3d/':'/galleri-3d/';section.append(kicker,heading,intro,tourLink,shop,search,filters,count,grid);old.parentNode.insertBefore(section,old);dispose.push(()=>section.remove());let query='',tag='all',current=0,opener=null;const tags=['all',...new Set(art.map(x=>en?x.tagEn:x.tagNo))];function draw(){grid.replaceChildren();const shown=art.map((item,i)=>({item,i})).sort((a,b)=>(a.item.page===354?-1:b.item.page===354?1:a.i-b.i)).filter(({item})=>(tag==='all'||(en?item.tagEn:item.tagNo)===tag)&&(label(item,en)+' '+item.page+' '+(en?item.tagEn:item.tagNo)).toLocaleLowerCase().includes(query));for(const {item,i} of shown){const card=button('',(en?'Open ':'Åpne ')+label(item,en));card.classList.add('pg-card');card.dataset.artPage=String(item.page);const im=el('img');im.src=asset(item.src);im.alt=label(item,en)+(en?' · illustration':' · illustrasjon');im.loading='lazy';im.decoding='async';const title=el('strong','',label(item,en));const tagEl=el('small','',en?item.tagEn:item.tagNo);card.append(im,title,tagEl,el('small','pg-source',sourceLabel(item,en)),signature());listen(card,'click',()=>open(i,card));grid.append(card)}count.textContent=en?`${shown.length} of ${art.length} illustrations`:`${shown.length} av ${art.length} illustrasjoner`;}
for(const t of tags){const chip=button(t==='all'?(en?'All':'Alle'):t,(en?'Filter: ':'Filter: ')+t);chip.className='pg-chip';chip.setAttribute('aria-pressed',String(t==='all'));listen(chip,'click',()=>{tag=t;for(const c of filters.children)c.setAttribute('aria-pressed',String(c===chip));draw()});filters.append(chip)}listen(search,'input',()=>{query=search.value.trim().toLocaleLowerCase();draw()});
const dialog=el('dialog','pg-dialog');const close=button('×',en?'Close illustration':'Lukk illustrasjon'),modalImage=el('img','pg-full'),modalCaption=el('div','pg-modal-caption'),modalPrev=button('←',en?'Previous illustration':'Forrige illustrasjon'),modalNext=button('→',en?'Next illustration':'Neste illustrasjon');dialog.append(close,modalImage,modalCaption,modalPrev,modalNext);document.body.append(dialog);dispose.push(()=>{if(dialog.open)dialog.close();dialog.remove()});function paint(){const item=art[current];modalImage.src=asset(item.full);modalImage.alt=label(item,en)+(en?' · illustration':' · illustrasjon');modalCaption.replaceChildren(el('strong','',label(item,en)),el('span','pg-source',sourceLabel(item,en)),signature());const context=button(en?'The story · Source · Next steps ↗':'Fortellingen · Kilden · Neste steg ↗',en?'Explore the artwork context':'Utforsk verkets bakgrunn');context.classList.add('ec-art-context');context.addEventListener('click',()=>{shut();window.ExperienceCollections?.openArtwork(current)});modalCaption.append(context);const designLink=el('a','pg-button pg-designer-link',en?'Preview this artwork on a T-shirt →':'Prøv motivet på en T-skjorte →');designLink.href=designerUrl(item,en);modalCaption.append(el('span','pg-original-status',en?'Physical original: not listed. Prints/clothing: preview only.':'Fysisk original: ikke lagt ut. Trykk/klær: kun forhåndsvisning.'),designLink);if(item.page===354){const product=el('a','pg-button pg-shop-link',en?'View Gjenbruk products →':'Se produkter med Gjenbruk →');product.href=(en?'/en/shop/':'/butikk/')+'?art=gjenbruk';modalCaption.append(product)}}function open(i,from){current=i;opener=from;paint();dialog.showModal();close.focus()}function shut(){if(dialog.open)dialog.close();opener?.focus()}listen(close,'click',shut);listen(modalPrev,'click',()=>{current=(current+art.length-1)%art.length;paint()});listen(modalNext,'click',()=>{current=(current+1)%art.length;paint()});listen(dialog,'click',e=>{if(e.target===dialog)shut()});listen(dialog,'cancel',e=>{e.preventDefault();shut()});listen(dialog,'keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();modalPrev.click()}if(e.key==='ArrowRight'){e.preventDefault();modalNext.click()}});draw()}
function artworkId(item){return item.id||(item.page===354?'gjenbruk':'book-page-'+item.page)}
function designerUrl(item,en){return (en?'/en/shop/':'/butikk/')+'?art='+encodeURIComponent(artworkId(item))+'&product=tshirt&placement=back'}
function originalUrl(item,en){
 const o=item.original;if(!item.creative||item.origin==='ai-generated'||!/^work_[a-f0-9-]{36}$/i.test(item.id||'')||o?.editionSize!==1||o.verification!=='artist_declared'||o.status!=='available'||!Number.isSafeInteger(o.priceMinor)||o.priceMinor<100)return null;
 return (en?'/en/original-art/':'/originalverk/')+'?art='+encodeURIComponent(item.id);
}
// Only published public artwork DTO fields enter the gallery. No account or eligibility data is retained.
function publicArtwork(row){
 if(!row||row.status!=='published'||row.kind!=='art'||!/^work_[a-f0-9-]{36}$/i.test(row.id||'')||!/^artist_[a-f0-9-]{36}$/i.test(row.artistId||''))return null;
 const expected='/api/workshop/creative/media/'+row.id;
 if(row.image!==expected||!['image/jpeg','image/png','image/webp'].includes(row.mediaType)||!['original','ai-assisted','ai-generated'].includes(row.origin))return null;
 if(typeof row.title!=='string'||!row.title.trim()||row.title.length>160||typeof row.artistName!=='string'||!row.artistName.trim()||row.artistName.length>60)return null;
 const o=row.original||{},physical=o.editionSize===1&&o.verification==='artist_declared'&&row.origin!=='ai-generated';
 const status=physical&&['available','reserved','sold','not_listed'].includes(o.status)?o.status:'not_listed';
 const price=Number.isSafeInteger(o.priceMinor)&&o.priceMinor>0&&o.priceMinor<=100000000?o.priceMinor:null;
 const original={editionSize:physical?1:null,status:status==='available'&&price===null?'not_listed':status,verification:physical?'artist_declared':'none',priceMinor:price};
 const permitted=row.reproductionLicense?.active===true&&row.reproduction?.status==='available'&&Number.isSafeInteger(row.artistFeeMinor)&&row.artistFeeMinor>0;
 return {id:row.id,src:expected,full:expected,no:row.title,en:row.title,tagNo:'Kunstnerverk',tagEn:'Artist work',creative:true,artistId:row.artistId,artistName:row.artistName,origin:row.origin,original,reproductionAllowed:permitted};
}
function originalText(item,en){
 if(!item.creative)return ui(en?'Buy and bid: coming soon.':'Kjøp og bud: kommer snart.');
 const words=en?{available:'Available',reserved:'Reserved',sold:'Sold',not_listed:'Not listed'}:{available:'Tilgjengelig',reserved:'Reservert',sold:'Solgt',not_listed:'Ikke lagt ut'};
 let result=ui('Original:')+' '+ui(words[item.original.status]);
 if(item.original.status==='available'&&item.original.priceMinor!==null)result+=' · '+new Intl.NumberFormat(en?'en-GB':'nb-NO',{style:'currency',currency:'NOK',maximumFractionDigits:2}).format(item.original.priceMinor/100);
 if(item.original.editionSize===1)result+=' · '+ui(en?'One physical original, declared by the artist.':'Ett fysisk originalverk, erklært av kunstneren.');
 return result;
}
function originText(item,en){
 if(!item.creative)return ui(en?'AI-assisted · Innsatt 260146':'KI-assistert · Innsatt 260146');
 const kinds=en?{original:'Created without generative AI','ai-assisted':'AI-assisted','ai-generated':'AI-generated'}:{original:'Egenprodusert uten generativ KI','ai-assisted':'KI-assistert','ai-generated':'KI-generert'};
 return ui(kinds[item.origin])+' · '+item.artistName;
}

const featuredIds=Object.freeze(['fri-presse','gjenbruk','book-page-256','book-page-22','book-page-34','lar-bak-murene']);
function mountImmersive(root,en){
 const host=root.querySelector('#immersive-gallery');if(!host)return;
 const t=(no,eng)=>{const value=en?eng:no;return window.SFITranslate?.(value)||value};
 const rank=x=>{const i=featuredIds.indexOf(artworkId(x));return i<0?featuredIds.length:i};
 const ordered=art.slice().sort((a,b)=>rank(a)-rank(b)||(a.page??Infinity)-(b.page??Infinity));
 if(!ordered.length){host.append(el('p','',t('Ingen bilder er tilgjengelige akkurat nå.','No artworks are available right now.')));return}
 const params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let shown=ordered.slice(),position=Math.max(0,ordered.findIndex(x=>artworkId(x)===params.get('art'))),mode='2d',query='',category='all',opener=null,alive=true,interacted=false,feedPage=0;let pendingFeed=null;
 const toolbar=el('div','ig-toolbar'),modes=el('div','ig-modes');modes.setAttribute('role','group');modes.setAttribute('aria-label',t('Velg visning','Choose a view'));
 const three=button(t('Rom med dybde','View in 3D'),t('Vis kunstrommet i 3D','Show the 3D gallery')),two=button(t('Enkel oversikt','Simple grid'),t('Vis tilgjengelig todimensjonal oversikt','Show accessible two-dimensional grid'));modes.append(three,two);modes.hidden=true;
 const search=el('input','ig-search');search.type='search';search.placeholder=t('Søk tittel eller tema …','Search a title or theme …');search.setAttribute('aria-label',search.placeholder);
 const filter=el('select','ig-filter');filter.setAttribute('aria-label',t('Velg tema','Choose a theme'));filter.append(new Option(t('Alle temaer','All themes'),'all'));for(const tag of [...new Set(ordered.map(x=>en?x.tagEn:x.tagNo))])filter.append(new Option(ui(tag),tag));toolbar.append(search,filter);
 const tour=el('div','ig-tour'),instructions=el('p','ig-instructions',t('Sveip til siden eller bruk pilene. Med tastatur: venstre/høyre, Home og End. Åpne bildet for alle detaljer.','Swipe sideways or use the arrows. Keyboard: left/right, Home and End. Open the image to see every detail.'));
 instructions.id='ig-instructions';const stage=el('div','ig-stage');stage.tabIndex=0;stage.setAttribute('role','region');stage.setAttribute('aria-roledescription',t('bildekarusell','artwork carousel'));stage.setAttribute('aria-label',t('Kunstrom','Art room'));stage.setAttribute('aria-describedby',instructions.id);
 const ceiling=el('div','ig-ceiling');ceiling.setAttribute('aria-hidden','true');const floor=el('div','ig-floor');floor.setAttribute('aria-hidden','true');const panels=el('div','ig-panels');stage.append(ceiling,floor,panels);
 const navigation=el('div','ig-navigation'),prev=button('←',t('Forrige kunstverk','Previous artwork')),next=button('→',t('Neste kunstverk','Next artwork')),status=el('p','ig-position');status.setAttribute('role','status');status.setAttribute('aria-live','polite');navigation.append(prev,status,next);
 const detail=el('div','ig-detail'),title=el('h2'),provenance=el('p','ig-provenance'),actions=el('div','ig-actions'),full=button(t('Se hele bildet ↗','Open full artwork ↗'),t('Åpne bildet i full visning','Open artwork in full view')),design=el('a','ig-primary',t('Prøv motivet på en T-skjorte','Try this on a T-shirt'));
 const originalLink=el('a','ig-original-link',t('Se original og kjøpsstatus →','View original and purchase status →'));originalLink.hidden=true;
 const share=button(t('Kopier lenke til verket','Copy link to artwork'),t('Kopier lenke til verket','Copy link to artwork'));share.classList.add('ig-share');const shareStatus=el('p','ig-share-status');shareStatus.setAttribute('role','status');shareStatus.setAttribute('aria-live','polite');
 actions.append(full,design,originalLink,share);detail.append(title,provenance,actions,shareStatus,el('p','ig-sales-note',t('Digital bokillustrasjon · Fysisk original er ikke lagt ut. Trykk og klær kan forhåndsvises; salg er ikke åpnet.','Digital book illustration · No physical original is listed. Preview prints and clothing; sales are not open.')));
 tour.append(instructions,stage,navigation,detail);
 const grid=el('div','ig-grid'),empty=el('p','ig-empty',t('Ingen treff. Prøv et annet søk eller tema.','No matches. Try a different search or theme.'));empty.hidden=true;
 const result=el('p','ig-results');result.setAttribute('role','status');
 const feedStatus=el('p','ig-feed-status',t('Henter publiserte kunstnerverk …','Loading published artist work …'));feedStatus.setAttribute('role','status');const more=button(t('Vis flere kunstnerverk','Show more artist work'),t('Hent neste side med publisert kunst','Load the next page of published art'));more.classList.add('ig-load-more');more.hidden=true;host.append(toolbar,feedStatus,result,tour,grid,empty,more);dispose.push(()=>{alive=false;pendingFeed?.abort();host.replaceChildren()});
 const dialog=el('dialog','ig-dialog');dialog.setAttribute('aria-label',t('Kunstverk i full visning','Artwork in full view'));
 const close=button('×',t('Lukk bildet','Close artwork')),image=el('img','ig-full'),caption=el('p','ig-caption'),modalStatus=el('p','ig-modal-status');
 const viewport=el('div','ig-image-viewport'),modalActions=el('div','ig-modal-actions');
 const workNav=el('nav','ig-modal-actions ig-work-navigation');
 workNav.setAttribute('aria-label',t('Bla i kunstverk','Browse artworks'));
 const previousWork=button('← '+t('Forrige verk','Previous work'),t('Forrige verk','Previous work'));
 const nextWork=button(t('Neste verk','Next work')+' →',t('Neste verk','Next work'));
 const workPosition=el('span','ig-work-position');workPosition.setAttribute('role','status');
 workNav.append(previousWork,workPosition,nextWork);
 let selectionIds=null,modalItems=[],modalIndex=0,afterClose=null;

 const zoom=button(t('Se detaljer +','Zoom in +'),t('Forstørr bildet for å se detaljene','Enlarge artwork to inspect details'));
 zoom.classList.add('ig-zoom');zoom.setAttribute('aria-pressed','false');
 const modalDesign=el('a','ig-primary',t('Prøv motivet på en T-skjorte','Try this on a T-shirt'));
 const workLink=el('a','ig-work-link',t('Om verket →','About the artwork →'));
 const modalShare=el('div','ig-social-links'),depthButton=button(t('Dybdevisning','Depth view'),t('Slå på dybdevisning','Turn on depth view')),depthNote=el('p','ig-depth-note');depthButton.setAttribute('aria-pressed','false');viewport.append(image);modalActions.append(zoom,depthButton,modalDesign,workLink);dialog.append(close,workNav,viewport,caption,modalStatus,modalActions,depthNote,modalShare);document.body.append(dialog);
 let depthStop=null,depthGeneration=0,depthItem=null;function stopDepth(){depthGeneration++;const stop=depthStop;depthStop=null;stop?.();depthButton.setAttribute('aria-pressed','false');depthButton.textContent=t('Dybdevisning','Depth view')}
 dispose.push(stopDepth);const depthMotion=matchMedia('(prefers-reduced-motion: reduce)');listen(depthMotion,'change',()=>{if(depthMotion.matches){stopDepth();depthNote.textContent=t('Bevegelse er slått av i enhetens innstillinger. Originalbildet vises.','Motion is disabled in your device settings. The original is shown.')}});
 listen(depthButton,'click',async()=>{if(depthStop){stopDepth();depthNote.textContent='';return}if(matchMedia('(prefers-reduced-motion: reduce)').matches){depthNote.textContent=t('Bevegelse er slått av i enhetens innstillinger. Originalbildet vises.','Motion is disabled in your device settings. The original is shown.');return}setZoom(false);const generation=++depthGeneration;depthButton.disabled=true;depthNote.textContent=t('Laster dybdevisning …','Loading depth view …');try{const module=await import('/art-depth-viewer.js');if(generation!==depthGeneration)return;const stop=await module.openDepth({id:artworkId(depthItem),source:asset(depthItem.full),image,viewport,en,onStop:()=>{if(generation===depthGeneration){depthStop=null;depthButton.setAttribute('aria-pressed','false');depthButton.textContent=t('Dybdevisning','Depth view')}}});if(generation!==depthGeneration){stop();return}depthStop=stop;depthButton.setAttribute('aria-pressed','true');depthButton.textContent=t('Stans dybdevisning','Stop depth view');depthNote.textContent=t('Omtrentlig dybdeeffekt fra originalbildet, ikke en 3D-modell. Beveg pekeren eller berør bildet.','Approximate depth effect from the original image, not a 3D model. Move the pointer or touch the image.')}catch{if(generation===depthGeneration)depthNote.textContent=t('Dybdevisning er ikke tilgjengelig. Originalbildet vises.','Depth view is unavailable. The original is shown.')}finally{depthButton.disabled=false}});
 dispose.push(()=>{if(dialog.open)dialog.close();dialog.remove()});
 function canonicalArtworkUrl(item){const url=new URL(en?'/en/galleri-3d/':'/galleri-3d/',location.origin);url.searchParams.set('art',artworkId(item));url.searchParams.set('view',mode);const lang=new URL(location.href).searchParams.get('lang');if(['zh-Hans','yue-Hant'].includes(lang))url.searchParams.set('lang',lang);return url.href}
 const shareText=(no,english,zh)=>new URL(location.href).searchParams.get('lang')==='zh-Hans'?zh:t(no,english);
 const shareActions=new WeakMap();
 function nextShareAction(target){const action=(shareActions.get(target)||0)+1;shareActions.set(target,action);return action}
 function manualShareLink(target,url){target.textContent=shareText('Kopier lenken fra feltet.','Copy the link from the field.','请从输入框中复制链接。');const input=el('input','ig-manual-copy');input.type='url';input.readOnly=true;input.value=url;input.setAttribute('aria-label',shareText('Lenke til kunstverket','Link to artwork','作品链接'));input.style.cssText='display:block;box-sizing:border-box;width:100%;min-height:44px;padding:.75rem;margin-top:.5rem;background:#f5f6f7;color:#171a1f;border:1px solid #737d89;border-radius:0;font:inherit';target.append(input);input.focus();input.select()}
 function shareLinks(item,copyFeedback=shareStatus){
  const wrap=el('div','ig-social-links');wrap.setAttribute('aria-label',t('Del kunstverket','Share artwork'));
  const url=canonicalArtworkUrl(item),text=label(item,en)+' · '+originText(item,en);
  for(const [name,href] of [['X','https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)],['WhatsApp','https://wa.me/?text='+encodeURIComponent(text+' '+url)]]){
   const a=el('a','ig-social-link',name+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',t('Del på ','Share on ')+name);wrap.append(a)
  }
  if(typeof navigator.share==='function'){
   const native=button(t('Flere delingsvalg','More sharing options'),t('Åpne enhetens delingsmeny','Open device sharing menu'));native.classList.add('ig-native-share');
   const feedback=el('p','ig-share-status');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
   native.addEventListener('click',async()=>{const action=nextShareAction(feedback);nextShareAction(copyFeedback);feedback.textContent='';copyFeedback.textContent='';try{await navigator.share({title:label(item,en),text,url});if(shareActions.get(feedback)!==action)return;feedback.textContent=shareText('Enhetens delingsmeny er lukket.','The device sharing menu is closed.','设备分享菜单已关闭。')}catch(error){if(shareActions.get(feedback)!==action)return;if(error.name==='AbortError')feedback.textContent=shareText('Deling avbrutt.','Sharing cancelled.','已取消分享。');else manualShareLink(feedback,url)}});wrap.append(native,feedback)
  }
  return wrap;
 }
 function setZoom(value){if(value){stopDepth();depthNote.textContent=''}dialog.classList.toggle('is-zoomed',value);zoom.setAttribute('aria-pressed',String(value));zoom.textContent=value?t('Tilpass bildet −','Fit artwork −'):t('Se detaljer +','Zoom in +');viewport.scrollTop=0;viewport.scrollLeft=0}

 function closeImage(){
  const last=modalItems[modalIndex],returnTo=afterClose,from=opener;
  stopDepth();depthNote.textContent='';dialog.close();setZoom(false);
  afterClose=null;opener=null;modalItems=[];
  if(last){
   const index=shown.findIndex(item=>artworkId(item)===artworkId(last));
   if(index>=0)position=index;
  }
  draw();
  if(returnTo){returnTo(artworkId(last));return}
  const card=from?.classList.contains('ig-card-open')
   ? Array.from(grid.querySelectorAll('.ig-card-open')).find(node=>node.dataset.artId===artworkId(last))
   : from;
  (card||search).focus();
 }
 function openImage(item,from,items=shown,onClose=null){
  modalItems=items.slice();modalIndex=modalItems.findIndex(entry=>artworkId(entry)===artworkId(item));
  if(modalIndex<0)return false;
  opener=from;afterClose=onClose;renderModal();dialog.showModal();close.focus();return true;
 }
 function renderModal(){
  const item=modalItems[modalIndex];
  previousWork.disabled=modalIndex===0;nextWork.disabled=modalIndex===modalItems.length-1;
  workPosition.textContent=(modalIndex+1)+' / '+modalItems.length+' · '+label(item,en);
  stopDepth();depthNote.textContent='';depthItem=item;depthButton.hidden=artworkId(item)==='gjenbruk';setZoom(false);image.src=asset(item.full);image.alt=label(item,en)+' · '+originText(item,en);caption.textContent=label(item,en)+' · '+sourceLabel(item,en)+' · '+originText(item,en);
  const selected=shown.findIndex(entry=>artworkId(entry)===artworkId(item));if(selected>=0)position=selected;updateLocation(item);
  modalStatus.textContent=originalText(item,en)+' '+(item.creative?(item.reproductionAllowed?t('Reproduksjon er tillatt; pris og tilgjengelighet kontrolleres i butikken.','Reproduction is permitted; check price and availability in the shop.'):t('Trykk og klær tilbys ikke for dette verket.','Prints and clothing are not offered for this artwork.')):t('Trykk og klær kan forhåndsvises; salg er ikke åpnet.','Prints and clothing can be previewed; sales are not open.'));
  modalDesign.href=designerUrl(item,en);modalDesign.hidden=(item.editorial&&!item.previewAuthorized)||(item.creative&&!item.reproductionAllowed);
  workLink.href=item.creative?(en?'/en/artist/':'/kunstner/')+'?artist='+encodeURIComponent(item.artistId):(en?'/en/art-community/art/':'/kunstsamfunnet/verk/')+encodeURIComponent(artworkId(item))+'/';
  modalShare.replaceChildren(shareLinks(item))
 }
 function moveModal(index){
  if(index<0||index>=modalItems.length||index===modalIndex)return;
  const focused=document.activeElement;modalIndex=index;renderModal();
  if(focused===previousWork&&previousWork.disabled)nextWork.focus();
  else if(focused===nextWork&&nextWork.disabled)previousWork.focus();
 }
 listen(previousWork,'click',()=>moveModal(modalIndex-1));
 listen(nextWork,'click',()=>moveModal(modalIndex+1));
 listen(dialog,'keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||dialog.classList.contains('is-zoomed')||
     event.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  const keys={ArrowLeft:modalIndex-1,ArrowRight:modalIndex+1,Home:0,End:modalItems.length-1};
  if(Object.hasOwn(keys,event.key)){event.preventDefault();moveModal(keys[event.key])}
 });
 listen(zoom,'click',()=>setZoom(zoom.getAttribute('aria-pressed')!=='true'));
 listen(close,'click',closeImage);listen(dialog,'cancel',e=>{e.preventDefault();closeImage()});listen(dialog,'click',e=>{if(e.target===dialog)closeImage()});
 function setMode(value){mode=value;three.setAttribute('aria-pressed',String(value==='3d'));two.setAttribute('aria-pressed',String(value==='2d'));tour.hidden=value!=='3d';grid.hidden=value!=='2d';draw()}
 function updateLocation(item){const url=new URL(location.href);url.searchParams.set('art',artworkId(item));url.searchParams.set('view',mode);history.replaceState(null,'',url);const other=root.querySelector('[data-gallery-language]');if(other)other.href=(en?'/galleri-3d/':'/en/galleri-3d/')+url.search}
 async function shareArtwork(item,target){if(!item)return;const url=canonicalArtworkUrl(item),action=nextShareAction(target);target.textContent='';try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(url);if(shareActions.get(target)!==action)return;target.textContent=t('Lenken er kopiert.','Link copied.')}catch{if(shareActions.get(target)===action)manualShareLink(target,url)}}
 listen(share,'click',()=>shareArtwork(shown[position],shareStatus));
 function select(index){interacted=true;position=Math.max(0,Math.min(shown.length-1,index));draw()}
 function draw(){
  empty.hidden=shown.length>0;result.textContent=new URL(location.href).searchParams.get('lang')==='zh-Hans'?`${shown.length} 件作品，共 ${ordered.length} 件`:t(`${shown.length} av ${ordered.length} verk`,`${shown.length} of ${ordered.length} artworks`);panels.replaceChildren();grid.replaceChildren();
  tour.hidden=mode!=='3d'||!shown.length;grid.hidden=mode!=='2d'||!shown.length;
  if(!shown.length)return;
  detail.querySelector('.ig-social-links')?.remove();detail.append(shareLinks(shown[position]));
  const item=shown[position],purchaseUrl=originalUrl(item,en);originalLink.hidden=!purchaseUrl;if(purchaseUrl)originalLink.href=purchaseUrl;else originalLink.removeAttribute('href');title.textContent=label(item,en);provenance.textContent=sourceLabel(item,en)+' · '+originText(item,en);design.href=designerUrl(item,en);design.hidden=(item.editorial&&!item.previewAuthorized)||(item.creative&&!item.reproductionAllowed);detail.querySelector('.ig-sales-note').textContent=originalText(item,en)+' '+(item.creative?(item.original.editionSize===1?t('Erklæringen er ikke uavhengig kontrollert. ','The declaration has not been independently reviewed. '):'')+(item.reproductionAllowed?t('Kunstneren har tillatt reproduksjoner; endelig kjøpsmulighet og pris kontrolleres i butikken.','The artist permits reproductions; final availability and price are checked in the shop.'):t('Dette verket tilbys ikke som trykk eller klær.','This work is not offered on prints or clothing.')):item.editorial&&!item.previewAuthorized?t('Trykk og klær tilbys ikke for dette verket.','Prints and clothing are not offered for this artwork.'):t('Trykk og klær kan forhåndsvises; salg er ikke åpnet.','Preview prints and clothing; sales are not open.'));let artistLink=detail.querySelector('.ig-artist-link');if(artistLink)artistLink.remove();if(item.creative){artistLink=el('a','ig-artist-link',t('Se kunstneren →','View the artist →'));artistLink.href=(en?'/en/artist/':'/kunstner/')+'?artist='+encodeURIComponent(item.artistId);detail.append(artistLink)}status.textContent=`${position+1} / ${shown.length} — ${label(item,en)}`;prev.disabled=position===0;next.disabled=position===shown.length-1;updateLocation(item);
  for(let offset=-2;offset<=2;offset++){
   const entry=shown[position+offset];if(!entry)continue;const frame=button('',offset===0?t('Åpne ','Open ')+label(entry,en):t('Velg ','Select ')+label(entry,en));frame.className='ig-frame';frame.dataset.offset=String(offset);frame.tabIndex=offset===0?0:-1;const img=el('img');img.src=asset(entry.src);img.alt='';img.decoding='async';img.draggable=false;frame.append(img);frame.addEventListener('click',()=>{if(offset===0)openImage(entry,full);else select(position+offset)});panels.append(frame)
  }
  if(mode==='2d')for(const entry of shown){
   const card=el('article','ig-card'),open=button('',t('Åpne ','Open ')+label(entry,en));open.setAttribute('aria-label',t('Åpne ','Open ')+label(entry,en));open.className='ig-card-open';open.dataset.artId=artworkId(entry);const im=el('img');im.src=asset(entry.src);im.alt=label(entry,en);im.loading='lazy';im.decoding='async';open.append(im);open.addEventListener('click',()=>openImage(entry,open));const name=el('h2','',label(entry,en)),creditEl=el('p','ig-card-credit',originText(entry,en)),original=el('p','ig-original',originalText(entry,en)),product=el('a','ig-card-design',t('Prøv på T-skjorte →','Try on a T-shirt →'));product.href=designerUrl(entry,en);product.hidden=(entry.editorial&&!entry.previewAuthorized)||(entry.creative&&!entry.reproductionAllowed);card.append(open,name,creditEl,original,product);const purchaseUrl=originalUrl(entry,en);if(purchaseUrl){const purchase=el('a','ig-card-design ig-original-link',t('Se original og kjøpsstatus →','View original and purchase status →'));purchase.href=purchaseUrl;card.append(purchase)}if(entry.creative){const artist=el('a','ig-card-design',t('Se kunstneren →','View the artist →'));artist.href=(en?'/en/artist/':'/kunstner/')+'?artist='+encodeURIComponent(entry.artistId);card.append(artist)}
   const cardShare=button(t('Kopier lenke til verket','Copy link to artwork'),t('Kopier lenke til verket','Copy link to artwork'));cardShare.classList.add('ig-card-design','ig-card-share');const cardShareStatus=el('p','ig-card-credit ig-share-status');cardShareStatus.setAttribute('role','status');cardShareStatus.setAttribute('aria-live','polite');cardShareStatus.style.overflowWrap='anywhere';cardShare.addEventListener('click',()=>shareArtwork(entry,cardShareStatus));card.append(cardShare,cardShareStatus,shareLinks(entry,cardShareStatus));grid.append(card)
  }
 }
 function applyFilter(){
  const available=selectionIds?selectionIds.map(id=>ordered.find(item=>artworkId(item)===id)).filter(Boolean):ordered;
  shown=available.filter(item=>(category==='all'||(en?item.tagEn:item.tagNo)===category)&&(label(item,en)+' '+(en?item.tagEn:item.tagNo)+' '+(item.page||'')+' '+(item.artistName||'')).toLocaleLowerCase().includes(query));position=0;draw()}
 // A restrained pointer spotlight follows the card surface, never the artwork itself.
 // Delegation keeps the effect working after filtering and catalogue redraws.
 const precisePointer=matchMedia('(hover: hover) and (pointer: fine)');
 listen(grid,'pointermove',e=>{if(reduced.matches||!precisePointer.matches||e.pointerType!=='mouse')return;const card=e.target.closest('.ig-card');if(!card||!grid.contains(card))return;const box=card.getBoundingClientRect();card.style.setProperty('--ig-light-x',`${e.clientX-box.left}px`);card.style.setProperty('--ig-light-y',`${e.clientY-box.top}px`)});
 listen(grid,'pointerout',e=>{const card=e.target.closest('.ig-card');if(card&&!card.contains(e.relatedTarget)){card.style.removeProperty('--ig-light-x');card.style.removeProperty('--ig-light-y')}});
 listen(search,'input',()=>{interacted=true;query=search.value.trim().toLocaleLowerCase();applyFilter()});listen(filter,'change',()=>{interacted=true;category=filter.value;applyFilter()});listen(three,'click',()=>setMode('3d'));listen(two,'click',()=>setMode('2d'));listen(prev,'click',()=>select(position-1));listen(next,'click',()=>select(position+1));listen(full,'click',()=>{if(shown[position])openImage(shown[position],full)});
 listen(stage,'keydown',e=>{if(e.key==='Enter'&&e.target!==stage)return;const keys={ArrowLeft:position-1,ArrowRight:position+1,Home:0,End:shown.length-1};if(e.key in keys){e.preventDefault();select(keys[e.key])}else if(e.key==='Enter'&&shown[position]){e.preventDefault();openImage(shown[position],stage)}});
 let start=null,suppressClickUntil=0;listen(stage,'click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);listen(stage,'pointerdown',e=>{if(e.isPrimary===false)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};if(e.target===stage)stage.setPointerCapture?.(e.pointerId)});listen(stage,'pointercancel',()=>{start=null});listen(stage,'pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){suppressClickUntil=performance.now()+400;select(position+(dx<0?1:-1))}});listen(reduced,'change',()=>{if(reduced.matches)setMode('2d')});setMode(mode);
 async function loadArtistWorks(){
  if(pendingFeed||feedPage>=5)return;
  const controller=new AbortController();pendingFeed=controller;more.disabled=true;const timeout=setTimeout(()=>controller.abort(),8000);
  try{
   const response=await fetch('/api/workshop/creative/works?view=public&kind=art&page='+(feedPage+1),{credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,headers:{Accept:'application/json'}});
   if(!response.ok){let problem=null;try{problem=await response.json()}catch{}if(response.status===503&&problem?.error?.code==='disabled')throw new Error('closed');throw new Error('unavailable')}
   if(Number(response.headers.get('content-length')||0)>1000000)throw new Error('invalid');const raw=await response.text();if(raw.length>1000000)throw new Error('invalid');const data=JSON.parse(raw);
   if(!Array.isArray(data.items)||data.items.length>20||data.page!==feedPage+1||typeof data.hasMore!=='boolean')throw new Error('invalid');if(!alive)return;
   // Resolve a shared public work once; do not load unrelated catalogue pages or send account cookies.
   const requested=params.get('art');
   if(feedPage===0&&!interacted&&/^work_[a-f0-9-]{36}$/.test(requested||'')&&!data.items.some(row=>row?.id===requested)){
    try{
     const target=await fetch('/api/workshop/creative/works/'+requested,{credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal,headers:{Accept:'application/json'}});
     if(target.ok&&Number(target.headers.get('content-length')||0)<=1000000){const text=await target.text();if(text.length<=1000000){const row=JSON.parse(text).item;if(publicArtwork(row)?.id===requested)data.items.push(row)}}
    }catch{} // A missing or unavailable shared work must not hide the available catalogue.
   }
   if(!alive)return;
   const current=shown[position]?artworkId(shown[position]):null;let added=0;
   for(const row of data.items){const item=publicArtwork(row);if(item&&!ordered.some(x=>artworkId(x)===item.id)){ordered.push(item);added++}}
   feedPage=data.page;const artistCategory=en?'Artist work':'Kunstnerverk';if(added&&!Array.from(filter.options).some(x=>x.value===artistCategory))filter.append(new Option(t('Kunstnerverk','Artist work'),artistCategory));
   applyFilter();const preferred=!interacted?params.get('art'):current;const found=shown.findIndex(x=>artworkId(x)===preferred);if(found>=0)position=found;draw();
   const count=ordered.filter(x=>x.creative).length;feedStatus.textContent=count?t(`${count} publiserte kunstnerverk lastet.`,`Loaded ${count} published artist works.`):t('Ingen publiserte kunstnerverk er tilgjengelige i denne visningen ennå. Bokkunsten er klar til å utforskes.','No published artist artworks are available in this view yet. Explore the book art.');
   more.hidden=!data.hasMore||feedPage>=5;if(data.hasMore&&feedPage>=5)feedStatus.textContent+=t(' Viser de første fem sidene.',' Showing the first five pages.');
  }catch(error){if(alive){feedStatus.textContent=error.message==='closed'?t('Kunstnerbidrag er ikke åpnet ennå. Du kan utforske bokkunsten.','Artist contributions are not open yet. You can explore the book art.'):t('Flere kunstnerverk kunne ikke hentes akkurat nå. Verkene som er lastet, er fortsatt tilgjengelige.','More artist work could not be loaded right now. Loaded artworks remain available.');more.hidden=feedPage===0}}
  finally{clearTimeout(timeout);pendingFeed=null;if(alive)more.disabled=false}
 }
 listen(window,'sfi-language-ready',()=>{for(const option of filter.options)option.textContent=window.SFITranslate?.(option.textContent)||option.textContent;draw()});
 host.setGalleryCollection=ids=>{
  selectionIds=ids?.slice()||null;applyFilter();
 };
 host.openGalleryArtwork=(id,trigger=full,options={})=>{
  const items=options.ids?options.ids.map(key=>ordered.find(entry=>artworkId(entry)===key)).filter(Boolean):ordered;
  const item=items.find(entry=>artworkId(entry)===id);if(!item)return false;
  interacted=true;return openImage(item,trigger,items,options.onClose);
 };
 dispose.push(()=>{delete host.openGalleryArtwork;delete host.setGalleryCollection});
 feedStatus.hidden=true;more.hidden=true;
}

function destroy(){for(const fn of dispose.splice(0).reverse())try{fn()}catch{}}
function init(root=document){destroy();const path=routeOf(root),en=language(root);art=(path==='/galleri-3d/'||path==='/en/galleri-3d/')? (Array.isArray(window.GalleryArt)?window.GalleryArt:[]):(Array.isArray(window.BookArt)?window.BookArt.filter(x=>x&&x.src&&x.full&&Number.isInteger(x.page)):[]);if(path==='/'||path==='/en/')mountHome(root,en);if(path==='/galleri-3d/'||path==='/en/galleri-3d/')mountImmersive(root,en)}
window.PremiumGallery={init,destroy,featuredIds};
})();
