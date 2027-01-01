import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/facebook-reactions.js';

test('Porten only returns verified counts, including zero, for five fixed posts', async t => {
  const res = {setHeader(){},status(code){this.code=code;return this},json(data){this.data=data}};
  const original = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  t.after(() => {
    if (original === undefined) delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
    else process.env.FACEBOOK_PAGE_ACCESS_TOKEN = original;
  });
  delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  await handler({method:'GET'},res);
  assert.deepEqual(res.data,{status:'not_configured',likes:{}});
  process.env.FACEBOOK_PAGE_ACCESS_TOKEN='synthetic';
  const calls=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const id=url.pathname.split('/').pop();
    calls.push([url.origin,id,options.method??'GET']);
    return {ok:calls.length!==2,json:async()=>({id,reactions:{summary:{total_count:0}}})};
  });
  await handler({method:'POST'},res);
  assert.equal(res.code,405);
  assert.equal(calls.length,0);
  await handler({method:'GET'},res);
  assert.equal(res.code,200);
  assert.equal(calls.length,5);
  assert.equal(new Set(calls.map(c=>c[1])).size,5);
  assert.ok(calls.every(([origin,id,method])=>origin==='https://graph.facebook.com'&&id.startsWith('1519218571280575_')&&method==='GET'));
  assert.deepEqual(Object.values(res.data.likes),[0,0,0,0]);
  assert.ok(!JSON.stringify(res.data).includes('synthetic'));
});
