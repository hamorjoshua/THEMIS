import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bandFloor} from './routes.mjs';
import {match,comparePair} from './pair.mjs';
import {construct,scenario} from './game.mjs';
import {replay} from './search.mjs';

const {calendars}=JSON.parse(readFileSync(new URL('../../docs/balance/THEMIS-calendars.json',import.meta.url)));

test('each calendar gets its closest distinct partner in the same group',()=>{
  for(const row of calendars){
    const [first,second]=match(calendars,row.seed);
    assert.equal(first,row);
    assert.notEqual(first.seed,second.seed);
    assert.equal(bandFloor(first.standard),bandFloor(second.standard));
    const ratio=x=>Math.max(x.standard/first.standard,first.standard/x.standard);
    assert(ratio(second)<1.316);
    for(const candidate of calendars){
      if(candidate!==first&&bandFloor(candidate.standard)===bandFloor(first.standard)){
        assert(ratio(second)<=ratio(candidate));
      }
    }
  }
  assert.equal(match(calendars,809999),null);
  assert.equal(match([calendars[0]],0),null);
});

test('ratings and strict transfer follow play order, including failed attempts',()=>{
  const pair=match(calendars,0);
  const attempts=pair.map(({seed},i)=>({rating:i+2,plan:construct(scenario(seed))}));
  const result=comparePair(pair,attempts);
  assert.deepEqual(result.results.map(row=>row.seed),[0,36]);
  for(const [i,r] of result.results.entries()){
    assert(r.score.win);
    assert.equal(r.transfers,replay(r.plan,scenario(pair[1-i].seed)).win);
  }
  assert.deepEqual(comparePair(pair.slice().reverse(),attempts.slice().reverse()).results,result.results.slice().reverse());
  const failed={rating:5,plan:Array(12).fill('L1')};
  const end=replay(failed.plan,scenario(pair[0].seed));
  if(end.failed)failed.plan.length=end.failed;
  assert.equal(comparePair(pair,[failed,attempts[1]]).results[0].transfers,null);
  for(const invalid of [{plan:[],rating:2},{plan:['bad'],rating:2},{...attempts[0],rating:0}]){
    assert.throws(()=>comparePair(pair,[invalid,attempts[1]]));
  }
});

test('a challenge rejects the exact winning line within the band, independently of matched trials',()=>{
  let available=0;
  for(const {seed} of calendars){
    const plan=construct(scenario(seed));
    assert(replay(plan,scenario(seed)).win);
    const challenge=match(calendars,seed,plan);
    if(!challenge)continue;
    const [first,second]=challenge;
    assert.equal(bandFloor(first.standard),bandFloor(second.standard));
    assert(!replay(plan,scenario(second.seed)).win);
    available++;
  }
  assert.equal(available,47);
  assert.equal(match(calendars,0)[1].seed,36);
  assert.equal(match(calendars,0,construct(scenario(0)))[1].seed,14);
});
