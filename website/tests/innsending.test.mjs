import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';

const {create} = createRequire(import.meta.url)('../api/innsending.js');
const origin = 'https://thevoicefrominside.dev';
const good = () => ({id: '11111111-2222-4333-8444-555555555555', tittel: 'Prøvetittel', tekst: 'Syntetisk tekst.\nLinje to. 中文', nummer: '000000', samtykke: true, nettside: ''});

function setup(options = {}) {
  const sent = [];
  let time = 0;
  const handler = create({env: {RESEND_API_KEY: 'fake'}, now: () => time, send: async (...args) => { sent.push(args); }, ...options});
  const call = async (body = good(), {method = 'POST', headers = {}} = {}) => {
    const res = {headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(d) { this.body = d; return this; }};
    await handler({method, body, headers: {origin, 'content-type': 'application/json', ...headers}}, res);
    return res;
  };
  return {call, sent, tick: ms => { time += ms; }};
}

test('sends one plain-text mail to the project and returns a receipt', async () => {
  const {call, sent} = setup();
  const res = await call();
  assert.equal(res.code, 201);
  assert.match(res.body.kvittering, /^[0-9A-F]{10}$/);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  const [message, key, idem] = sent[0];
  assert.deepEqual(message.to, ['kontakt@thevoicefrominside.dev']);
  assert.ok(message.text.includes('Syntetisk tekst.\nLinje to. 中文'));
  assert.ok(message.subject.includes(res.body.kvittering));
  assert.equal(message.html, undefined);
  assert.equal(message.reply_to, undefined);
  assert.equal(key, 'fake');
  assert.equal(idem, 'innsending-' + good().id);
  assert.equal((await call()).body.kvittering, res.body.kvittering);
});

test('anonymous is allowed, reply address is used only when it is an e-mail, subject stays one line', async () => {
  const {call, sent} = setup();
  await call({...good(), nummer: '', tittel: 'a\r\nBcc: x@example.invalid', svar: 'a@example.invalid'});
  await call({...good(), svar: 'ring meg'});
  assert.ok(sent[0][0].text.includes('anonym'));
  assert.doesNotMatch(sent[0][0].subject, /[\r\n]/);
  assert.equal(sent[0][0].reply_to, 'a@example.invalid');
  assert.equal(sent[1][0].reply_to, undefined);
});

test('rejects without sending', async () => {
  const {call, sent} = setup();
  const cases = [
    [400, {...good(), samtykke: false}], [400, {...good(), samtykke: 'true'}], [400, {...good(), tekst: '  '}],
    [400, {...good(), tittel: ''}], [400, {...good(), nettside: 'spam'}], [400, {...good(), tekst: ['x']}],
    [400, {...good(), id: 'x'}], [413, {...good(), tekst: 'a'.repeat(40001)}], [400, null]
  ];
  for (const [code, body] of cases) assert.equal((await call(body)).code, code);
  assert.equal((await call(good(), {headers: {origin: 'https://evil.example'}})).code, 403);
  assert.equal((await call(good(), {headers: {origin: undefined}})).code, 403);
  assert.equal((await call(good(), {headers: {'content-type': 'text/plain'}})).code, 403);
  assert.equal((await call(good(), {headers: {'content-length': '300000'}})).code, 413);
  assert.equal((await call(good(), {method: 'PUT'})).code, 405);
  assert.equal(sent.length, 0);
});

test('is closed without a key', async () => {
  const {call, sent} = setup({env: {}});
  assert.deepEqual((await call(undefined, {method: 'GET'})).body, {open: false});
  assert.equal((await call()).code, 503);
  assert.equal(sent.length, 0);
  assert.deepEqual((await setup().call(undefined, {method: 'GET'})).body, {open: true});
});

test('limits each address to five and everyone to twenty per ten minutes', async () => {
  const {call, tick} = setup();
  const from = ip => call(good(), {headers: {'x-forwarded-for': ip}});
  for (let i = 0; i < 5; i++) assert.equal((await from('a')).code, 201);
  assert.equal((await from('a')).code, 429);
  for (let i = 0; i < 15; i++) assert.equal((await from('b' + i)).code, 201);
  assert.equal((await from('c')).code, 429);
  tick(10 * 60 * 1000);
  assert.equal((await from('a')).code, 201);
});

test('a mail failure is never reported as sent, and nothing is logged', async t => {
  const logs = ['log', 'info', 'warn', 'error', 'debug'].map(name => t.mock.method(console, name, () => {}));
  const {call} = setup({send: async () => { throw Error('Syntetisk tekst.'); }});
  const res = await call();
  assert.equal(res.code, 502);
  assert.deepEqual(res.body, {error: 'not_sent'});
  assert.equal(logs.reduce((n, m) => n + m.mock.callCount(), 0), 0);
});

test('the built-in Resend client requires a confirmed message id', async t => {
  const call = async response => {
    t.mock.method(globalThis, 'fetch', async () => response);
    return (await setup({send: undefined}).call()).code;
  };
  assert.equal(await call({ok: true, json: async () => ({id: 'abc'})}), 201);
  assert.equal(await call({ok: true, json: async () => ({})}), 502);
  assert.equal(await call({ok: false}), 502);
});

test('the page keeps the text on failure, stores nothing and states privacy in three languages', () => {
  const page = readFileSync(new URL('../public/assets/innsending.js', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /localStorage|sessionStorage|console\./);
  assert.equal(page.split('form.reset()').length, 2);
  for (const words of ['Personvern', 'Privacy', '隐私说明', 'Resend', '撤回同意']) assert.ok(page.includes(words));
});
