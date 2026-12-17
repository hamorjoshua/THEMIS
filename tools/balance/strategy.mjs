// Browser-safe witness constructor. A fresh cache is sufficient for an individual
// seed. The audit shares completed prefixes and two-round endings.
import * as g from './game.mjs';
export const width=12;
const id=s=>g.key(s)+'/'+s.ceiling;
const root=z=>[{s:g.initial(z),plan:[]}];
function extend(beam,t,z){
  const next=new Map();
  for(const x of beam)for(const m of g.orders(x.s)){
    const s=g.step(x.s,m,t,z);
    if(s.lost||s.coverage+6*(12-t)<g.targets.standard||s.authority+(12-t)<5)continue;
    const k=id(s);
    if(!next.has(k))next.set(k,{s,plan:x.plan.concat(m),rank:g.rank(s)});
  }
  return [...next.values()].sort((a,b)=>b.rank-a.rank).slice(0,width);
}
// The final pair depends on the state after round ten and its own surge group.
// Try all legal last orders until the first win.

function finish(s,z,endings){
  const k=id(s)+'|'+z.extra[10].join('');
  if(!endings.has(k)){
    const candidates=g.orders(s).map(m=>({m,next:g.step(s,m,11,z)}))
      .filter(x=>!x.next.lost && x.next.coverage+6>=g.targets.standard && x.next.authority>=4);
    candidates.sort((a,b)=>g.rank(b.next)-g.rank(a.next));
    let pair=null;
    outer:for(const {m,next} of candidates)for(const n of g.orders(next)){
      if(g.verdict(g.step(next,n,12,z)).win){pair=[m,n];break outer;}
    }
    endings.set(k,pair);
  }
  return endings.get(k);
}

export function openingKey(z){
  return z.extra[0][0]+'|'+z.extra[4][0]+'|'+z.queue.join('');
}
export function construct(z,cache={prefix:new Map(),endings:new Map()}){
  const early=openingKey(z);
  if(!cache.prefix.has(early)){
    let b=root(z);
    for(let t=1;t<=8;t++)b=extend(b,t,z);
    cache.prefix.set(early,{b,mid:new Map()});
  }
  const entry=cache.prefix.get(early),middle=z.extra[8].join('');
  if(!entry.mid.has(middle))entry.mid.set(middle,extend(extend(entry.b,9,z),10,z));
  for(const x of entry.mid.get(middle)){
    const pair=finish(x.s,z,cache.endings);
    if(pair)return x.plan.concat(pair);
  }
  return null;
}
