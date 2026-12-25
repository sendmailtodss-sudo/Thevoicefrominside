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
    for (const id of ['delta','shop','forum']) assert.ok(page.includes('id="' + id + '"'));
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
