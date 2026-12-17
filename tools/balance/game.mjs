export const rulesVersion=4, catalogSize=810000;
export const targets=Object.freeze({"lesson":62,"standard":70,"distinction":72});
// One decision resolves an entire round. Positions are stored just before arrivals.
export const game = 'THEMIS', horizon = 12, checkpoint = 1;
export const references = ['L3 L2 R1 R2 L3 R3 L3 L2 L3 R3 R3 R2'.split(' ')];
export const criteria = ['home flooding', 'home water', 'city flooding', 'chair objective', 'short roster', 'habit'];
const habits = {0:'LRT', 2:'RLT'}; // North stockpiles. South pumps. Transfer is last for both.
const verbs = ['L', 'R', 'T'];
const choices = verbs.flatMap(v => [v+'1', v+'2', v+'3']);
const home = [[0,1],[2,3],[4,5]];
const away = [[2,3,4,5],[0,1,4,5],[0,1,2,3]];

// Every ward gets two late surges. Each pair of rounds can group
// wards differently. The first eight rounds retain their original dates.
const wards=[0,1,2,3,4,5];
const groups=[[0,2,4]];
for(let mask=1;mask<64;mask++) {
  const group=wards.filter(i=>mask&(1<<i));
  if(group.length>=2 && group.length<=4 && group.join('')!=='024') groups.push(group);
}
export function scenario(seed) {
  const clock=seed%90000, id=clock*5867%90000;
  const extra=Array.from({length:8},(_,r)=>{
    const stage=Math.floor(r/4), shift=stage?Math.floor(id/6)%6:id%6;
    return Array.from({length:stage+1},(_,j)=>(r+2*j+shift)%6);
  });
  for(const divisor of [36,1800]) {
    const a=groups[Math.floor(id/divisor)%50].slice();
    extra.push(a,wards.filter(i=>!a.includes(i)));
  }
  // The latest pre-campaign writ supplies the opening two-shift roster.
  const pair=(Math.floor(seed/90000)+clock)%9;
  return {extra,queue:['LRT'[Math.floor(pair/3)]+'1','RTL'[pair%3]+'2']};
}

export function initial(z={}) {
  const [old,recent]=z.queue??['L1','R2'];
  return {p:[2,0,1,2,0,1], reserve:3, old, recent,
    standing:'', left:0, ceiling:+recent[1], authority:10, coverage:0, lost:false};
}
export function orders(s) {
  return choices.filter(x => +x[1] - s.ceiling < s.authority);
}
function extremum(p, ids, highest) {
  let best = ids[0];
  for (const i of ids) if (highest ? p[i] > p[best] : p[i] < p[best]) best = i;
  return best;
}

function apply(s, actor, action) {
  const p = s.p;
  for (let j=0; j < +action[1]; j++) {
    let i = extremum(p,home[actor],true);
    const k = extremum(p,away[actor],false);
    if (action[0]==='L' && s.reserve < 9) {
      p[k]++;
      s.reserve = Math.min(9,s.reserve+2);
    } else if (action[0]==='T' && p[i]>p[k]) {
      const amount = Math.min(2,p[i]);
      p[i] -= amount;
      p[k] += amount;
    } else if (action[0]==='R' && s.reserve) {
      if (!p[i]) i = extremum(p,away[actor],true);
      if (p[i]) {
        p[i] = Math.max(0,p[i]-2);
        s.reserve--;
      }
    }
  }
}

export function sitting(input,actor,m) {
  const s = {...input,p:input.p.slice()};
  s.authority -= Math.max(0,+m[1]-s.ceiling);
  if (s.left) {
    apply(s,actor,s.standing);
    if (!--s.left) s.standing = '';
  }
  apply(s,actor,s.old);
  apply(s,actor,s.recent);
  apply(s,actor,m);
  if (s.old[1]==='3') {
    s.standing = s.old[0]+'1';
    s.left = 6;
  }
  s.old = s.recent;
  s.recent = m;
  s.ceiling = +m[1];
  return s;
}
function compare(a,b) {
  for (let i=0;i<a.length;i++) if (a[i]!==b[i]) return a[i]-b[i];
  return 0;
}
export function rival(s,actor,observe,staff=false) {
  const candidates = [];
  for (const action of choices) {
    if (+action[1] > s.ceiling) continue;
    const after = sitting(s,actor,action);
    const p = after.p, a = p[2*actor], b = p[2*actor+1];
    const key = [+(a>=5) + +(b>=5),a+b,p.filter(x=>x>=5).length,
      actor===0 ? Math.max(0,3-after.reserve) : Math.max(...p),
      (staff?-1:1)*+action[1],habits[actor].indexOf(action[0])];
    candidates.push({action,after,key});
  }
  candidates.sort((a,b)=>compare(a.key,b.key));
  const best = candidates[0];
  if (observe) {
    // Simplified predictor can see home pressure and the two tie-breaks only.
    const short = x => [x.key[0],x.key[1],x.key[4],x.key[5]];
    const alt = candidates.slice().sort((a,b)=>compare(short(a),short(b)))[0];
    // The closest other verb can hide the reason for the shift count.
    // Compare each legal roster of the chosen verb against the same winner.
    const firstDifference = key => best.key.findIndex((value,i)=>value!==key[i]);
    const decisive = firstDifference(candidates[1].key)+1;
    const rosters = candidates.slice(1).filter(row=>row.action[0]===best.action[0]).map(({action,key})=>{
      const index = firstDifference(key);
      return {action, reason:criteria[index], chosen:best.key[index], other:key[index]};
    });
    const result = x => ({pressure:x.after.p, reserve:x.after.reserve});
    observe({actor:actor===0?'V':'W',before:s,legal:candidates.map(x=>x.action).sort(),
      action:best.action, guess:alt.action, actual:result(best), predicted:result(alt),
      decisive, reason:criteria[decisive-1], runnerUp:candidates[1].action, rosters});
  }
  return best.after;
}

export function step(input,m,t,z,observe) {
  const s = {...input,p:input.p.map(v=>v+1)};
  for (const i of z.extra[t-1]) s.p[i]+=3;
  const v = rival(sitting(s,1,m),0,observe,z.mandate==='staff');
  const w = rival(v,2,observe);
  const penalty = w.p.filter(x=>x>=5).length;
  w.authority = Math.max(0,Math.min(10,w.authority-penalty+ +(Math.max(...w.p)<=2)));
  w.lost = w.authority===0;
  w.coverage += w.p.filter(x=>x<=1).length;
  return w;
}
export function verdict(s,level='standard') {
  if (!Object.hasOwn(targets,level)) throw new RangeError('Unknown target level');
  const target=targets[level];
  const worst = Math.max(...s.p);
  return {win:!s.lost && s.coverage>=target && s.authority>=5 && worst<=2,
    coverage:s.coverage, authority:s.authority, worst};
}
export function rank(s) {
  return 9*s.coverage + 1.6*s.authority - s.p.reduce((a,b)=>a+b,0) + s.reserve/5;
}
export const key = s => [s.p.join('.'),s.reserve,s.old,s.recent,s.standing,s.left,s.authority,s.coverage].join('/');

// Previously published stress plan, retained for comparisons.
export const previousPlan='L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 R2 R3'.split(' ');
export const probes=[
  'L3 L2 R3 R2 R2 R3 R2 R2 R3 R2 R2 L3'.split(' '),
  'L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 L3 R3'.split(' ')
];

export {construct} from './strategy.mjs';
