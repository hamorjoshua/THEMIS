// Count winning order sequences exactly, merging prefixes with identical future rules.
// There are at most 6^12 sequences, so integer counts fit exactly in JS Numbers.
import {orders, initial, scenario, step, horizon, key, verdict, targets} from './game.mjs';

export function bandFloor(wins) {
  if (!Number.isSafeInteger(wins) || wins<1) throw RangeError('Expected at least one winning route');
  return 1e6 * 2 ** Math.floor(Math.log2(wins / 1e6));
}

export function measureCalendar(seed) {
  const {wins,tiers}=count(seed,targets.standard);
  return {seed,standard:wins,distinction:tiers.distinction};
}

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
    if (typeof process!=='undefined' && process.env.TRACE) console.error(seed,t,next.size);
  }
  const tiers=Object.fromEntries(Object.entries(targets).map(([level,cut])=>[level,
    Object.entries(byCoverage).reduce((n,[score,w])=>n+(+score>=cut?w:0),0)]));
  return {seed,minimum,byCoverage,wins:tiers.standard,tiers,layers};
}
