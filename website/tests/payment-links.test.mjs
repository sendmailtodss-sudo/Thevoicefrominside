import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/payment-links.js';
const {links} = handler;
const demo = 'https://buy.stripe.com/test_123456789';
const production = {TVFI_PAYMENT_MODE:'live',VERCEL_ENV:'production'};
test('defaults to closed and refuses non-production live links', () => {
  assert.deepEqual(links({}), {});
  assert.deepEqual(links({...production, VERCEL_ENV:'preview', TVFI_SUPPORT_PROJECT:demo.replace('test_', '')}), {});
});
test('project and gallery support stay separate', () => {
  assert.deepEqual(links({TVFI_PAYMENT_MODE:'test', TVFI_SUPPORT_GALLERY:demo}), {gallery:{url:demo,mode:'test'}});
  assert.deepEqual(links({...production,TVFI_SUPPORT_PROJECT:demo}), {});
  assert.deepEqual(links({...production,TVFI_SUPPORT_PROJECT:demo.replace('test_','')}), {project:{url:demo.replace('test_',''),mode:'live'}});
});
test('rejects unrelated destinations and unsafe URLs', () => {
  for (const bad of ['http://buy.stripe.com/123456789','https://buy.stripe.com.example.org/123456789','https://buy.stripe.com@invalid.test/123456789','https://buy.stripe.com/123456789?next=x']) {
    assert.deepEqual(links({...production,TVFI_SUPPORT_PROJECT:bad}), {});
  }
});
test('shop needs its own activation and collection', () => {
  const env={...production,SHOPIFY_STORE_DOMAIN:'example.myshopify.com',TVFI_SHOP_COLLECTION:'prints'};
  assert.deepEqual(links(env), {});
  assert.equal(links({...env,TVFI_SHOP_OPEN:'yes'}).shop.url,'https://example.myshopify.com/collections/prints');
  assert.deepEqual(links({...env,TVFI_SHOP_OPEN:'yes',TVFI_SHOP_COLLECTION:'../admin'}), {});
});
test('no write requests or card data', () => {
  const response={setHeader(){},status(n){this.code=n;return this},json(body){this.body=body}};
  handler({method:'POST'},response);
  assert.equal(response.code,405);
});
