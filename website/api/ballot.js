const {randomBytes,scrypt,timingSafeEqual,createHash,createHmac}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const hash=s=>createHash('sha256').update(s).digest('hex');
const origin='https://thevoicefrominside.dev';
const cookie='__Host-sfi_vote';
const valid=['kroppsvisitasjon','barn','tvang','musikkrom','svar'];
async function call(cmd,args){
 const key=process.env.SFI_VOTE_KEY, apikey=process.env.SFI_VOTE_PUBLIC;
 if(!key||!apikey) throw Error('Not configured');
 const response=await fetch('https://eewuxhzzumirvgvzztim.supabase.co/rest/v1/rpc/sfi_ballot_v1',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(8500),
   headers:{'Content-Type':'application/json',apikey,'x-vote-access':key},
   body:JSON.stringify({cmd,args})
 });
 if(!response.ok) throw Error('Database unavailable');
 return response.json();
}
module.exports=async function ballot(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Robots-Tag','noindex');
 const fail=(status,error)=>res.status(status).json({error});
 if(req.method!=='POST'||![origin,'https://thevoicefrominside.vercel.app'].includes(req.headers.origin)||!/^application\/json\b/i.test(req.headers['content-type']||''))return fail(403,'origin');
 try{
 const {action,proposal,handle,password,choice,consent}=req.body||{};
 if(!valid.includes(proposal)||!['state','login','signup','vote','withdraw','logout','erase'].includes(action))return fail(400,'request');
 const token=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
 const args={proposal,digest:hash(token||'')};
 const setCookie=value=>res.setHeader('Set-Cookie',cookie+'='+value+'; Max-Age='+(value?43200:0)+'; HttpOnly; Secure; Path=/; SameSite=Strict');
 if(action==='signup'||action==='login'){
  if(typeof handle!=='string'||!/^[a-z0-9_]{4,28}$/.test(handle)||typeof password!=='string'||password.length<12||password.length>128)return fail(400,'format');
  const ip=(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'local').split(',')[0].trim();
  const tag=s=>createHmac('sha256',process.env.SFI_VOTE_KEY).update(s).digest('hex');
  const hits=await call('limit',{bucket:tag(action+':'+ip)});
  if(hits>(action==='signup'?5:30))return fail(429,'limit');
  if(action==='login'&&await call('limit',{bucket:tag('account:'+handle)})>20)return fail(429,'limit');
  const account=action==='login'?await call('lookup',{handle}):{};
  const [salt,expected]=(account.secret||randomBytes(16).toString('hex')+':').split(':');
  const bytes=await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
  if(action==='login'&&(!account.id||!timingSafeEqual(bytes,Buffer.from(expected,'hex'))))return fail(401,'account');
  const session=randomBytes(32).toString('hex');
  args.digest=hash(session);
  if(action==='signup')Object.assign(args,{handle,secret:salt+':'+bytes.toString('hex')});
  else args.id=account.id;
  const result=await call(action,args);
  if(result.error)return fail(409,'account');
  setCookie(session);return res.json(result);
 }
 if(action==='vote'){
  if(![0,1,2].includes(choice)||consent!==true)return fail(400,'consent');
  Object.assign(args,{choice,consent:'1'});
 }
 if(action==='erase'&&req.body.confirm!==true)return fail(400,'request');
 const result=await call(action,args);
 if(result.error)return fail(401,'login');
 if(action==='logout'||action==='erase')setCookie('');
 return res.json(result);
 } catch {return fail(503,'unavailable')}
};