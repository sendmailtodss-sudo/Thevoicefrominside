import test from 'node:test';
import assert from 'node:assert/strict';
import {categories,entry,makeLetter,confirmationFor,deliveryNote} from '../public/soningshjelp-valg.mjs';
import {groups} from '../public/soningshjelp-handbook.mjs';
import {topics} from '../public/soningshjelp-catalog.mjs';

test('All handbook pages and practical actions have selectable answers in three languages',()=>{
  const ids=categories.flatMap(c=>c[1]);
  assert.equal(new Set(ids).size,ids.length);
  const pages=ids.map(id=>entry(id).page).filter(Boolean);
  assert.deepEqual(pages.sort(),groups.flatMap(g=>g.chapters.map(c=>c.page)).sort());
  for(const task of topics.flatMap(t=>t.actions)) assert.ok(ids.includes(task.id),task.id);
  for(const id of ids){
    const item=entry(id);
    assert.ok(item.recipient && item.options.length>1);
    for(const labels of [item.title,...item.options,...(item.participants||[])])
      for(const i of [0,1,2]) assert.ok(labels[i]?.trim());
    for(const [i,row] of item.options.entries()){
      const letter=makeLetter(item,id==='complaint'?3:0,[i]);
      assert.ok(row[3].length>20 && letter.body.includes(row[3]));
      assert.doesNotMatch(letter.body,/\[.*?\]|undefined/);
    }
  }
});

test('Only selected circumstances and participants go into the meeting request',()=>{
  const task=entry('meeting');
  const {body}=makeLetter(task,0,[1],[0]);
  assert.match(body,/NAV/);
  assert.match(body,/bolig/);
  assert.doesNotMatch(body,/rus|barn|helsehjelp/i);
});

test('Direct confirmation is addressed to prison staff, not unrelated recipients',()=>{
  for(const r of ['Fengselet','Bergen fengsel','Kontaktbetjenten']) assert.match(confirmationFor(r),/la meg bekrefte/);
  for(const r of ['NAV','Advokat','Helsetjenesten i fengselet','']) assert.equal(confirmationFor(r),'');
});

test('A separate handover note names one letter and grants no general representation',()=>{
  const note=deliveryNote('Example','Helper','Recipient','Example letter','01.01.2026').paragraphs.join(' ');
  assert.match(note,/Helper tillatelse/);
  assert.match(note,/Example letter/);
  assert.match(note,/ingen rett til å representere/);
  assert.match(note,/underskrift/);
});
