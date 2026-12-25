import {WORK_ID,ORDER_ID,parseConfig,parseOrder,safeStripeUrl,safeLocalPath,offerMinor,canCheckout,orderLabel,formatMoney} from './original-sale-core.mjs';
const en=document.documentElement.lang==='en',language=en?'en':'no',t=(no,eng)=>en?eng:no;
const app=document.querySelector('#original-sale-root'),message=document.querySelector('#original-message'),query=new URL(location.href).searchParams,route=en?'/en/original-art/':'/originalverk/',ATTEMPT_KEY='sfi-original-purchase-v1';
const requestedArtwork=query.get('art')||query.get('artworkId');
let sellerOrigin=null, offerLists=null;
let artworkId=WORK_ID.test(requestedArtwork||'')?requestedArtwork:null,orderId=ORDER_ID.test(query.get('originalOrder')||'')?query.get('originalOrder'):null,config=null,metadata=null,artwork=null,order=null,authenticated=false,busy=false,accepted=false,loaded=false,attempt=null;
try{const x=JSON.parse(sessionStorage.getItem(ATTEMPT_KEY)||'null');if(x&&WORK_ID.test(x.artworkId||'')&&ORDER_ID.test(x.requestKey||'')&&typeof x.termsVersion==='string'&&(!x.orderId||ORDER_ID.test(x.orderId))&&(!x.language||['no','en'].includes(x.language)))attempt=x;}catch{}
function n(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function button(text,fn,secondary=false){const b=n('button',secondary?'secondary':'primary',text);b.type='button';b.disabled=busy;b.addEventListener('click',fn);return b;}
function link(text,href){const a=n('a','',text);a.href=href;return a;}
function info(text,error=false){message.textContent=text;message.className='original-message'+(error?' error':'');}
function storeAttempt(value){try{if(value)sessionStorage.setItem(ATTEMPT_KEY,JSON.stringify(value));else sessionStorage.removeItem(ATTEMPT_KEY);attempt=value;return true;}catch{return false;}}
async function get(path,options={}){const response=await fetch(path,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),...options});let data;try{data=await response.json();}catch{throw Error('unavailable');}if(!response.ok){const e=Error(data?.error?.code||'unavailable');e.status=response.status;throw e;}return data;}
const api=(path,options)=>get('/api/originals'+path,options),post=(path,data)=>api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
function login(){const target=route+(orderId?'?originalOrder='+encodeURIComponent(orderId):artworkId?'?art='+encodeURIComponent(artworkId):'');return '/signin-with-chatgpt?returnTo='+encodeURIComponent(target);}
function errorText(error){const c=error?.message;if(c==='offers_unavailable')return t('Verket tar ikke imot bud nå.','This artwork is currently closed to offers.');if(c==='authentication_required')return t('Logg inn på nettstedet for å se eller fortsette ditt kjøp.','Sign in to the website to view or continue your purchase.');if(c==='original_unavailable')return t('Originalen er ikke tilgjengelig for reservasjon. Den kan være reservert eller solgt.','The original is unavailable for reservation. It may be reserved or sold.');if(c==='not_found')return t('Verket eller ordren kunne ikke vises for denne kontoen.','The artwork or order could not be displayed for this account.');if(['terms_changed','reservation_expired'].includes(c))return t('Reservasjonstiden eller vilkårene er endret. Oppdater status før du går videre.','The reservation period or terms have changed. Refresh the status before continuing.');if(c==='checkout_requires_review'||c==='checkout_already_started')return t('Betalingen kan allerede være startet. Fortsett samme betalingsforsøk eller kontakt selgeren; ikke start et nytt kjøp.','Checkout may already have started. Resume the same payment attempt or contact the seller; do not start a new purchase.');if(['provider_account_changed','provider_account_unverified'].includes(c))return t('Reservasjonen beholdes mens selgeren avklarer betalingskontoen. Ikke start et nytt kjøp.','The reservation is retained while the seller verifies the payment account. Do not start a new purchase.');if(c==='not_open')return t('Originalkjøp er ikke åpnet nå. Ingen ny betaling er opprettet her.','Original purchases are not open right now. No new payment was created here.');return t('Vi kunne ikke bekrefte resultatet. Valgene er beholdt. Oppdater status eller fortsett samme forsøk.','The result could not be confirmed. Your selections are retained. Refresh the status or resume the same attempt.');}
function adopt(raw,expected){const parsed=parseOrder(raw,expected);if(!parsed||artworkId&&parsed.artworkId!==artworkId)throw Error('invalid_order');order=parsed;orderId=parsed.id;artworkId=parsed.artworkId;if(attempt?.artworkId===artworkId)storeAttempt({...attempt,orderId});const u=new URL(location.href);u.searchParams.set('originalOrder',orderId);u.searchParams.delete('success');history.replaceState(null,'',u);}
let offerReadVersion=0;
async function loadOfferLists() {
 if(!authenticated||sellerOrigin||!artworkId||!config?.enabled)return;
 const version=++offerReadVersion, id=artworkId;
 const [own,incoming]=await Promise.allSettled([api('/bids/mine/'+id),api('/artist/offers/'+id)]);
 if(version!==offerReadVersion||id!==artworkId)return;
 const list=result=>result.status==='fulfilled'&&Array.isArray(result.value.offers)?result.value.offers:null;
 offerLists={own:list(own),incoming:list(incoming)};
}
function renderOffers(parent){
 if(!authenticated||sellerOrigin||!artworkId||!config?.enabled)return;
 const groups=[[t('Mine bud','My offers'),offerLists?.own,false],[t('Mottatte bud','Received offers'),offerLists?.incoming,true]];
 for(const [label,rows,artist] of groups){
  if(!rows?.length)continue;
  const box=n('section','original-offer');box.append(n('h3','',label));
  for(const bid of rows){
   if(!ORDER_ID.test(bid.id)||bid.artworkId!==artworkId)continue;
   const row=n('div','original-offer-row');
   const states={received:t('Mottatt','Received'),accepted:t('Godtatt','Accepted'),withdrawn:t('Trukket','Withdrawn'),declined:t('Avslått','Declined')};
   row.append(n('span','',formatMoney(bid.amountMinor,language)+' · '+(states[bid.status]||'')));
   if(bid.status==='received'){
    const actions=artist?[[t('Godta og reserver i 10 dager','Accept and reserve for 10 days'),'accept'],[t('Avslå','Decline'),'decline']]:[[t('Trekk bud','Withdraw offer'),'withdraw']];
    for(const [label,action] of actions)row.append(button(label,async()=>{
     if(busy)return;busy=true;render();
     try{await post('/bids/'+bid.id+'/'+action,{});await loadArtwork();info(t('Budstatusen er oppdatert.','Offer status updated.'));}
     catch(error){info(errorText(error),true);}
     finally{await loadOfferLists();busy=false;render();}
    },true));
   }else if(!artist&&bid.status==='accepted'&&ORDER_ID.test(bid.orderId)){
    row.append(link(t('Åpne reservasjonen','Open reservation'),route+'?originalOrder='+encodeURIComponent(bid.orderId)));
   }
   box.append(row);
  }
  parent.append(box);
 }
 if(offerLists?.own?.length||offerLists?.incoming?.length)
  parent.append(button(t('Oppdater bud','Refresh offers'),async()=>{await loadOfferLists();render();},true));
}
function offerForm() {
 const form=n('form','original-offer'), label=n('label','',t('Ditt bud i kroner','Your offer in NOK'));
 const field=n('input');field.type='text';field.inputMode='decimal';field.required=true;
 label.append(field);form.append(label);
 const submit=n('button','secondary',t('Send bud','Send offer'));submit.type='submit';
 const result=n('p','original-small');result.setAttribute('role','status');
 form.append(submit,n('p','original-small',t('Budet sendes privat til kunstneren. Verket forblir tilgjengelig til en reservasjon er bekreftet.','The artist receives your offer privately. The artwork remains available until a reservation is confirmed.')),result);
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(submit.disabled)return;
  const amountMinor=offerMinor(field.value);
  if(amountMinor===null){result.textContent=t('Oppgi et beløp fra 1 til 1 000 000 kroner, med inntil to desimaler.','Enter 1 to 1,000,000 NOK, with up to two decimal places.');return;}
  const key='sfi-original-offer-v1-'+artworkId;
  submit.disabled=true;
  try{
   let attempt=null;
   try{attempt=JSON.parse(sessionStorage.getItem(key)||'null');}catch{}
   if(!attempt||attempt.amountMinor!==amountMinor||attempt.termsVersion!==config.termsVersion||!ORDER_ID.test(attempt.requestKey))attempt={artworkId,amountMinor,termsVersion:config.termsVersion,requestKey:crypto.randomUUID()};
   sessionStorage.setItem(key,JSON.stringify(attempt));
   const {offer}=await post('/bids',attempt);
   if(offer?.artworkId!==artworkId||offer?.amountMinor!==amountMinor||offer?.status!=='received'||!ORDER_ID.test(offer?.id||''))throw Error('unavailable');
   result.textContent=t('Budet er mottatt: ','Offer received: ')+formatMoney(amountMinor,language);
   field.readOnly=true;await loadOfferLists();render();info(t('Budet er mottatt.','Your offer was received.'));
  }catch(error){result.textContent=errorText(error);submit.disabled=false;}
 });
 return form;
}
function sellerSection(){if(!config?.seller)return null;const s=config.seller,box=n('section','original-seller');box.append(n('h2','',t('Selger og levering','Seller and delivery')),n('p','',s.name+' · '+s.organisationNumber),n('p','',s.address),n('p','',s.email+' · '+s.phone),n('p','',s.deliveryText),n('p','',s.returnsText));const links=n('div','original-links');for(const [k,label]of [['termsUrl',t('Kjøpsvilkår','Terms of sale')],['privacyUrl',t('Personvern','Privacy')],['withdrawalFormUrl',t('Angreskjema','Withdrawal form')]]){if(safeLocalPath(s[k]))links.append(link(label,sellerOrigin?new URL(s[k],sellerOrigin).href:s[k]));}box.append(links);return box;}
function amountRows(box,price,shipping,total,refund=0){const totals=n('dl','original-totals');for(const [name,value]of [[t('Kunstnerens fastpris','Artist’s fixed price'),price],[t('Frakt i Norge','Shipping within Norway'),shipping],[t('Totalt','Total'),total],...(refund>0?[[t('Refundert','Refunded'),refund]]:[])]){totals.append(n('dt','',name),n('dd','',Number.isSafeInteger(value)?formatMoney(value,language):t('Ikke fastsatt','Not set')));}box.append(totals);}
function render(){app.replaceChildren();if(!loaded){app.append(n('p','original-notice',t('Henter verket og bekreftet kjøpsstatus …','Loading the artwork and confirmed purchase status …')));return;}
 const grid=n('div','original-grid'),visual=n('section','original-visual'),details=n('section','original-details');
 const title=artwork?.title||metadata?.title||metadata?.name?.[language]||t('Et originalverk. Ett eksemplar.','One original. One physical work.');
 visual.append(n('p','eyebrow',t('KUNST SOM FÅR EN NY PLASS','ART THAT FINDS A NEW HOME')),n('h1','',title));const image=metadata?.image;if(typeof image==='string'&&/^\/api\/workshop\/creative\/media\/work_[a-f0-9-]{36}$/i.test(image)){const img=n('img','original-image');img.src=image;img.alt=title;visual.append(img);}else visual.append(n('div','original-placeholder',t('Originalverk fra kunstfellesskapet','Original art from the creative community')));
 if(artwork?.artistName||metadata?.artistName)visual.append(n('p','original-artist',t('Av ','By ')+(artwork?.artistName||metadata.artistName)));if(metadata?.description)visual.append(n('p','original-description',metadata.description));visual.append(n('p','original-small',t('Originalstatus bygger på kunstnerens erklæring om ett fysisk verk. Det er ikke et uavhengig ekthetssertifikat.','Original status is based on the artist’s declaration of one physical work. It is not an independent authenticity certificate.')));
 if(config?.mode==='test')details.append(n('p','original-test',t('TESTUTGAVE · Ingen virkelige kjøp. Bruk bare testopplysninger.','TEST EDITION · No real purchases. Use test details only.')));
 if(!config?.enabled)details.append(n('div','original-notice',t('Originalkjøp er ikke åpnet. Du kan se verkene i galleriet. Priser, vilkår og salg må være bekreftet før betaling blir tilgjengelig.','Original purchases are not open. You can explore the gallery. Prices, terms and sales must be confirmed before payment becomes available.')));
 details.append(n('p','original-rights',t('Du kjøper det fysiske originalverket. Rett til å trykke motivet på klær eller andre produkter følger ikke med.','You are buying the physical original. Rights to reproduce the artwork on clothing or other products are not included.')));
 if(order){const panel=n('section','original-order');panel.id='original-order';panel.append(n('h2','',orderLabel(order.status,language)),n('p','original-small',t('Ordre ','Order ')+order.id));amountRows(panel,order.artworkPriceMinor,order.shippingMinor,order.totalMinor,order.refundedMinor);
  if(order.status==='held'){const expires=new Date(order.holdExpiresAt);panel.append(n('p','original-small',t('Reservert til ','Reserved until ')+expires.toLocaleString(en?'en-GB':'nb-NO',{timeZone:'Europe/Oslo'})+' (Europe/Oslo)'));if(canCheckout(order,config)){const label=n('label','original-check'),check=n('input');check.type='checkbox';check.id='original-terms';check.checked=accepted;check.addEventListener('change',()=>{accepted=check.checked;const pay=document.querySelector('#original-pay');if(pay)pay.disabled=busy||!accepted;});label.append(check,n('span','',t('Jeg har lest kjøpsvilkårene, levering og retur, og godtar totalprisen.','I have read the terms, delivery and returns information, and accept the total.')));panel.append(label);const pay=button(t('Gå til sikker betaling','Continue to secure checkout'),startCheckout);pay.id='original-pay';pay.disabled=busy||!accepted;panel.append(pay);}else panel.append(n('p','original-notice',t('Denne reservasjonen kan ikke starte betaling nå. Oppdater status eller avbryt den ustartede reservasjonen.','This reservation cannot start checkout now. Refresh the status or cancel the unstarted reservation.')));panel.append(button(t('Avbryt reservasjon uten betaling','Cancel reservation without payment'),cancelReservation,true));}
  if(['creating','pending'].includes(order.status)){panel.append(n('p','original-notice',t('Betaling er ikke bekreftet. En nettverksfeil betyr ikke at betalingsforsøket ble avbrutt.','Payment is not confirmed. A network error does not mean the payment attempt was cancelled.')));const resume=button(t('Fortsett samme betalingsforsøk','Resume the same checkout'),startCheckout);resume.id='original-resume';panel.append(resume);}
  if(order.status==='paid')panel.append(n('p','original-notice success',t('Betalingsleverandøren har bekreftet betalingen. Dette bekrefter ikke at verket er sendt. Kontakt selgeren om levering.','The payment provider has confirmed payment. This does not confirm shipment. Contact the seller about delivery.')));
  if(order.status==='needs_review')panel.append(n('p','original-notice',t('Selgeren må avklare betalingsstatus. Ikke gjennomfør et nytt kjøp for samme verk.','The seller must reconcile the payment status. Do not place another purchase for this work.')));
  panel.append(button(t('Oppdater bekreftet status','Refresh confirmed status'),refreshOrder,true));if(['expired','cancelled','payment_failed'].includes(order.status))panel.append(button(t('Se om verket er tilgjengelig igjen','Check whether the work is available again'),resetAttempt,true));details.append(panel);
 }else if(orderId){details.append(n('h2','',t('Betalingen er ikke bekreftet','Payment is not confirmed')),n('p','',t('Returadressen alene bekrefter ingen betaling. Status må hentes fra din ordre.','A return address alone does not confirm payment. Status must be retrieved from your order.')),authenticated?button(t('Hent ordren på nytt','Retrieve the order again'),refreshOrder,true):link(t('Logg inn for å se din ordre','Sign in to view your order'),login()));
 }else if(artwork&&config?.enabled){details.append(n('h2','',t('Kjøp kunstnerens original','Buy the artist’s original')));amountRows(details,artwork.priceMinor,config.shippingMinor,artwork.priceMinor+config.shippingMinor);const status={available:t('Tilgjengelig · ett fysisk originalverk','Available · one physical original'),reserved:t('Reservert av en kjøper','Reserved by a buyer'),sold:t('Solgt','Sold'),not_listed:t('Ikke lagt ut for salg','Not listed for sale')};details.append(n('p','original-status',status[artwork.status]||t('Tilgjengeligheten er ikke bekreftet','Availability is not confirmed')));if(sellerOrigin){
   const target=new URL(route,sellerOrigin);target.searchParams.set('art',artworkId);
   if(artwork.status==='available')details.append(link(t('Åpne verkets salgsside','Open the seller’s artwork page'),target.href));
  }else if(artwork.status==='available'){
   if(!authenticated)details.append(link(t('Logg inn for å reservere eller gi bud','Sign in to reserve or make an offer'),login()));
   else if(!Array.isArray(offerLists?.incoming)){
    const reserve=button(attempt?.artworkId===artworkId?t('Fortsett samme reservasjon','Continue the same reservation'):t('Reserver i 10 dager','Reserve for 10 days'),reserveOriginal);
    reserve.id='original-reserve';
    details.append(reserve,n('p','original-small',t('Du kan betale eller avbryte innen ti dager. Fristen vises når du reserverer.','You can pay or cancel within ten days. Your reservation shows the deadline.')));
    if(artwork.offersAllowed===true&&offerLists?.incoming===null)details.append(offerForm());
   }
  }
 }else if(metadata?.original?.editionSize===1&&Number.isSafeInteger(metadata?.originalSale?.priceMinor)&&metadata.originalSale.priceMinor>=100&&metadata.originalSale.priceMinor<=100000000){details.append(n('p','original-small',t('Kunstnerens oppgitte originalpris: ','Artist’s stated original price: ')+formatMoney(metadata.originalSale.priceMinor,language)),n('p','original-small',t('Dette er ikke en bekreftet totalpris eller et åpent kjøp.','This is not a confirmed total or an open sale.')));}
 renderOffers(details);const seller=sellerSection();if(seller)details.append(seller);grid.append(visual,details);app.append(grid);if(!artworkId&&!orderId)app.append(n('p','original-notice',t('Velg et fysisk originalverk fra galleriet for å se pris og tilgjengelighet.','Choose a physical original from the gallery to view its price and availability.')));}
