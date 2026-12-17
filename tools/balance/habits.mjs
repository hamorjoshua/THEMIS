// Paired comparison on exactly the same pre-reply snapshots. Only the chosen policy
// advances the campaign. Comparators cannot affect which states are sampled.
import {scenario,initial,orders,step,sitting,criteria,horizon} from './game.mjs';

const results={sample:'300 uniform-legal campaigns on scenario 0 under the current rules',
  total:0, v1Deciders:Array(7).fill(0), currentDeciders:criteria.map(name=>({name,count:0})),
  droppedCriterionChanges:0, habitualChanges:{V:0,W:0}, oldVsNew:0};
const compare=(a,b)=>{
  for (let i=0;i<a.length;i++) if (a[i]!==b[i]) return a[i]-b[i];
  return 0;
};
function record(e) {
  const actor=e.actor==='V'?0:2;
  const ranked=e.legal.map(action=>{
    const s=sitting(e.before,actor,action), a=s.p[2*actor], b=s.p[2*actor+1];
    const legacy=[+(a>=5)+ +(b>=5),a+b,Math.max(a,b),s.p.filter(v=>v>=5).length,
      actor===0?Math.max(0,3-s.reserve):Math.max(...s.p),+action[1],'LRT'.indexOf(action[0])];
    return {action,legacy,withoutPeak:legacy.filter((_,i)=>i!==2)};
  });
  ranked.sort((a,b)=>compare(a.legacy,b.legacy));
  const [old,second]=ranked;
  const index=old.legacy.findIndex((v,i)=>v!==second.legacy[i]);
  const reduced=ranked.sort((a,b)=>compare(a.withoutPeak,b.withoutPeak))[0];
  results.total++;
  results.v1Deciders[index]++;
  results.currentDeciders[e.decisive-1].count++;
  if(old.action!==reduced.action) results.droppedCriterionChanges++;
  if(reduced.action!==e.action) results.habitualChanges[e.actor]++;
  if(old.action!==e.action) results.oldVsNew++;
}
const z=scenario(0);
for(let i=0;i<300;i++) {
  let x=0x4532a12+i*977;
  let s=initial(z);
  for(let t=1;t<=horizon && !s.lost;t++) {
    const options=orders(s);
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    const order=options[Math.floor(x/4294967296*options.length)];
    s=step(s,order,t,z,record);
  }
}
console.log(JSON.stringify(results,null,2));
