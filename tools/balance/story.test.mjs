import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {forecast} from './forecast.mjs';
import {report,outlook,pace,list} from './story.mjs';

function* rounds(seed){
  const z=g.scenario(seed);
  let s=g.initial(z);
  for(let t=1;t<=g.horizon&&!s.lost;t++){
    const legal=g.orders(s);
    const m=legal[(seed*7+t*5)%legal.length];
    const replies=[];
    const next=g.step(s,m,t,z,r=>replies.push(r));
    yield {s,next,m,t,z,replies};
    s=next;
  }
}

test('turn reports match the engine round by round',()=>{
  for(const seed of [0,1,17,4242,90001,359999]){
    for(const {s,next,m,t,z,replies} of rounds(seed)){
      const {title,lines}=report(s,next,m,t,replies);
      assert.equal(title,'Round '+t);
      const text=lines.map(l=>l.text).join(' ');
      assert.doesNotMatch(text,/undefined|NaN/);
      const gained=next.coverage-s.coverage;
      assert.match(lines[0].text,gained?new RegExp('^\\+'+gained+' coverage'):/^No coverage/);
      const floods=next.p.filter(v=>v>=5).length;
      assert.equal(text.includes('flooded'),floods>0);
      // Authority lines add up to the real change, unless the floor at zero cut it short.
      const cost=Math.max(0,+m[1]-s.ceiling);
      const back=lines.some(l=>l.text.startsWith('Even round with every ward'));
      if(!next.lost)assert.equal(next.authority-s.authority,back-cost-floods);
      if(!next.lost)assert.match(text,/North’s sitting, ending with its (Levy|Relief) × [123]: .*\. South’s sitting, ending with its/);
      for(const l of lines)assert.ok(l.text.split(/\s+/).length<=30,l.text);
      // The preview describes Central's sitting before the rivals answer.
      const central=forecast(s,m,t,z).next;
      assert.match(outlook(central),/North and South still act/);
    }
  }
});

test('pace names the reachable target',()=>{
  assert.equal(pace(20,10),'Coverage 20 / 71: 5.1 a round needed from here.');
  assert.match(pace(4,11),/71 is out of reach.*Lesson’s 62 needs 5\.3 a round/);
  assert.match(pace(71,3),/target reached/);
  assert.equal(list(['A','C','D']),'A, C and D');
});
