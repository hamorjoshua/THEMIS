// Count winning order sequences exactly, merging prefixes with identical future rules.
// There are at most 9^12 sequences, so integer counts fit exactly in JS Numbers.
import {orders, initial, scenario, step, horizon, key, verdict, targets, catalogSize} from './game.mjs';

export function count(seed, minimum=targets.lesson) {
  const z = scenario(seed);
  let states = new Map([['start',{state:initial(z),n:1}]]);
  const layers = [], byCoverage = {};
  for (let t=1;t<=horizon;t++) {
    const next = new Map();
    for (const {state,n} of states.values()) {
      for (const m of orders(state)) {
        const s = step(state,m,t,z), left = horizon-t;
        if (s.lost || s.coverage + 6*left < minimum || s.authority+left<5) continue;
        if (!left) {
          if (verdict(s).worst<=2) byCoverage[s.coverage] = (byCoverage[s.coverage]||0)+n;
          continue;
        }
        const k = key(s), prior = next.get(k);
        if (prior) prior.n+=n;
        else next.set(k,{state:s,n});
      }
    }
    layers.push(next.size);
    states=next;
    if (process.env.TRACE) console.error(seed,t,next.size);
  }
  const tiers=Object.fromEntries(Object.entries(targets).map(([level,cut])=>[level,
    Object.entries(byCoverage).reduce((n,[score,w])=>n+(+score>=cut?w:0),0)]));
  return {seed,minimum,byCoverage,wins:tiers.standard,tiers,layers};
}
for (const x of process.argv.length>2 ? process.argv.slice(2) : ['0']) {
  if (!/^\d+$/.test(x) || +x>=catalogSize) throw new Error('Use a nonnegative seed below '+catalogSize);
  console.log(JSON.stringify(count(+x)));
}