async function loadArtwork(){if(!artworkId)return;try{const data=await get('/api/workshop/creative/works/'+encodeURIComponent(artworkId));if(data.item?.id===artworkId&&data.item.kind==='art')metadata=data.item;}catch{}artwork=null;if(config?.enabled){try{const data=await api('/artworks/'+artworkId),a=data.artwork;if(a?.id===artworkId&&typeof a.title==='string'&&typeof a.artistName==='string'&&['available','reserved','sold','not_listed'].includes(a.status)&&Number.isSafeInteger(a.priceMinor)&&a.priceMinor>=100&&a.priceMinor<=100000000&&a.currency==='NOK'&&a.quantity===1&&a.ownershipClaim==='artist_declared'&&a.reproductionRightsIncluded===false&&a.priceMinor+config.shippingMinor<=100000000)artwork=a;else throw Error('invalid_artwork');}catch(error){if(!order)info(errorText(error),true);}}}
async function refreshOrder(){if(!orderId)return;busy=true;render();try{const data=await api('/orders/'+orderId);adopt(data.order,orderId);authenticated=true;info(t('Ordrestatus er hentet fra serveren.','Order status was retrieved from the server.'));await loadArtwork();}catch(error){if(error.status===401){authenticated=false;order=null;}if(error.status===404)order=null;info(errorText(error),true);}finally{busy=false;render();}}
async function reserveOriginal(){if(busy||!config?.enabled||!authenticated||!artwork||order)return;let next=attempt?.artworkId===artworkId?attempt:{artworkId,requestKey:crypto.randomUUID(),termsVersion:config.termsVersion};if(!storeAttempt(next)){info(t('Nettleseren må kunne bevare reservasjonen før du fortsetter.','The browser must be able to retain the reservation before you continue.'),true);return;}busy=true;render();try{const data=await post('/reservations',{artworkId:next.artworkId,requestKey:next.requestKey,termsVersion:next.termsVersion});adopt(data.order);accepted=false;info(t('Originalen er reservert. Kontroller totalen og vilkårene før betaling.','The original is reserved. Check the total and terms before payment.'));}catch(error){if(error.status===401)authenticated=false;info(errorText(error),true);}finally{busy=false;render();}}
async function startCheckout(){if(busy)return;if(!canCheckout(order,config)){info(t('Betaling kan ikke startes fra denne reservasjonen nå. Oppdater status.','Checkout cannot be started from this reservation now. Refresh the status.'),true);render();return;}if(order.status==='held'&&!accepted)return;const preserved=attempt?.orderId===order.id?attempt:{artworkId:order.artworkId,requestKey:crypto.randomUUID(),termsVersion:order.termsVersion,orderId:order.id};const next={...preserved,language:preserved.language||language};if(!storeAttempt(next)){info(t('Betalingsforsøket kunne ikke lagres i denne fanen.','The checkout attempt could not be retained in this tab.'),true);return;}busy=true;render();try{const data=await post('/checkout',{orderId:order.id,acceptedTerms:true,termsVersion:order.termsVersion,language:next.language});adopt(data.order,order.id);if(order.status==='pending'){const target=safeStripeUrl(data.checkoutUrl);if(!target)throw Error('invalid_redirect');location.assign(target);return;}info(orderLabel(order.status,language));}catch(error){info(errorText(error),true);try{const data=await api('/orders/'+orderId);adopt(data.order,orderId);}catch{}}finally{busy=false;render();}}
async function cancelReservation(){if(busy||order?.status!=='held')return;busy=true;render();try{const data=await post('/orders/'+order.id+'/cancel',{});adopt(data.order,order.id);if(order.status!=='cancelled')throw Error('not_cancelled');info(t('Reservasjonen er avbrutt uten betaling.','The reservation was cancelled without payment.'));}catch(error){info(errorText(error),true);}finally{busy=false;render();}}
async function resetAttempt(){if(busy||!order||!['expired','cancelled','payment_failed'].includes(order.status))return;storeAttempt(null);order=null;orderId=null;accepted=false;const u=new URL(location.href);u.searchParams.delete('originalOrder');u.searchParams.set('art',artworkId);history.replaceState(null,'',u);busy=true;render();await loadArtwork();busy=false;render();}
render();const initial=await Promise.allSettled([api('/config'),get('/api/workshop/creative/me')]);if(initial[0].status==='fulfilled'){
 const raw=initial[0].value;config=parseConfig(raw);
 if(config?.enabled&&typeof raw.checkoutOrigin==='string'){try{const target=new URL(raw.checkoutOrigin);if(target.protocol==='https:'&&target.origin===raw.checkoutOrigin&&target.origin!==location.origin)sellerOrigin=target.origin;}catch{}}
}if(initial[1].status==='fulfilled')authenticated=initial[1].value?.authenticated===true;loaded=true;if(!config)info(t('Kjøpsstatus kunne ikke hentes. Ingen betaling er åpnet her.','Purchase status could not be loaded. Payment is not available here.'),true);if(!orderId&&attempt?.orderId&&attempt.artworkId===artworkId)orderId=attempt.orderId;if(orderId)await refreshOrder();else await loadArtwork();await loadOfferLists();render();const languageLink=document.querySelector('#original-language');if(languageLink){const destination=new URL(en?'/originalverk/':'/en/original-art/',location.origin);if(orderId)destination.searchParams.set('originalOrder',orderId);else if(artworkId)destination.searchParams.set('art',artworkId);languageLink.href=destination.pathname+destination.search;}
