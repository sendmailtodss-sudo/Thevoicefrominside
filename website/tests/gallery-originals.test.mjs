import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handleOriginalSales} from '../worker/original-sales.js';
import gallery from '../api/gallery-originals.js';
import {offerMinor} from '../public/original-sale-core.mjs';

const workId='work_'+crypto.randomUUID(), artistId='artist_'+crypto.randomUUID();
const site='https://example.test', now=1700000000000, days=86400000;
const publicSeller={name:'Test seller',organisationNumber:'000000000',address:'Test address',email:'seller@example.test',
 phone:'00000',termsUrl:'/terms/',privacyUrl:'/privacy/',withdrawalFormUrl:'/withdrawal/',
 deliveryText:'Delivery for test',returnsText:'Returns for test'};
function bound(db,sql,args=[]){
 return {bind:(...values)=>bound(db,sql,values),first:()=>db.prepare(sql).get(...args),
  all:()=>({results:db.prepare(sql).all(...args)}),run:()=>({meta:db.prepare(sql).run(...args)})};
}
function fixture() {
 const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE creative_artists (id TEXT PRIMARY KEY);
 CREATE TABLE creative_works (id TEXT PRIMARY KEY, user_id TEXT, artist_id TEXT, version INTEGER,
 status TEXT, kind TEXT, origin TEXT, physical_original INTEGER, original_sale_allowed INTEGER,
 original_status TEXT, original_price_minor INTEGER, title TEXT, author_name TEXT, reservation_id TEXT, reserved_at TEXT);`);
 db.prepare('INSERT INTO creative_artists VALUES (?)').run(artistId);
 db.prepare("INSERT INTO creative_works VALUES (?,?,?,1,'published','art','original',1,1,'available',1000,'Test','Artist',NULL,NULL)").run(workId,'owner',artistId);
 for(const file of ['0008_original_sales','0013_original_offers'])db.exec(readFileSync(new URL('../drizzle/'+file+'.sql',import.meta.url),'utf8'));
 const DB={prepare:sql=>bound(db,sql),batch: stmts=>{
  db.exec('BEGIN');try{const result=stmts.map(s=>s.run());db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}
 }};
 const env={DB,ORIGINAL_SALES_CONFIG_JSON:JSON.stringify({providerAccountId:'acct_pass123',version:'v1',termsVersion:'v1',shippingMinor:500,fulfilmentReady:true,
  merchantVerified:true,paymentRecipientConfirmed:true,artistAgreements:{[artistId]:{version:'v1',originalSaleMandate:true,payoutTermsConfirmed:true,allowOffers:true}},seller:publicSeller}),
  ORIGINAL_STRIPE_MODE:'test',STRIPE_SECRET_KEY:'sk_test_synthetic',ORIGINAL_STRIPE_WEBHOOK_SECRET:'whsec_synthetic',ORIGINAL_SALES_ENABLED:'true',
  WORKSHOP_CREATIVE_ENABLED:'true',WORKSHOP_COMMUNITY_ENABLED:'true',COMMUNITY_MODERATOR_EMAIL:'test@example.test'};
 const call=async(path,{user='buyer',data,time=now,fetcher}={})=>{
  const req=new Request(site+'/api/originals'+path,{method:data?'POST':'GET',headers:{Origin:site,'Content-Type':'application/json','oai-authenticated-user-id':user},
   body:data?JSON.stringify(data):undefined});
  const reply=await handleOriginalSales(req,env,{now:time,fetch:fetcher||(()=>{throw Error('unexpected external request')})});
  return {status:reply.status,...await reply.json()};
 };
 return {db,env,call};
}
const reservation = () => ({artworkId:workId,requestKey:crypto.randomUUID(),termsVersion:'v1'});
test('single inventory, ten-day expiry, private order and retry',async()=>{
 const {call}=fixture(),d=reservation();
 const two=await Promise.all([call('/reservations',{data:d}),call('/reservations',{data:d})]);
 assert.deepEqual(two.map(r=>r.status).sort(),[200,201]); // both responses identify the same durable order
 assert.equal(two[0].order.id,two[1].order.id);
 const {order}=two[0];assert.equal(Date.parse(order.holdExpiresAt),now+10*days);
 assert.equal((await call('/reservations',{user:'other',data:reservation()})).status,409);
 assert.equal((await call('/orders/'+order.id,{user:'other'})).status,404);
 assert.equal((await call('/orders/'+order.id,{time:now+10*days})).order.status,'expired');
 assert.equal((await call('/reservations',{user:'other',time:now+10*days,data:reservation()})).status,201);
});
test('bids are idempotent, private, mandate-bound and never reserve or charge',async()=>{
 const {call,db}=fixture(),d={...reservation(),amountMinor:700};
 const receipts=await Promise.all([call('/bids',{data:d}),call('/bids',{data:d})]);
 assert.equal(receipts[0].offer.id,receipts[1].offer.id);
 assert.equal((await call('/bids',{data:{...d,amountMinor:555}})).status,409);
 assert.equal((await call('/artist/offers/'+workId,{user:'other'})).status,404);
 const result=await call('/artist/offers/'+workId,{user:'owner'});
 assert.equal(result.offers[0].amountMinor,700);assert.equal(result.offers[0].user_id,undefined);
 assert.equal((await call('/artworks/'+workId)).artwork.status,'available');
 db.exec("UPDATE creative_works SET status='pending'");
 assert.equal((await call('/bids',{data:{...reservation(),amountMinor:900}})).status,409);
});
test('config checks deployed tables before opening',async()=>{
 const {env,call,db}=fixture();assert.equal((await call('/config')).enabled,true);
 db.exec('DROP TABLE original_offers');assert.equal((await call('/config')).enabled,false);
 env.ORIGINAL_SALES_ENABLED='false';assert.equal((await call('/config')).status,'not_open');
});
test('checkout starts once for a held item and cannot be claimed by a second buyer',async()=>{
 const {call,db}=fixture();const {order}=await call('/reservations',{data:reservation()});
 let sessions=0;
 const provider=async(url,init)=>{
  if(url.endsWith('/account'))return Response.json({id:'acct_pass123',object:'account',charges_enabled:true});
  sessions++;const p=init.body;assert.equal(init.headers['Idempotency-Key'],'sfi-original-'+order.id);
  return Response.json({url:'https://checkout.stripe.com/c/pay/test',id:'cs_test_synthetic',object:'checkout.session',mode:'payment',livemode:false,currency:'nok',amount_total:1500,client_reference_id:order.id,metadata:{kind:'sfi_original',order_id:order.id,artwork_id:p.get('metadata[artwork_id]'),artist_id:artistId}});
 };
 const data={orderId:order.id,acceptedTerms:true,termsVersion:'v1',language:'no'};
 assert.equal((await call('/checkout',{data,fetcher:provider})).order.status,'pending');
 assert.equal((await call('/checkout',{data,fetcher:provider})).order.status,'pending');assert.equal(sessions,1);
 assert.equal((await call('/reservations',{user:'other',data:reservation(),time:now+12*days})).status,409);
 assert.equal(db.prepare('SELECT COUNT(*) AS count FROM original_orders').get().count,1);
});
test('public gateway reports status without forwarding identity or money',async()=>{
 const empty=()=>{throw Error('network not expected')};
 assert.equal((await gallery.action('GET','config',{},empty,'web.test'))[1].enabled,false);
 assert.equal((await gallery.action('POST','checkout',{},empty,'web.test'))[0],404);
 const {call}=fixture();const cfg=await call('/config');cfg.status='ready';cfg.mode='live';
 let calls=0;
 const fetcher=async(url,init)=>{calls++;assert.deepEqual(init.headers,{Accept:'application/json'});assert.equal(init.redirect,'error');
  return Response.json(url.endsWith('/config')?cfg:await call('/artworks/'+workId));};
 const env={ORIGINALS_SELLER_ORIGIN:'https://seller.example.test'};
 const [status,data]=await gallery.action('GET','config',env,fetcher,'site.example.test');
 assert.equal(status,200);assert.equal(data.checkoutOrigin,env.ORIGINALS_SELLER_ORIGIN);
 const [itemStatus,item]=await gallery.action('GET','artworks/'+workId,env,fetcher,'site.example.test');
 assert.equal(itemStatus,200);assert.equal(item.artwork.id,workId);
 cfg.mode='test';assert.equal((await gallery.action('GET','config',env,fetcher,'site.example.test'))[1].enabled,false);
 assert.equal((await gallery.action('GET','config',env,empty,'seller.example.test'))[1].enabled,false);
 assert.equal(calls,4);
});
test('offers parse Norwegian decimals without rounding into a different amount',()=>{
 assert.equal(offerMinor('1000,01'),100001);assert.equal(offerMinor('1000000'),100000000);
 for(const value of ['0.99','1e3','1.005','-3','1000000,01'])assert.equal(offerMinor(value),null);
});
test('artist accepts a single bid; only its bidder can retrieve and pay the negotiated order',async()=>{
 const {call,db}=fixture();const d={...reservation(),amountMinor:600};
 const {offer:a}=await call('/bids',{data:d});
 const {offer:b}=await call('/bids',{user:'other',data:{...reservation(),amountMinor:750}});
 assert.equal((await call('/bids/'+a.id+'/accept',{user:'other',data:{}})).status,404);
 const [aa,bb]=await Promise.all([call('/bids/'+a.id+'/accept',{user:'owner',data:{}}),call('/bids/'+b.id+'/accept',{user:'owner',data:{}})]);
 assert.deepEqual([aa.status,bb.status].sort(),[200,409]);const winner=aa.status===200?a:b;
 const buyer=winner===a?'buyer':'other',loser=winner===a?b:a;
 const accepted=await call('/bids/'+winner.id+'/accept',{user:'owner',data:{}});
 assert.equal(accepted.offer.status,'accepted');
 const list=await call('/bids/mine/'+workId,{user:buyer});
 const mine=list.offers[0];assert.equal(mine.id,winner.id);assert.equal(mine.orderId,accepted.offer.orderId);
 const {order}=await call('/orders/'+mine.orderId,{user:buyer});assert.equal(order.artworkPriceMinor,winner.amountMinor);
 assert.equal(order.totalMinor,winner.amountMinor+500);assert.equal(Date.parse(order.holdExpiresAt),now+10*days);
 assert.equal((await call('/orders/'+mine.orderId,{user:'owner'})).status,404);
 assert.equal((await call('/checkout',{user:buyer,data:{orderId:mine.orderId,acceptedTerms:true,termsVersion:'v1',language:'no'}})).error.code,'provider_unavailable');
 assert.equal(db.prepare('SELECT status FROM original_orders WHERE id=?').get(mine.orderId).status,'creating');
 assert.equal((await call('/bids/'+loser.id+'/decline',{user:'owner',data:{}})).offer.status,'declined');
});
test('bidder can withdraw an offer before acceptance',async()=>{
 const {call}=fixture();const {offer}=await call('/bids',{data:{...reservation(),amountMinor:500}});
 assert.equal((await call('/bids/'+offer.id+'/withdraw',{data:{}})).offer.status,'withdrawn');
 assert.equal((await call('/bids/'+offer.id+'/accept',{user:'owner',data:{}})).status,409);
 assert.equal((await call('/artworks/'+workId)).artwork.status,'available');
});
