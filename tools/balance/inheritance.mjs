// Diagnostic only. Hold the initial ceiling, roster, targets, pressure and calendar family fixed.
import {initial,scenario,orders,step,verdict} from './game.mjs';
const plan='L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 R2 R3'.split(' ');
import {split} from './portfolio.mjs';
const comparisons=[];
const {unseen}=split();
for(const old of ['L1','R1','T1']) for(const recent of ['L2','R2','T2']) {
  let wins=0, illegal=0;
  for(const seed of unseen) {
    const z=scenario(seed);
    let s={...initial(z),old,recent};
    for(let i=0;i<plan.length;i++) {
      if (!orders(s).includes(plan[i])) {illegal++;break;}
      s=step(s,plan[i],i+1,z);
      if (s.lost) break;
      if (i===plan.length-1 && verdict(s).win) wins++;
    }
  }
  comparisons.push({old,recent,wins,illegal,losses:unseen.length-wins-illegal});
}
console.log(JSON.stringify({plan,calendars:unseen.length,comparisons},null,2));
