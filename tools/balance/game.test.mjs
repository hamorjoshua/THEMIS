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
  assert.deepEqual(a.p,[0,1,1,1,0,0]);
  assert.deepEqual([a.left,a.standing,a.authority,a.coverage],[6,'L1',10,6]);
  assert.deepEqual([b.p,b.reserve,b.coverage],[[2,1,2,2,0,0],0,3]);
  assert.deepEqual([a.old,a.recent],['R3','R1']);
});
test('fixed orders fail for different reasons and the reference covers all wards',()=>{
  assert.equal(play(Array(12).fill('L2')).coverage,53);
  assert.equal(play(Array(12).fill('L3')).authority,3);
  assert.equal(replay(Array(12).fill('R2'),z).failed,4);
  assert.equal(play(g.references[0]).coverage,72);
});

test('a last-place tie reflects the chair, even when both verbs would stall',()=>{
  // Two inherited transfers do nothing. Requisition stalls at capacity. No water needs pumping.
  const start={...g.initial(),p:[0,0,0,0,0,0],reserve:9,old:'T1',recent:'T1',ceiling:1};
  for (const [actor,winner] of [[0,'L1'],[2,'R1']]) {
    const seen=[];
    const after=g.rival(start,actor,e=>seen.push(e));
    assert.equal(seen[0].reason,'habit');
    assert.equal(seen[0].decisive,6);
    assert.equal(after.recent,winner);
    assert.equal(after.reserve,9);
  }
});
test('North can relieve and South favors relief in the opening tie',()=>{
  const start={...g.initial(),old:'T1',recent:'T1',ceiling:1};
  const north={...start,p:[3,3,3,3,3,3],reserve:4};
  assert.equal(g.rival(north,0).recent,'R1');
  const trace=[];
  g.step(g.initial(),'R2',1,z,e=>trace.push(e));
  assert.deepEqual(trace.map(x=>x.action),['T2','R1']);
  assert.equal(trace[1].runnerUp,'L1');
});
test('the original order retires just before its author returns',()=>{
  const u=g.sitting(g.initial(),1,'L3');
  const v=g.sitting(u,0,'R1');
  assert.equal(v.old,'L3');
  assert.equal(v.ceiling,1);
  const w=g.sitting(v,2,'R1');
  assert.deepEqual([w.old,w.recent,w.standing,w.left],['R1','R1','L1',6]);
  let s=w;
  for(let j=0;j<6;j++) {
    s=g.sitting(s,[1,0,2][j%3],'R1');
    assert.equal(s.left,5-j);
  }
  assert.equal(s.standing,'');
});
test('a narrow roster limits only the next new order',()=>{
  const s={...g.initial(),p:[1,2,5,3,1,2],reserve:6,old:'R3',recent:'T1',ceiling:1};
  const a=g.sitting(s,1,'T1');
  assert.equal(a.reserve,3);
  assert.equal(g.sitting(s,1,'L3').authority,8);
  assert(!g.orders({...s,authority:2}).includes('L3'));
});
test('the previous winning script is a losing regression case',()=>{
  const v=g.verdict(play('L3 L1 R3 T1 T2 L3 L3 L3 L2 R2 R3 R3'.split(' ')));
  assert.deepEqual(v,{win:false,coverage:60,authority:6,worst:5});
});

test('two sluice drafts can leave identical water but a different order to inherit',()=>{
  const [a,b]=['T1','T2'].map(m=>{
    const log=[];
    g.step(g.initial(z),m,1,z,x=>log.push(x));
    return log[0];
  });
  assert.deepEqual(a.before.p,b.before.p);
  assert.equal(a.before.reserve,b.before.reserve);
  assert.deepEqual([a.before.ceiling,b.before.ceiling,a.action,b.action],[1,2,'T1','L1']);
});
test('late surges preserve total water in each ward and allow different peak sizes',()=>{
  const sizes=new Set(),queues=new Set();
  for(let i=0;i<100;i++){
    const {queue,extra}=g.scenario(i);
    assert.deepEqual([g.initial(g.scenario(i)).old,g.initial(g.scenario(i)).recent],queue);
    queues.add(queue.join(' '));
    sizes.add(extra[8].length);
    for(const t of [8,10])assert.deepEqual(extra[t].concat(extra[t+1]).sort(),[0,1,2,3,4,5]);
  }
  assert.equal(queues.size,9);
  assert.equal(sizes.size,3);
});
