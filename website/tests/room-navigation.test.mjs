import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');

for (const en of [false, true]) {
  const locale = en ? 'en' : 'nb';
  const gallery = en ? 'en/creative-community/' : 'kunstfellesskap/';
  const lang = en ? '?lang=en' : '';

  test(locale + ' gallery keeps individual credits and one shared illustration note', () => {
    const page = source(gallery + 'index.html');
    assert.equal(page.match(/class="collection-credit"/g)?.length, 1);
    assert.ok(page.indexOf('class="collection-credit"') > page.indexOf('class="ac-grid"'));
    assert.ok((page.match(/(?:Innsatt|Inmate) 260146/g) || []).length >= 27);
    assert.doesNotMatch(page, / · (KI-assistert illustrasjon|AI-assisted illustration)/);
    for (const id of ['delta','shop']) assert.ok(page.includes('id="' + id + '"'));
    assert.ok(page.includes('data-support href="/rom/stott-galleriet/' + lang + '"'));
    assert.ok(source((en ? 'en/' : '') + 'collaborate/index.html').includes('href="/' + gallery + '#delta"'));
  });

  test(locale + ' complaint returns to the current tools room', () => {
    const page = source((en ? 'en/' : '') + 'inmaite/index.html');
    assert.ok(page.includes('data-back-to-tools href="/rom/inmaite/' + lang + '"'));
  });
}

test('support rooms have separate, initially hidden payment slots and working contact links', () => {
  for (const [name, purpose] of [['stott-galleriet','gallery'],['stott-fengselet','project']]) {
    const page = source('rom/' + name + '/index.html');
    assert.ok(page.includes('data-payment="' + purpose + '" hidden'));
    assert.match(page, /href="mailto:/);
    assert.match(page, /src="\/assets\/payment-links.js"/);
  }
});

test('prison navigation stays separate from the gallery in all languages', () => {
  const routes = ['/dagbok/', '/rom/inmaite/', '/rom/99-problemer/'];
  const english = ['/en/dagbok/', '/rom/inmaite/?lang=en', '/rom/99-problemer/?lang=en'];
  const names = ['Dagboken', 'InmAIte', '99 problemer'];
  for (const prefix of ['', 'en/']) {
    const page = source(prefix + 'index.html');
    const header = page.match(/<header class="five">([\s\S]*?)<\/header>/)[1];
    assert.deepEqual([...header.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map(m => m[1]), names);
    for (const [attr, paths] of Object.entries({href: prefix ? english : routes, 'data-no': routes,
      'data-en': english, 'data-zh': routes.map(r => r + '?lang=zh-Hans')})) {
      assert.deepEqual([...header.matchAll(new RegExp(attr + '="([^"]+)"','g'))].map(m => m[1]), paths);
    }
    const prison = page.split('<section class="half gallery"')[0];
    assert.doesNotMatch(prison, /href="[^"]*(kunstfellesskap|creative-community|#forum)/);
    assert.match(page, /<section class="half gallery"/);
    const gallery = source(prefix ? 'en/creative-community/index.html' : 'kunstfellesskap/index.html');
    assert.doesNotMatch(gallery, /id="forum"/);
  }
  const menu = source('assets/split-navigation.js').split('const dictionary = ')[1].split(';')[0];
  assert.deepEqual(JSON.parse(menu).map(row => row[3]), routes);
  for (const room of ['99-problemer','inmaite','stott-fengselet']) {
    const bar = source('rom/' + room + '/index.html').split('</nav>')[0].split('<nav class="bar top"')[1];
    assert.deepEqual([...bar.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/', ...routes]);
  }
  const help = source('rom/inmaite/index.html');
  const tools = help.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1];
  assert.equal(tools.match(/<(?:a|button|form|summary)\b/gi)?.length, 3, 'Count every tool, including links outside the cards');
  assert.doesNotMatch(help, /soningsplanlegger|sentence-planner/i);
  assert.match(help, /Fangehåndboka/);
  for (const [path, suffix] of [['soningshjelp', ''], ['en/custody-support', '?lang=en']]) {
    assert.ok(source(path + '/index.html').includes('<a href="/rom/inmaite/' + suffix + '">← InmAIte</a>'));
  }
  assert.match(help, /href="\/inmaite\/#complaint"/);
  assert.match(help, /href="\/soningshjelp\/"/);
  assert.deepEqual([...help.matchAll(/class="cell" href="([^"]+)"/g)].map(m => m[1]),
    ['/inmaite/#complaint', '/soningshjelp/', '/rettsspeil/']);
  assert.deepEqual([...help.matchAll(/class="cell" [^>]*data-en="([^"]+)"/g)].map(m => m[1]),
    ['/en/inmaite/#complaint', '/en/custody-support/', '/en/rettsspeil/']);
});
