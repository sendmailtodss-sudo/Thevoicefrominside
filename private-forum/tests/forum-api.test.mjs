import assert from 'node:assert/strict';
import test from 'node:test';
import {handleForumRequest} from '../server/forum-api.mjs';
const ref='a'.repeat(20),origin='https://forum.example.test';
const env={FORUM_PRIVATE_MODE:'synthetic',VERCEL_ENV:'preview',FORUM_SUPABASE_URL:'https://'+ref+'.supabase.co',
 FORUM_SUPABASE_ANON_KEY:'synthetic-anon',FORUM_SUPABASE_SERVICE_ROLE_KEY:'synthetic-service',FORUM_EXPECTED_PROJECT_REF:ref,FORUM_ALLOWED_ORIGINS:origin};
const actor=crypto.randomUUID(),token='eyJhbGciOiJub25lIn0.'+Buffer.from(JSON.stringify({sub:actor,role:'authenticated',session_id:crypto.randomUUID(),exp:Math.floor(Date.now()/1000)+600})).toString('base64url')+'.dummy';
const never=()=>{throw Error('unexpected provider call')};
function req(path,body,cookie=true){return new Request(origin+'/api/forum'+path,{method:body?'POST':'GET',
 headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:'__Host-sfi_forum='+token}:{})},body:body?JSON.stringify(body):undefined});}
test('private runtime stays closed in production and accepts only synthetic login identities',async()=>{
 const r=await handleForumRequest(req('/health'),{env:{...env,VERCEL_ENV:'production'},fetcher:never});assert.equal(r.status,404);
 const email=await handleForumRequest(req('/login',{email:'example@example.test',password:'test'}),{env,fetcher:never});assert.equal(email.status,400);
});
test('read uses a verified member and their JWT for the room RPC',async()=>{
 let count=0;
 const fetcher=async(url,init)=>{
  count++;
  if(url.endsWith('/auth/v1/user'))return Response.json({id:actor});
  assert.equal(url.endsWith('/rest/v1/rpc/sfi_forum_rpc'),true);
  assert.equal(init.headers.Authorization,'Bearer '+token);assert.equal(init.headers.apikey,env.FORUM_SUPABASE_ANON_KEY);
  assert.deepEqual(JSON.parse(init.body),{p_action:'threads',p_payload:{room:'inside'}});
  return Response.json({threads:[]});
 };
 const r=await handleForumRequest(req('/threads?room=inside'),{env,fetcher});assert.equal(r.status,200);assert.equal(count,2);
});
test('access denial from the database is preserved for moderation',async()=>{
 const fetcher=async(url)=>url.endsWith('/auth/v1/user')?Response.json({id:actor}):Response.json({code:'42501'},{status:403});
 const r=await handleForumRequest(req('/messages/moderate',{message_id:crypto.randomUUID(),version:1,state:'hidden',reason:'synthetic review'}),{env,fetcher});
 assert.equal(r.status,403);assert.equal((await r.json()).error.code,'access_denied');
});
