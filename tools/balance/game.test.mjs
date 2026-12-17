import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
const z=g.scenario(0);
function play(plan,scenario=z) {
  let s=g.initial(scenario);
  for(const [i,m] of plan.entries()) {
    assert(g.orders(s,i+1,scenario).includes(m));
    s=g.step(s,m,i+1,scenario);
    if(s.lost) break;
  }
  return s;
}

test('all reference solutions replay as wins',()=>{
  for (const plan of g.references) assert(replay(plan,z).win);
});
test('distinct layouts and deterministic step without input mutation',()=>{
  const layouts=new Set();
  for(let i=0;i<72;i++) layouts.add(JSON.stringify(g.scenario(i)));
  assert.equal(layouts.size,72);
  for(let i=0;i<8;i++) {
    const board=g.scenario(i),s=g.initial(board);
    const before=JSON.stringify([board,s]),m=g.orders(s,1,board).at(-1);
    const first=g.step(s,m,1,board);
    assert.deepEqual(g.step(s,m,1,board),first);
    assert.equal(JSON.stringify([board,s]),before);
  }
});
test('search discovers a winning route on a generated board and reproduces it',()=>{
  const board=g.scenario(2);
  const r=search(board,48);
  assert(r.found>0);
  for (const ex of r.examples) assert.deepEqual(replay(ex.plan,board),ex.score);
});

test('first settlement and inheritance',()=>{
  const a=play(['L3']),b=play(['R2']);
  assert.deepEqual(a.p,[0,1,0,0,0,0]);
  assert.deepEqual([a.left,a.standing,a.authority,a.coverage],[6,'L1',10,6]);
  assert.deepEqual([b.p,b.reserve,b.coverage],[[2,2,2,2,0,0],2,2]);
  assert.deepEqual([a.old,a.recent],['R3','R3']);
});
test('fixed orders fail for different reasons and the reference covers all wards',()=>{
  assert.equal(play(Array(12).fill('L2')).coverage,60);
  assert.equal(play(Array(12).fill('L3')).authority,4);
  assert.equal(replay(Array(12).fill('R2'),z).failed,9);
  assert.equal(play(g.references[0]).coverage,72);
});
