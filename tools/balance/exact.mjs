// Count winning order sequences exactly, merging prefixes with identical future rules.
// There are at most 9^12 sequences, so integer counts fit exactly in JS Numbers.
import {orders, initial, scenario, step, horizon, key, verdict} from './game.mjs';

export function count(seed, minimum=62) {
  const z = scenario(seed);
  let states = new Map([['start',{state:initial(),n:1}]]);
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
  const wins = Object.entries(byCoverage).reduce((n,[score,w])=>n+(+score>=62?w:0),0);
  return {seed,minimum,byCoverage,wins,layers};
}
for (const x of process.argv.length>2 ? process.argv.slice(2) : ['0']) {
  if (!/^\d+$/.test(x) || +x>1e6) throw new Error('Use a nonnegative seed up to 1000000');
  console.log(JSON.stringify(count(+x)));
}
