// Isolate geography. Keep 12 late surges, two per ward, in alternating triples.
// This 720-case subset repeats the same two trios across both late pairs.
import {scenario,orders,initial} from './game.mjs';
import {search,replay} from './search.mjs';
const script='L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 R2 R3'.split(' ');
const wards=[0,1,2,3,4,5];
const names=ids=>ids.map(i=>'ABCDEF'[i]).join('');
const trials=[], boards=[];
const width=16;
const opening=new Map();
for(let i=0;i<72;i++){
  const start=scenario(i).extra.slice(0,8);
  opening.set(JSON.stringify(start),start);
}
for(let mask=1;mask<64;mask++) {
  const first=wards.filter(i=>mask & (1<<i));
  if (first.length!==3) continue;
  const second=wards.filter(i=>!first.includes(i));
  let wins=0,verifiedAlternatives=0,unresolved=[];
  for(const [index,early] of Array.from(opening.values()).entries()) {
    const board={extra:[...early,first,second,first,second]};
    boards.push(board);
    if (replay(script,board).win) wins++;
    else {
      const result=search(board,width);
      if (result.examples.some(x=>replay(x.plan,board).win)) verifiedAlternatives++;
      else unresolved.push(index);
    }
  }
  trials.push({odd:names(first),even:names(second),wins,verifiedAlternatives,unresolved});
}
const total=trials.length*opening.size;
const sum=key=>trials.reduce((n,t)=>n+t[key],0);
// Evaluate every single substitution in the same 720 cases. This is an
// in-sample comparison, counting illegal continuations as failures.
const substitutions={tested:0,bestWins:0,bestChanges:[]};
for (let i=0;i<script.length;i++) for(const m of orders(initial())) {
  if(m===script[i]) continue;
  const plan=script.slice();
  plan[i]=m;
  substitutions.tested++;
  const wins=boards.reduce((n,b)=>n+Number(replay(plan,b).win),0);
  if(wins>substitutions.bestWins) {
    substitutions.bestWins=wins;
    substitutions.bestChanges=[];
  }
  if(wins===substitutions.bestWins) substitutions.bestChanges.push({round:i+1,order:m});
}
console.log(JSON.stringify({script,width,total,substitutions,scriptWins:sum('wins'),
  alternativeWins:sum('verifiedAlternatives'),unresolved:total-sum('wins')-sum('verifiedAlternatives'),trials},null,2));
