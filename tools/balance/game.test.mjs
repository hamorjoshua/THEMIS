import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
import {references} from './checks.mjs';
import {forecast} from './forecast.mjs';
import {measureCalendar} from './routes.mjs';
import {match,comparePair} from './pair.mjs';
import {readFileSync} from 'node:fs';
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
  for (const plan of references) assert(replay(plan,z).win);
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

test('only Central is previewed, followed by exactly two signed replies',()=>{
  const s=g.initial(z);
  assert.deepEqual(g.orders(s),['L1','L2','L3','R1','R2','R3']);
  assert.throws(()=>g.sitting(s,1,'T1'));
  assert.throws(()=>forecast(s,'T1',1,z));
  const events=[], preview=forecast(s,'L3',1,z);
  const next=g.step(s,'L3',1,z,r=>events.push(r));
  assert.deepEqual(Object.keys(preview).sort(),['cost','next']);
  assert.deepEqual(preview.next,events[0].before);
  assert.equal(preview.cost,1);
  assert.equal(preview.next.coverage,0);
  assert.deepEqual(events.map(e=>e.actor),['V','W']);
  assert(events.every(e=>e.legal.every(m=>/^[LR][123]$/.test(m))));
  assert.equal(next.recent,events[1].action);
});
test('authority recovers only on a calm even close',()=>{
  const s={...g.initial(z),p:[0,0,0,0,0,0],authority:7,reserve:9,old:'R2',recent:'R2'};
  const calm={extra:[[],[]]};
  const a=g.step(s,'R2',1,calm),b=g.step(s,'R2',2,calm);
  assert.deepEqual(a.p,b.p);
  assert.equal(a.authority,7);
  assert.equal(b.authority,8);
  const rough=g.step({...s,p:Array(6).fill(20)},'R2',2,calm);
  assert.equal(rough.authority,1);
});
test('a last-place tie reflects the chair, even when both verbs would stall',()=>{
  // Levies stall at capacity. No water needs pumping.
  const start={...g.initial(),p:[0,0,0,0,0,0],reserve:9,old:'L1',recent:'L1',ceiling:1};
  for (const [actor,winner] of [[0,'L1'],[2,'R1']]) {
    const seen=[];
    const after=g.rival(start,actor,e=>seen.push(e));
    assert.equal(seen[0].reason,'habit');
    assert.equal(seen[0].decisive,6);
    assert.equal(after.recent,winner);
    assert.equal(after.reserve,9);
  }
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
  const s={...g.initial(),p:[1,2,5,3,1,2],reserve:6,old:'R3',recent:'R1',ceiling:1};
  assert.equal(g.sitting(s,1,'L3').authority,8);
  assert(!g.orders({...s,authority:2}).includes('L3'));
});
test('matched calendars use locally counted wins and validate the signed orders',()=>{
  const pair=match([measureCalendar(0),measureCalendar(3)],0);
  assert.equal(pair.length,2);
  const attempts=pair.map(({seed})=>({plan:search(g.scenario(seed),16).examples[0].plan,rating:3}));
  assert(comparePair(pair,attempts).results.every(r=>r.score.win));
  attempts[0].plan.pop();
  assert.throws(()=>comparePair(pair,attempts));
});
test('late surges preserve total water in each ward and allow different peak sizes',()=>{
  const sizes=new Set(),queues=new Set();
  for(let i=0;i<100;i++){
    const {queue,extra}=g.scenario(i);
    assert.deepEqual([g.initial(g.scenario(i)).old,g.initial(g.scenario(i)).recent],queue);
    queues.add(queue.join(' '));
    assert.equal(new Set(extra[6]).size,3);
    sizes.add(extra[8].length);
    for(const t of [8,10])assert.deepEqual(extra[t].concat(extra[t+1]).sort(),[0,1,2,3,4,5]);
  }
  assert.equal(queues.size,4);
  assert.equal(sizes.size,3);
});

test('the twelve seed fixtures match the rules and targets',()=>{
  const data=JSON.parse(readFileSync(new URL('../../scenarios.json',import.meta.url)));
  assert.equal(data.rules,g.rulesVersion);
  assert.equal(data.game,g.game);
  assert.deepEqual(data.targets,g.targets);
  assert.equal(new Set(data.boards.map(row=>row.seed)).size,12);
  for(const row of data.boards)assert.deepEqual(row.scenario,g.scenario(row.seed));
});

test('the wallboard sees arrivals and inherited writs without changing the forecast',()=>{
  const layout=g.scenario(0), state=g.initial(layout);
  const readings={};
  const draft=forecast(state,'L2',1,layout,(stage,p)=>readings[stage]=p);
  assert.deepEqual(readings.arrivals,[7,1,2,4,1,2]);
  assert.deepEqual(readings.inherited,[7,2,0,2,1,2]);
  assert.deepEqual(draft,forecast(state,'L2',1,layout));
  assert.deepEqual(state,g.initial(layout));
});

test('the desk can trace each writ without changing the sitting',()=>{
  const input={...g.initial(z),standing:'L1',left:1};
  for(const actor of [0,1,2]){
    const traces=[];
    const after=g.sitting(input,actor,'R3',null,(slot,action,levels)=>{
      traces.push([slot,action,levels.slice()]);
      levels.fill(99);
    });
    assert.deepEqual(after,g.sitting(input,actor,'R3'));
    assert.deepEqual(traces.map(([slot,m])=>[slot,m]),[[-1,'L1'],[0,input.old],[1,input.recent],[2,'R3']]);
    assert.deepEqual(traces.at(-1)[2],after.p);
  }
});
