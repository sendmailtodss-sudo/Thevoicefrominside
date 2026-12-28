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
  // Forsiden har i tillegg Norge bak muren (godkjent skisse 28.12). Rommenes egne menyer er uendret.
  const front = [...routes, '/norge-bak-muren/'];
  const english = ['/en/dagbok/', '/rom/inmaite/?lang=en', '/rom/99-problemer/?lang=en'];
  const frontEnglish = [...english, '/norge-bak-muren/?lang=en'];
  const names = ['Dagboken', 'InmAIte', '99 problemer', 'Norge bak muren'];
  for (const prefix of ['', 'en/']) {
    const page = source(prefix + 'index.html');
    const header = page.match(/<header class="five">([\s\S]*?)<\/header>/)[1];
    const mark = '<span>Inm<span class="ai">AI</span>te</span>';
    assert.ok(header.includes('aria-label="InmAIte">' + mark + '</a>'));
    assert.deepEqual([...header.replace(mark, 'InmAIte').replace('<span>Norge <em>bak</em> muren</span>', 'Norge bak muren').matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map(m => m[1]), names);
    for (const [attr, paths] of Object.entries({href: prefix ? frontEnglish : front, 'data-no': front,
      'data-en': frontEnglish, 'data-zh': front.map(r => r + '?lang=zh-Hans')})) {
      assert.deepEqual([...header.matchAll(new RegExp(attr + '="([^"]+)"','g'))].map(m => m[1]), paths);
    }
    const prison = page.split('<section class="half gallery"')[0];
    assert.doesNotMatch(prison, /href="[^"]*(kunstfellesskap|creative-community|#forum)/);
    assert.match(page, /<section class="half gallery"/);
    assert.match(prison, /<section class="half prison"[^>]*>\s*<header class="five">/);
    const galleryMenu = page.match(/<section class="half gallery"[^>]*>\s*<nav class="gallery-menu"[^>]*>([\s\S]*?)<\/nav>/)[1];
    const art = ['/kunstfellesskap/#galleri', '/musikk/', '/kunstfellesskap/#delta', '/kunstfellesskap/#shop'];
    const artEn = ['/en/creative-community/#galleri', '/en/music/', '/en/creative-community/#delta', '/en/creative-community/#shop'];
    const artZh = art.map(path => path.replace(/(#|$)/, '?lang=zh-Hans$1'));
    assert.deepEqual([...galleryMenu.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map(m => m[1]),
      ['Kunst','Musikk','Send inn','Nettbutikk']);
    for (const [attr, paths] of Object.entries({href: prefix ? artEn : art, 'data-no': art, 'data-en': artEn, 'data-zh': artZh})) {
      assert.deepEqual([...galleryMenu.matchAll(new RegExp(attr + '="([^"]+)"','g'))].map(m => m[1]), paths);
    }
    const footer = page.split('<footer class="five-foot">')[1].split('</footer>')[0];
    const [prisonFoot, galleryFoot] = footer.split('<div class="foot-group gallery-foot">');
    assert.ok(prisonFoot.includes('class="foot-group prison-foot"'));
    assert.deepEqual([...prisonFoot.matchAll(/data-no="([^"]+)"/g)].map(m => m[1]), ['/rom/om-aktivismen/', '/stem/', '/rom/stott-fengselet/']);
    assert.deepEqual([...galleryFoot.matchAll(/data-no="([^"]+)"/g)].map(m => m[1]), ['/rom/om-galleriet/', '/collaborate/', '/rom/stott-galleriet/']);
    assert.match(galleryFoot, /data-en="\/rom\/stott-galleriet\/\?lang=en" data-zh="\/rom\/stott-galleriet\/\?lang=zh-Hans"/);
    assert.doesNotMatch(galleryMenu, /stott-galleriet/);
    assert.match(galleryFoot, /class="five-social"/);
    assert.match(page, /class="scene-divider"/);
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

test('each about page leads to its own support room and back', () => {
  for (const [about, support] of [['aktivismen','fengselet'], ['galleriet','galleriet']]) {
    const info = source('rom/om-' + about + '/index.html');
    const room = source('rom/stott-' + support + '/index.html');
    for (const suffix of ['', '?lang=en', '?lang=zh-Hans']) {
      assert.ok(info.includes('"/rom/stott-' + support + '/' + suffix + '"'));
      assert.ok(room.includes('"/rom/om-' + about + '/' + suffix + '"'));
    }
  }
});

test('shared language and sound controls belong to the film column', () => {
  for (const prefix of ['', 'en/']) {
    const page = source(prefix + 'index.html');
    const tools = page.split('<div class="five-tools">')[1].split('</a></div>')[0];
    assert.deepEqual([...tools.matchAll(/<button [^>]*lang="([^"]+)"/g)].map(m => m[1]), ['zh','en','nb']);
    assert.ok(tools.includes('<a class="play"'));
    assert.ok(page.includes('data-place=".five-tools .play"'));
    assert.doesNotMatch(page.match(/<header class="five">[\s\S]*?<\/header>/)[0], /five-tools/);
  }
});
