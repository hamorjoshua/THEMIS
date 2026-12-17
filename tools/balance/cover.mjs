// Construct and check a winning line for each calendar. Share only exact prefix
// positions and deterministic transitions. No conclusions are drawn from a miss.
import * as g from './game.mjs';
import {replay} from './search.mjs';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {openingKey,construct,width} from './strategy.mjs';
const cache={prefix:new Map(),endings:new Map()};
const minimum=g.targets.standard;
const byEarly=new Map(),digest=createHash('sha256');
const masks=new Set(),oldImpossible=[];
let replayed=0;
const misses=[],signatures=new Map();
for(let seed=0;seed<g.catalogSize;seed++){
  const z=g.scenario(seed);
  const early=openingKey(z);
  if(!byEarly.has(early)){
    const old={...z,queue:[z.queue[0],z.queue[1][0]+'1']};
    const prev={...g.initial(old),ceiling:2};
    const bound=66+Math.max(...g.orders(prev).map(m=>g.step(prev,m,1,old).coverage));
    if(bound<minimum)oldImpossible.push({firstSurge:z.extra[0],secondStage:z.extra[4],oldQueue:old.queue,bound});
    byEarly.set(early,{checker:new Map()});
  }
  const entry=byEarly.get(early),middle=z.extra[8].join(''),end=z.extra[10].join('');
  const tuple=early+'|'+middle+'|'+end;
  if(masks.has(tuple))throw Error('Duplicate calendar '+seed);
  masks.add(tuple);
  const plan=construct(z,cache);
  if(!plan){misses.push(seed);continue;}
  // Replay from the actual generator. Reuse exact state after ten matched
  // orders on identical first ten rounds. Always execute the last two.
  const prefix=middle+'|'+plan.slice(0,10).join('');
  if(!entry.checker.has(prefix)){
    let s=g.initial(z);
    for(let i=0;i<10;i++){
      if(!g.orders(s).includes(plan[i]))throw Error('Illegal prefix');
      s=g.step(s,plan[i],i+1,z);
      if(s.lost)throw Error('Lost prefix');
    }
    entry.checker.set(prefix,s);
  }
  if(!replay(plan,z,undefined,entry.checker.get(prefix),10).win)throw Error('Invalid line '+seed);
  const key=plan.join(' ');
  digest.update(seed+' '+key+'\n');
  signatures.set(key,(signatures.get(key)??0)+1);
  replayed++;
  if((seed+1)%90000===0)console.error('Checked',seed+1,'unresolved',misses.length);
}
const summary={rules:g.rulesVersion,threshold:minimum,width,early:byEarly.size,calendars:masks.size,
  previousOpeningBound:{examples:oldImpossible,impossible:oldImpossible.length*2500},
  replayed,unresolved:misses.length,firstMisses:misses.slice(0,24),
  differentWitnesses:signatures.size,orderedWitnessSHA256:digest.digest('hex')};
writeFileSync(new URL('../../docs/balance/THEMIS-cover.json',import.meta.url),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
