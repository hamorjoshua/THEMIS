import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenario,initial,orders,step,horizon,rulesVersion,targets} from './game.mjs';
import {forecast,label,explain} from './forecast.mjs';
import {bandFloor,measureCalendar} from './routes.mjs';
import {split} from './portfolio.mjs';

const data=name=>JSON.parse(readFileSync(new URL('../../docs/balance/THEMIS-'+name+'.json',import.meta.url)));

test('forecast separates roster length from the final habit and charges only on commit',()=>{
  const board=scenario(0), input=initial(board);
  const preview=forecast(input,'L3',1,board);
  assert.equal(preview.cost,1);
  const [north,south]=preview.replies;
  assert.deepEqual([north.action,south.action],['R3','R1']);
  assert.equal(north.before.authority,9);
  assert.match(explain(north),/Total home water · 0 here, 1 with Relief × 2/);
  assert.match(explain(south),/shorter roster wins/);
  assert.match(explain(south),/Habit breaks the tie with Transfer × 1/);
  for (const draft of orders(input).reverse()) forecast(input,draft,1,board);
  assert.deepEqual(input,initial(board));
  assert.deepEqual(preview.next,step(input,'L3',1,board));
  assert.throws(()=>forecast({...input,authority:1},'L3',1,board),/Illegal draft/);
  assert.throws(()=>forecast(input,'R1',horizon+1,board),/Illegal draft/);
});

test('every shift-only miss on the published predictor sample explains the missed alternative',()=>{
  const published=data('predictions').all;
  let replies=0, misses=0;
  // Reproduce predict.mjs without changing the shared five-game kit.
  for (let seed=5;seed<=20;seed++) {
    const board=scenario(seed);
    let state=initial(board), x=12071+seed*131;
    for (let t=1;t<=horizon&&!state.lost;t++) {
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      const legal=orders(state);
      const order=legal[Math.floor(x/4294967296*legal.length)];
      const preview=forecast(state,order,t,board);
      state=step(state,order,t,board);
      assert.deepEqual(preview.next,state);
      assert.deepEqual(preview.replies.map(e=>e.action),[state.old,state.recent]);
      for (const reply of preview.replies) {
        replies++;
        assert.equal(explain(reply).includes('Habit'),reply.reason==='habit');
        if (reply.guess===reply.action || reply.guess[0]!==reply.action[0]) continue;
        misses++;
        assert(explain(reply).includes(label(reply.guess)));
      }
    }
  }
  assert.equal(replies,published.moves);
  assert.equal(misses,published.scopeOnlyMismatch);
});

test('calendar groups cover the training set and agree with exact Standard and Distinction counts',()=>{
  const {rules,calendars,targets:levels}=data('calendars');
  assert.equal(rules,rulesVersion);
  assert.deepEqual(levels,targets);
  assert.deepEqual(calendars.map(row=>row.seed),split().training);
  const groups=new Map();
  for (const {seed,standard,distinction} of calendars) {
    const floor=bandFloor(standard);
    assert(standard>=floor && standard<2*floor);
    assert(distinction>=0 && distinction<=standard);
    groups.set(floor,(groups.get(floor)??0)+1);
  }
  assert([...groups.values()].every(size=>size>=2));
  for (const {seed,tiers} of data('exact')) {
    assert.deepEqual(calendars[seed],{seed,standard:tiers.standard,distinction:tiers.distinction});
  }
  assert.deepEqual(measureCalendar(4),calendars[4]);
  assert.equal(bandFloor(999999),500000);
  assert.equal(bandFloor(1000000),1000000);
});
