export const rulesVersion=5, catalogSize=360000;
export const targets=Object.freeze({"lesson":62,"standard":71,"distinction":72});
// One decision resolves an entire round. Positions are stored just before arrivals.
export const game = 'THEMIS', horizon = 12, checkpoint = 1;
export const criteria = ['home flooding', 'home water', 'city flooding', 'chair objective', 'short roster', 'habit'];
const habits = {0:'LR', 2:'RL'}; // North stockpiles. South pumps.
const verbs = ['L', 'R'];
const choices = verbs.flatMap(v => [v+'1', v+'2', v+'3']);
const home = [[0,1],[2,3],[4,5]];
const away = [[2,3,4,5],[0,1,4,5],[0,1,2,3]];

// Every ward gets two late surges. Each pair of rounds can group
// wards differently. Round seven adds a third ward.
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
  const pair=(Math.floor(seed/90000)+clock)%4;
  // A third surge in round seven interrupts the regular middle rotation.
  extra[6].push((extra[6][0]+1)%6);
  const tide=[3,0,1,3,0,1],offset=extra[0][0];
  const water=tide.slice(offset).concat(tide.slice(0,offset));
  return {extra,water,queue:['LR'[Math.floor(pair/2)]+'1','RL'[pair%2]+'2']};
}

export function initial(z={}) {
  const [old,recent]=z.queue??['L1','R2'];
  return {p:z.water??[2,0,1,2,0,1], reserve:3, old, recent,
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
    } else if (action[0]==='R' && s.reserve) {
      if (!p[i]) i = extremum(p,away[actor],true);
      if (p[i]) {
        p[i] = Math.max(0,p[i]-2);
        s.reserve--;
      }
    }
  }
}

export function sitting(input,actor,m,observeWater,observeOrder) {
  if(!choices.includes(m))throw RangeError('Invalid order');
  const s = {...input,p:input.p.slice()};
  s.authority -= Math.max(0,+m[1]-s.ceiling);
  if (s.left) {
    apply(s,actor,s.standing);
    observeOrder?.(-1,s.standing,s.p.slice());
    if (!--s.left) s.standing = '';
  }
  apply(s,actor,s.old);
  observeOrder?.(0,s.old,s.p.slice());
  apply(s,actor,s.recent);
  observeOrder?.(1,s.recent,s.p.slice());
  observeWater?.('inherited',s.p.slice());
  apply(s,actor,m);
  observeOrder?.(2,m,s.p.slice());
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
export function rival(s,actor,observe) {
  const candidates = [];
  for (const action of choices) {
    if (+action[1] > s.ceiling) continue;
    const after = sitting(s,actor,action);
    const p = after.p, a = p[2*actor], b = p[2*actor+1];
    const key = [+(a>=5) + +(b>=5),a+b,p.filter(x=>x>=5).length,
      actor===0 ? Math.max(0,3-after.reserve) : Math.max(...p),
      +action[1],habits[actor].indexOf(action[0])];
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

export function central(input,m,t,z,observeWater) {
  const s = {...input,p:input.p.map(v=>v+1)};
  for (const i of z.extra[t-1]) s.p[i]+=3;
  observeWater?.('arrivals',s.p.slice());
  return sitting(s,1,m,observeWater);
}
export function step(input,m,t,z,observe) {
  const v = rival(central(input,m,t,z),0,observe);
  const w = rival(v,2,observe);
  const penalty = w.p.filter(x=>x>=5).length;
  w.authority = Math.max(0,Math.min(10,w.authority-penalty+ +(t%2===0 && Math.max(...w.p)<=2)));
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
